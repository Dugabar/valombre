package fr.valombre.jeu;

import android.app.Activity;
import android.app.AlertDialog;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInstaller;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.util.Log;
import android.widget.Toast;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.function.Consumer;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Mise à jour automatique depuis la version publiée dans le dépôt GitHub.
 * L'APK est téléchargé en silence et son empreinte vérifiée. Android refuse de lui-même
 * toute version qui ne serait pas signée avec la même clé.
 */
class MiseAJour {
    private static final String TAG = "MiseAJour";
    private static final long PAUSE = 3 * 3600 * 1000L;
    private static final int MAX = 60 * 1024 * 1024;
    private static Activity devant;
    private static MiseAJour courante;

    private final Activity jeu;
    private final Runnable sauver;
    private final Consumer<String> dire;   // tient l'écran d'accueil au courant
    private final SharedPreferences notes;
    private byte[] apk;
    private volatile String nom = "";
    private String nouveautes = "";
    private volatile boolean enCours, propose, lancee;

    MiseAJour(Activity jeu, Runnable sauver, Consumer<String> dire) {
        this.jeu = jeu;
        this.sauver = sauver;
        this.dire = dire;
        courante = this;
        notes = jeu.getSharedPreferences("maj", Context.MODE_PRIVATE);
    }

    private void etat(String e, int pct) {
        jeu.runOnUiThread(() -> {
            try {
                dire.accept(new JSONObject().put("etat", e).put("nom", nom).put("pct", pct).toString());
            } catch (JSONException x) {
                Log.w(TAG, "état", x);
            }
        });
    }

    /** À chaque retour dans le jeu, au plus toutes les trois heures, ou tout de suite si on le demande. */
    void verifier(boolean force) {
        if (!force) devant = jeu;
        if (apk != null) { etat("prete", 100); proposer(); return; }
        if (enCours) { etat("cherche", 0); return; }
        if (!force && System.currentTimeMillis() - notes.getLong("vu", 0) < PAUSE) return;
        enCours = true;
        new Thread(() -> {
            try {
                JSONObject v = new JSONObject(new String(lire(BuildConfig.MAJ, 65536), "UTF-8"));
                nom = v.optString("nom");
                if (v.getInt("code") > BuildConfig.VERSION_CODE) {
                    etat("telecharge", 0);
                    byte[] d = lire(v.getString("apk"), MAX);
                    if (!empreinte(d).equalsIgnoreCase(v.getString("sha256"))) throw new IOException("empreinte différente");
                    jeu.runOnUiThread(() -> { apk = d; nouveautes = v.optString("nouveautes"); etat("prete", 100); if (devant == null) enPartant(); else proposer(); });
                } else {
                    notes.edit().putLong("vu", System.currentTimeMillis()).apply();
                    etat("ajour", 100);
                }
            } catch (Exception e) {
                Log.w(TAG, "vérification impossible", e);   // hors ligne : on réessaiera
                etat("erreur", 0);
            } finally {
                enCours = false;
            }
        }, "mise-a-jour").start();
    }

    private void proposer() {
        if (propose || devant == null || jeu.isFinishing()) return;
        propose = true;
        new AlertDialog.Builder(jeu).setTitle("Valombre " + nom + " est prête")
                .setMessage((nouveautes.isEmpty() ? "" : nouveautes + "\n\n") + "Ta partie est conservée. Le jeu se ferme pendant l'installation, il suffit de le rouvrir.")
                .setPositiveButton("Installer", (d, w) -> accepter())
                .setNegativeButton("Plus tard", null).show();
    }

    void accepter() {
        if (apk == null) return;
        if (!jeu.getPackageManager().canRequestPackageInstalls()) {
            propose = false;   // reproposée au retour des réglages
            Toast.makeText(jeu, "Autorise Valombre à installer ses mises à jour, puis reviens.", Toast.LENGTH_LONG).show();
            jeu.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + jeu.getPackageName())));
            return;
        }
        sauver.run();
        installer();
    }

    /** Quand on quitte le jeu, la version déjà téléchargée s'installe sans rien demander, si Android le permet. */
    void enPartant() {
        if (jeu.isChangingConfigurations()) return;   // simple relance de l'affichage
        devant = null;
        if (apk != null && Build.VERSION.SDK_INT >= 31 && jeu.getPackageManager().canRequestPackageInstalls()) installer();
    }

    private void installer() {
        if (lancee) return;   // une seule installation, même si on quitte le jeu pendant ce temps
        lancee = true;
        etat("installe", 100);
        final byte[] d = apk;
        new Thread(() -> {
            try {
                PackageInstaller pi = jeu.getPackageManager().getPackageInstaller();
                PackageInstaller.SessionParams p = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
                p.setAppPackageName(jeu.getPackageName());
                if (Build.VERSION.SDK_INT >= 31) p.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
                int id = pi.createSession(p);
                try (PackageInstaller.Session s = pi.openSession(id)) {
                    try (OutputStream o = s.openWrite("valombre", 0, d.length)) { o.write(d); s.fsync(o); }
                    int drapeaux = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
                    s.commit(PendingIntent.getBroadcast(jeu, id, new Intent(jeu, Suivi.class), drapeaux).getIntentSender());
                }
            } catch (Exception e) {
                Log.w(TAG, "installation impossible", e);
                lancee = false;
                etat("prete", 100);
            }
        }, "installation").start();
    }

    /** Suite donnée par Android : demande de confirmation, ou échec. */
    public static class Suivi extends BroadcastReceiver {
        @Override
        public void onReceive(Context c, Intent i) {
            int etat = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
            Log.i(TAG, "état " + etat + " " + i.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE));
            if (etat > PackageInstaller.STATUS_SUCCESS && courante != null) {   // échec ou refus : on pourra réessayer
                courante.lancee = false;
                courante.etat("prete", 100);
            }
            if (etat == PackageInstaller.STATUS_PENDING_USER_ACTION) {
                Intent demande = i.getParcelableExtra(Intent.EXTRA_INTENT);
                if (devant != null && demande != null) devant.startActivity(demande);
            } else if (etat != PackageInstaller.STATUS_SUCCESS && etat != PackageInstaller.STATUS_FAILURE_ABORTED && devant != null) {
                Toast.makeText(c, "La mise à jour n'a pas pu s'installer.", Toast.LENGTH_LONG).show();
            }
        }
    }

    private static byte[] lire(String adresse, int max) throws IOException {
        if (!adresse.startsWith("https://") && !BuildConfig.DEBUG) throw new IOException("adresse non sûre");
        HttpURLConnection c = (HttpURLConnection) new URL(adresse).openConnection();
        c.setConnectTimeout(10000);
        c.setReadTimeout(20000);
        try (InputStream e = c.getInputStream()) {
            ByteArrayOutputStream s = new ByteArrayOutputStream();
            byte[] t = new byte[16384];
            for (int n; (n = e.read(t)) > 0; ) {
                s.write(t, 0, n);
                if (s.size() > max) throw new IOException("fichier trop gros");
            }
            return s.toByteArray();
        } finally {
            c.disconnect();
        }
    }

    private static String empreinte(byte[] d) throws Exception {
        StringBuilder s = new StringBuilder();
        for (byte b : MessageDigest.getInstance("SHA-256").digest(d)) s.append(String.format("%02x", b));
        return s.toString();
    }
}
