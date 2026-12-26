package fr.valombre.jeu;

import android.app.Activity;
import android.content.Context;
import android.graphics.Insets;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.wifi.WifiManager;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.TextView;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.net.DatagramSocket;
import java.net.Socket;

/** Affiche le jeu, rangé dans l'application, en plein écran. */
public class Jeu extends Activity {
    // Adresse interne : elle ne quitte jamais l'appareil et garde les sauvegardes au même endroit.
    private static final String HOTE = "jeu.valombre.invalid";
    private WebView vue;
    private MiseAJour maj;
    private Wifi wifi;
    private WifiManager.MulticastLock ecoute;
    private static long dernierArret;

    @Override
    protected void onCreate(Bundle etat) {
        super.onCreate(etat);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        vue = new WebView(this);
        vue.setBackgroundColor(0xFF1C2430);
        vue.getSettings().setJavaScriptEnabled(true);
        vue.getSettings().setDomStorageEnabled(true);
        vue.getSettings().setAllowFileAccess(false);
        vue.getSettings().setAllowContentAccess(false);
        vue.getSettings().setTextZoom(100);
        vue.setOverScrollMode(View.OVER_SCROLL_NEVER);
        vue.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                if (!HOTE.equals(r.getUrl().getHost())) return null;
                String chemin = r.getUrl().getPath();
                if (chemin == null || chemin.equals("/")) chemin = "/index.html";
                try {
                    return new WebResourceResponse(type(chemin), "utf-8", getAssets().open(chemin.substring(1)));
                } catch (IOException e) {
                    return new WebResourceResponse("text/plain", "utf-8", 404, "Introuvable", null, new ByteArrayInputStream(new byte[0]));
                }
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return !HOTE.equals(r.getUrl().getHost());
            }

            @Override
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                affichageArrete();
                return true;
            }
        });
        FrameLayout cadre = new FrameLayout(this);
        cadre.addView(vue);
        if (Build.VERSION.SDK_INT >= 30) {
            // Laisse la place de l'encoche et du clavier
            cadre.setOnApplyWindowInsetsListener((v, i) -> {
                Insets m = i.getInsets(WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(m.left, m.top, m.right, m.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(cadre);
        maj = new MiseAJour(this, () -> { if (vue != null) vue.evaluateJavascript("dispatchEvent(new Event('pagehide'))", null); },
                e -> { if (vue != null) vue.evaluateJavascript("window.V && V.maj && V.maj(" + e + ")", null); });
        wifi = new Wifi(new ParLeWifi());
        ecoute = ((WifiManager) getApplicationContext().getSystemService(Context.WIFI_SERVICE)).createMulticastLock("valombre");
        ecoute.setReferenceCounted(false);
        vue.addJavascriptInterface(new Pont(), "ValombreApp");
        vue.loadUrl("https://" + HOTE + "/");
    }

    /** Ce que l'écran d'accueil peut demander à l'application. */
    private class Pont {
        @JavascriptInterface public String version() { return BuildConfig.VERSION_NAME; }
        @JavascriptInterface public void verifier() { runOnUiThread(() -> maj.verifier(true)); }
        @JavascriptInterface public void installer() { runOnUiThread(maj::accepter); }
        // Partie à plusieurs sur le même Wi-Fi : voir Wifi.java
        @JavascriptInterface public String wifiHeberger(String fiche) { ecoute.acquire(); return wifi.heberger(fiche); }
        @JavascriptInterface public void wifiFiche(String fiche) { wifi.fiche(fiche); }
        @JavascriptInterface public void wifiChercher() { wifi.chercher(); }
        @JavascriptInterface public void wifiRejoindre(String adresse) { wifi.rejoindre(adresse); }
        @JavascriptInterface public int wifiEnvoyer(int lien, String lignes) { return wifi.envoyer(lien, lignes); }
        @JavascriptInterface public String wifiLire() { return wifi.lire(); }
        @JavascriptInterface public void wifiFermer(int lien) { wifi.fermer(lien); }
        @JavascriptInterface public void wifiArreter() { wifi.arreter(); ecoute.release(); }
    }

    /** Un Wi-Fi sans Internet n'est pas le réseau par défaut d'Android : on le choisit donc nous-mêmes. */
    private class ParLeWifi implements Wifi.Attache {
        private Network reseau() throws IOException {
            ConnectivityManager c = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
            for (Network n : c.getAllNetworks()) {
                NetworkCapabilities q = c.getNetworkCapabilities(n);
                if (q != null && q.hasTransport(NetworkCapabilities.TRANSPORT_WIFI)) return n;
            }
            throw new IOException("pas de Wi-Fi");
        }
        @Override public void lier(DatagramSocket s) throws IOException { reseau().bindSocket(s); }
        @Override public void lier(Socket s) throws IOException { reseau().bindSocket(s); }
    }

    /** Relance le jeu si l'affichage s'arrête. Après deux arrêts rapprochés, attend un geste du joueur. */
    private void affichageArrete() {
        if (vue == null) return;
        wifi.arreter();
        ((ViewGroup) vue.getParent()).removeView(vue);
        vue.destroy();
        vue = null;
        long t = SystemClock.elapsedRealtime();
        boolean repete = dernierArret != 0 && t - dernierArret < 60000;
        dernierArret = t;
        if (!repete) { recreate(); return; }
        TextView mot = new TextView(this);
        mot.setText("Le jeu s'est arrêté. Ta dernière sauvegarde est conservée.\n\nTouche l'écran pour relancer.");
        mot.setTextColor(0xFFF2E6C8);
        mot.setBackgroundColor(0xFF1C2430);
        mot.setTextSize(18);
        mot.setGravity(Gravity.CENTER);
        mot.setPadding(48, 48, 48, 48);
        mot.setOnClickListener(v -> recreate());
        setContentView(mot);
    }

    private static String type(String c) {
        if (c.endsWith(".html")) return "text/html";
        if (c.endsWith(".js")) return "text/javascript";
        if (c.endsWith(".woff2")) return "font/woff2";
        return "application/octet-stream";
    }

    @Override
    public void onWindowFocusChanged(boolean actif) {
        super.onWindowFocusChanged(actif);
        if (actif && vue != null) vue.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override protected void onPause() { super.onPause(); wifi.pause(true); if (vue != null) vue.onPause(); }
    @Override protected void onResume() { super.onResume(); if (vue != null) vue.onResume(); wifi.pause(false); maj.verifier(false); }
    @Override protected void onStop() { super.onStop(); if (!wifi.actif()) maj.enPartant(); }   // pas d'installation au milieu d'une partie à plusieurs
    @Override protected void onDestroy() { super.onDestroy(); wifi.arreter(); if (ecoute.isHeld()) ecoute.release(); }

    /** Le bouton retour ferme d'abord les panneaux du jeu. */
    @Override
    public void onBackPressed() {
        if (vue == null) { moveTaskToBack(true); return; }
        vue.evaluateJavascript("!!(window.V && V.retour && V.retour())", r -> { if (!"true".equals(r)) moveTaskToBack(true); });
    }
}
