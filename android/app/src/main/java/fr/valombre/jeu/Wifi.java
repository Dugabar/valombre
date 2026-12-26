package fr.valombre.jeu;

import java.io.BufferedInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.InterfaceAddress;
import java.net.NetworkInterface;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.SocketTimeoutException;
import java.nio.charset.StandardCharsets;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Relie plusieurs appareils du même Wi-Fi, sans serveur : l'un héberge, les autres le trouvent et le rejoignent.
 * Cette classe ne fait que transporter des lignes de texte ; toutes les règles restent dans le jeu (www/js/wifi.js),
 * qui vient chercher ce qui est arrivé avec lire(). Aucune dépendance à Android, pour pouvoir l'essayer ailleurs.
 *
 * Lignes rendues par lire() : un signe, un numéro de lien, une espace, un texte.
 *   +  un joueur se connecte à l'hôte        -  un lien est coupé (0 : celui de l'invité)
 *   >  une ligne reçue                       o  l'invité est relié à l'hôte
 *   p  une partie trouvée : « adresse fiche »
 */
class Wifi {
    /** Fait passer une connexion par le Wi-Fi, même quand Android préfère les données mobiles. */
    interface Attache {
        void lier(DatagramSocket s) throws IOException;
        void lier(Socket s) throws IOException;
    }

    static final int PORT = 47115;
    private static final String APPEL = "VALOMBRE?", REPONSE = "VALOMBRE! ";
    private static final int LIENS_MAX = 12, LIGNE_INVITE = 4096, LIGNE_HOTE = 8 << 20, FILE_MAX = 6 << 20;

    private final Attache attache;
    private final ArrayDeque<String> recus = new ArrayDeque<>();
    private int poids;
    private final Map<Integer, Lien> liens = new ConcurrentHashMap<>();
    private int numero;
    private ServerSocket porte;
    private DatagramSocket guet;
    private volatile String fiche = "";
    private volatile int appel;

    Wifi(Attache attache) { this.attache = attache; }

    boolean actif() { return porte != null || !liens.isEmpty(); }

    // ---- Ce que le jeu vient chercher ----

    private void noter(char quoi, int lien, String txt) {
        synchronized (recus) { recus.add(quoi + String.valueOf(lien) + ' ' + txt); poids += txt.length() + 8; }
    }

    String lire() {
        synchronized (recus) {
            if (recus.isEmpty()) return "";
            String tout = String.join("\n", recus);
            recus.clear();
            poids = 0;
            recus.notifyAll();
            return tout;
        }
    }

    // ---- Héberger ----

    /** Ouvre la partie. Rend les adresses de l'appareil, séparées par des espaces, ou « ! » et la raison d'un échec. */
    synchronized String heberger(String f) {
        arreter();
        fiche = f;
        try {
            ServerSocket s = new ServerSocket();
            s.setReuseAddress(true);
            try { s.bind(new InetSocketAddress(PORT)); }
            catch (IOException pris) { s.close(); s = new ServerSocket(0); }   // port occupé : la recherche donnera le bon
            porte = s;
            final ServerSocket p = s;
            lancer("wifi-porte", () -> accueillir(p));
            guetter(p.getLocalPort());
            StringBuilder l = new StringBuilder();
            for (InterfaceAddress a : reseaux()) l.append(l.length() > 0 ? " " : "").append(a.getAddress().getHostAddress()).append(p.getLocalPort() == PORT ? "" : ":" + p.getLocalPort());
            return l.toString();
        } catch (IOException e) {
            arreter();
            return "!" + e.getMessage();
        }
    }

    void fiche(String f) { fiche = f; }

    private void accueillir(ServerSocket p) {
        while (!p.isClosed()) {
            try {
                Socket s = p.accept();
                if (!proche(s.getInetAddress()) || liens.size() >= LIENS_MAX) { s.close(); continue; }
                int id;
                synchronized (this) { id = ++numero; }
                Lien l = new Lien(id, s, LIGNE_INVITE);
                liens.put(id, l);
                noter('+', id, "");
                l.demarrer();
            } catch (IOException e) {
                if (p.isClosed()) return;
                dormir(200);
            }
        }
    }

    /** Répond à ceux qui cherchent une partie. */
    private void guetter(int port) {
        try {
            DatagramSocket d = new DatagramSocket(null);
            d.setReuseAddress(true);
            d.bind(new InetSocketAddress(PORT));
            guet = d;
            lancer("wifi-guet", () -> {
                byte[] t = new byte[64];
                while (!d.isClosed()) {
                    try {
                        DatagramPacket q = new DatagramPacket(t, t.length);
                        d.receive(q);
                        if (!proche(q.getAddress()) || !APPEL.equals(new String(q.getData(), 0, q.getLength(), StandardCharsets.UTF_8))) continue;
                        byte[] r = (REPONSE + port + ' ' + fiche).getBytes(StandardCharsets.UTF_8);
                        d.send(new DatagramPacket(r, r.length, q.getSocketAddress()));
                    } catch (IOException e) {
                        if (d.isClosed()) return;
                        dormir(200);
                    }
                }
            });
        } catch (IOException e) {
            guet = null;   // on ne sera pas trouvé tout seul, mais l'adresse écrite à la main marche encore
        }
    }

    // ---- Chercher et rejoindre ----

    /** Appelle tout le réseau. Certaines box filtrent les appels groupés : on demande donc aussi à chaque adresse. */
    void chercher() {
        final int tour = ++appel;
        lancer("wifi-recherche", () -> {
            try (DatagramSocket d = new DatagramSocket()) {
                d.setBroadcast(true);
                try { attache.lier(d); } catch (IOException sansWifi) { /* partage de connexion : le réseau par défaut convient */ }
                byte[] q = APPEL.getBytes(StandardCharsets.UTF_8);
                Set<InetAddress> tous = new LinkedHashSet<>();
                tous.add(InetAddress.getByName("255.255.255.255"));
                for (InterfaceAddress a : reseaux()) {
                    if (a.getBroadcast() != null) tous.add(a.getBroadcast());
                    byte[] b = a.getAddress().getAddress();
                    for (int i = 1; i < 255; i++) { b[3] = (byte) i; tous.add(InetAddress.getByAddress(b.clone())); }
                }
                int n = 0;
                for (InetAddress a : tous) {
                    if (tour != appel) return;
                    try { d.send(new DatagramPacket(q, q.length, a, PORT)); } catch (IOException injoignable) { /* adresse suivante */ }
                    if (++n % 32 == 0) dormir(5);
                }
                d.setSoTimeout(400);
                byte[] t = new byte[1024];
                long fin = System.nanoTime() + 1_600_000_000L;
                while (System.nanoTime() < fin && tour == appel) {
                    try {
                        DatagramPacket r = new DatagramPacket(t, t.length);
                        d.receive(r);
                        String s = new String(r.getData(), 0, r.getLength(), StandardCharsets.UTF_8);
                        int e = s.indexOf(' ', REPONSE.length());
                        if (!s.startsWith(REPONSE) || e < 0 || s.indexOf('\n') >= 0) continue;
                        noter('p', 0, r.getAddress().getHostAddress() + ':' + Integer.parseInt(s.substring(REPONSE.length(), e)) + s.substring(e));
                    } catch (SocketTimeoutException rien) { /* on attend encore */ } catch (NumberFormatException autre) { /* pas une partie */ }
                }
            } catch (IOException e) { /* pas de réseau : la liste reste vide */ }
        });
    }

    /** Relie l'invité à l'hôte. Le lien porte le numéro 0. */
    synchronized void rejoindre(String adresse) {
        arreter();
        final int tour = appel;
        lancer("wifi-lien", () -> {
            Socket s = null;
            try {
                int d = adresse.lastIndexOf(':');
                String hote = d < 0 ? adresse : adresse.substring(0, d);
                int port = d < 0 ? PORT : Integer.parseInt(adresse.substring(d + 1));
                InetAddress ip = InetAddress.getByName(hote);
                if (!proche(ip)) throw new IOException("adresse hors du réseau local");
                s = new Socket();
                try { attache.lier(s); } catch (IOException sansWifi) { /* le réseau par défaut convient */ }
                s.connect(new InetSocketAddress(ip, port), 5000);
                Lien l = new Lien(0, s, LIGNE_HOTE);
                synchronized (this) {
                    if (tour != appel) { s.close(); return; }
                    liens.put(0, l);
                    noter('o', 0, "");
                }
                l.demarrer();
            } catch (IOException | IllegalArgumentException e) {
                if (s != null) try { s.close(); } catch (IOException x) { /* déjà fermé */ }
                if (tour == appel) noter('-', 0, "");
            }
        });
    }

    // ---- Parler ----

    /** Envoie des lignes. Rend ce qui attend encore de partir, en octets, ou -1 si le lien n'existe plus. */
    int envoyer(int id, String lignes) {
        Lien l = liens.get(id);
        return l == null ? -1 : l.envoyer((lignes + '\n').getBytes(StandardCharsets.UTF_8));
    }

    /** Coupe un lien, une fois parti ce qui attendait. */
    void fermer(int id) { Lien l = liens.get(id); if (l != null) l.finir(); }

    /** L'hôte met le jeu de côté, ou y revient. */
    void pause(boolean oui) {
        if (porte == null) return;
        for (Lien l : liens.values()) l.envoyer((oui ? "{\"k\":\"pause\"}\n" : "{\"k\":\"pause\",\"fini\":1}\n").getBytes(StandardCharsets.UTF_8));
    }

    synchronized void arreter() {
        appel++;
        ServerSocket p = porte; porte = null;
        DatagramSocket g = guet; guet = null;
        if (p != null) try { p.close(); } catch (IOException e) { /* déjà fermée */ }
        if (g != null) g.close();
        for (Lien l : new ArrayList<>(liens.values())) { liens.remove(l.id); l.finir(); }
        synchronized (recus) { recus.clear(); poids = 0; recus.notifyAll(); }
    }

    private class Lien {
        final int id, max;
        final Socket s;
        private final ArrayDeque<byte[]> file = new ArrayDeque<>();
        private int attend;
        private boolean fini;

        Lien(int id, Socket s, int max) throws IOException {
            this.id = id;
            this.s = s;
            this.max = max;
            s.setTcpNoDelay(true);
        }

        void demarrer() { lancer("wifi-lit-" + id, this::ecouter); lancer("wifi-dit-" + id, this::parler); }

        synchronized int envoyer(byte[] b) {
            if (fini) return -1;
            attend += b.length;
            if (attend > FILE_MAX) { couper(); return -1; }   // ce joueur ne suit plus du tout
            file.add(b);
            notifyAll();
            return attend;
        }

        synchronized void finir() {
            if (fini) return;
            fini = true;
            notifyAll();
            lancer("wifi-fin-" + id, () -> { dormir(3000); couper(); });   // un lien muet ne doit pas rester ouvert
        }

        private void parler() {
            try {
                OutputStream o = s.getOutputStream();
                while (true) {
                    byte[] b;
                    synchronized (this) {
                        while (file.isEmpty() && !fini) wait();
                        b = file.poll();
                    }
                    if (b == null) break;
                    o.write(b);
                    synchronized (this) { attend -= b.length; }
                }
            } catch (IOException | InterruptedException e) { /* lien coupé */ }
            couper();
        }

        private void ecouter() {
            try {
                InputStream e = new BufferedInputStream(s.getInputStream(), 16384);
                ByteArrayOutputStream l = new ByteArrayOutputStream();
                for (int c; (c = e.read()) >= 0; ) {
                    if (c == '\n') {
                        synchronized (recus) { while (poids > 2 << 20 && !s.isClosed()) recus.wait(1000); }   // le jeu est en arrière-plan : on patiente
                        if (liens.get(id) != this) break;
                        noter('>', id, new String(l.toByteArray(), StandardCharsets.UTF_8));
                        l.reset();
                    } else if (l.size() >= max) break;
                    else l.write(c);
                }
            } catch (IOException | InterruptedException e) { /* lien coupé */ }
            couper();
        }

        void couper() {
            try { s.close(); } catch (IOException e) { /* déjà fermé */ }
            synchronized (this) { fini = true; notifyAll(); }
            if (liens.remove(id, this)) noter('-', id, "");
        }
    }

    // ---- Réseau ----

    /** Seulement les appareils du même réseau, jamais Internet. */
    private static boolean proche(InetAddress a) throws IOException {
        if (a.isSiteLocalAddress() || a.isLinkLocalAddress() || a.isLoopbackAddress()) return true;
        byte[] x = a.getAddress();
        for (InterfaceAddress r : reseaux()) {
            byte[] y = r.getAddress().getAddress();
            int egaux = 0;
            while (x.length == 4 && egaux < 32 && ((x[egaux / 8] ^ y[egaux / 8]) >> (7 - egaux % 8) & 1) == 0) egaux++;
            if (egaux >= Math.max(16, r.getNetworkPrefixLength())) return true;
        }
        return false;
    }

    /** Les adresses de l'appareil sur le Wi-Fi ou sur son propre partage de connexion. */
    private static List<InterfaceAddress> reseaux() throws IOException {
        List<InterfaceAddress> l = new ArrayList<>();
        for (NetworkInterface n : Collections.list(NetworkInterface.getNetworkInterfaces())) {
            String nom = n.getName();
            if (!n.isUp() || n.isLoopback() || n.isPointToPoint() || nom.startsWith("rmnet") || nom.startsWith("ccmni") || nom.startsWith("dummy")) continue;
            for (InterfaceAddress a : n.getInterfaceAddresses())
                if (a.getAddress() instanceof Inet4Address) l.add(nom.startsWith("wlan") || nom.startsWith("ap") ? 0 : l.size(), a);
        }
        return l;
    }

    private static void lancer(String nom, Runnable r) { Thread t = new Thread(r, nom); t.setDaemon(true); t.start(); }

    private static void dormir(long ms) { try { Thread.sleep(ms); } catch (InterruptedException e) { Thread.currentThread().interrupt(); } }
}
