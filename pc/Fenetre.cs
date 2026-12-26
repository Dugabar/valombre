// La fenêtre du serveur de Valombre : elle lance le moteur (moteur\node.exe), montre qui joue et l'arrête proprement.
// Compilée pour .NET Framework 4, déjà présent dans Windows 10 et 11. Voir outils/pc.sh.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Win32;

[assembly: AssemblyTitle("Serveur Valombre")]
[assembly: AssemblyProduct("Valombre")]
[assembly: AssemblyVersion("1.0.0.0")]

static class Programme
{
    [DllImport("user32.dll")] static extern bool SetProcessDPIAware();
    [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr f);
    [DllImport("user32.dll")] static extern bool ShowWindow(IntPtr f, int c);

    [STAThread]
    static void Main(string[] args)
    {
        bool premier;
        using (new Mutex(true, "Valombre.Serveur", out premier))
        {
            try { SetProcessDPIAware(); } catch (Exception) { /* pas sous Windows */ }
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            if (!premier)
            {
                Process moi = Process.GetCurrentProcess();
                foreach (Process p in Process.GetProcessesByName(moi.ProcessName))
                    if (p.Id != moi.Id && p.MainWindowHandle != IntPtr.Zero) { ShowWindow(p.MainWindowHandle, 9); SetForegroundWindow(p.MainWindowHandle); return; }
                MessageBox.Show("Le serveur de Valombre est déjà ouvert.", "Serveur Valombre");
                return;
            }
            Application.Run(new Fenetre(Array.IndexOf(args, "/reduit") >= 0));
        }
    }
}

class Joueur
{
    public string Cle, Nom, Niveau;
    public bool EnLigne;
    public override string ToString() { return EnLigne ? Nom + ", niveau " + Niveau : Nom + " (retiré)"; }
}

class Fenetre : Form
{
    [DllImport("kernel32.dll")] static extern uint SetThreadExecutionState(uint e);
    const string DEMARRAGE = @"Software\Microsoft\Windows\CurrentVersion\Run", NOM = "Serveur Valombre";
    static readonly Color Nuit = Color.FromArgb(28, 36, 48), Ardoise = Color.FromArgb(40, 62, 92), Tuile = Color.FromArgb(200, 67, 47), Clair = Color.FromArgb(245, 234, 210), Vert = Color.FromArgb(139, 209, 104), Or = Color.FromArgb(255, 211, 77);

    readonly string ici = AppDomain.CurrentDomain.BaseDirectory;
    readonly string donnees = Environment.GetEnvironmentVariable("VALOMBRE_DONNEES") ?? Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Valombre Serveur");
    readonly Label titre, etat, adresse, info;
    readonly ListBox liste;
    readonly Button retirer, marche;
    readonly CheckBox nouveaux, veille, demarrage;
    Process moteur;
    bool ferme, arretVoulu, remplit;
    string derniereErreur = "";
    int chutes;
    DateTime lance;

    public Fenetre(bool reduit)
    {
        Text = "Serveur Valombre";
        AutoScaleDimensions = new SizeF(96, 96);
        AutoScaleMode = AutoScaleMode.Dpi;
        Font = new Font("Segoe UI", 10f);
        BackColor = Ardoise;
        ForeColor = Clair;
        ClientSize = new Size(460, 590);
        FormBorderStyle = FormBorderStyle.FixedSingle;
        MaximizeBox = false;
        StartPosition = FormStartPosition.CenterScreen;
        try { Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath); } catch (Exception) { /* icône par défaut */ }

        titre = Texte("Valombre", 20, 12, 420, 40, 18, true); titre.BackColor = Tuile; titre.ForeColor = Color.White;
        Panel haut = new Panel { Location = new Point(0, 0), Size = new Size(460, 62), BackColor = Tuile };
        haut.Controls.Add(titre); Controls.Add(haut);
        etat = Texte("Démarrage…", 20, 76, 420, 30, 14, true); Controls.Add(etat);
        adresse = Texte("", 20, 108, 420, 62, 10, false); Controls.Add(adresse);
        Controls.Add(Texte("Joueurs", 20, 176, 200, 24, 11, true));
        liste = new ListBox { Location = new Point(20, 204), Size = new Size(300, 130), BackColor = Nuit, ForeColor = Clair, BorderStyle = BorderStyle.None, IntegralHeight = false, Font = new Font("Segoe UI", 11f), AccessibleName = "Joueurs" };
        liste.SelectedIndexChanged += delegate { Choix(); }; Controls.Add(liste);
        retirer = Bouton("Retirer", 330, 204, 110, Ardoise); retirer.Click += delegate { Retirer(); }; retirer.Enabled = false; Controls.Add(retirer);
        nouveaux = Case("Accepter de nouveaux joueurs", 346, true); nouveaux.CheckedChanged += delegate { if (!remplit) Dire("nouveaux\t" + (nouveaux.Checked ? "1" : "0")); };
        veille = Case("Empêcher le PC de se mettre en veille", 374, !File.Exists(Path.Combine(donnees, "veille-permise"))); veille.CheckedChanged += delegate { RetenirVeille(); Eveil(); };
        demarrage = Case("Démarrer avec Windows", 402, Inscrit()); demarrage.CheckedChanged += delegate { Inscrire(); };
        info = Texte("", 20, 434, 420, 44, 9, false); info.ForeColor = Or; Controls.Add(info);
        marche = Bouton("Arrêter le serveur", 20, 486, 200, Tuile); marche.Click += delegate { if (moteur != null) Arreter(); else { chutes = 0; Lancer(); } }; Controls.Add(marche);
        Button aide = Bouton("Un appareil ne le voit pas ?", 230, 486, 210, Ardoise); aide.Click += delegate { Aide(); }; Controls.Add(aide);
        Button dossier = Bouton("Dossier du monde", 20, 536, 200, Ardoise); dossier.Click += delegate { Directory.CreateDirectory(donnees); Process.Start("explorer.exe", "\"" + donnees + "\""); }; Controls.Add(dossier);
        Button neuf = Bouton("Recommencer un monde", 230, 536, 210, Ardoise); neuf.Click += delegate { Recommencer(); }; Controls.Add(neuf);
        if (reduit) WindowState = FormWindowState.Minimized;
        Load += delegate { Lancer(); };
    }

    // ---- Morceaux de fenêtre ----
    static Label Texte(string t, int x, int y, int l, int h, float taille, bool gras) { return new Label { Text = t, Location = new Point(x, y), Size = new Size(l, h), Font = new Font("Segoe UI", taille, gras ? FontStyle.Bold : FontStyle.Regular), UseMnemonic = false }; }
    static Button Bouton(string t, int x, int y, int l, Color fond) { Button b = new Button { Text = t, Location = new Point(x, y), Size = new Size(l, 40), BackColor = fond, ForeColor = Color.White, FlatStyle = FlatStyle.Flat, UseVisualStyleBackColor = false }; b.FlatAppearance.BorderColor = Nuit; b.FlatAppearance.BorderSize = 2; return b; }
    CheckBox Case(string t, int y, bool oui) { CheckBox c = new CheckBox { Text = t, Location = new Point(20, y), Size = new Size(420, 26), Checked = oui }; Controls.Add(c); return c; }

    // ---- Le moteur ----
    void Lancer()
    {
        string node = Path.Combine(ici, "moteur", "node.exe"), js = Path.Combine(ici, "moteur", "demarrage.js");
        if (!File.Exists(node) || !File.Exists(js))
        {
            etat.Text = "Il manque des fichiers"; marche.Text = "Démarrer le serveur";
            MessageBox.Show(this, "Décompresse d’abord tout le dossier : fais un clic droit sur le fichier zip, puis « Extraire tout ». Ouvre ensuite « Serveur Valombre » dans le nouveau dossier.", Text);
            return;
        }
        derniereErreur = ""; arretVoulu = false; lance = DateTime.Now;
        etat.ForeColor = Clair; etat.Text = "Démarrage…"; info.Text = ""; marche.Text = "Arrêter le serveur"; marche.Enabled = true;
        Process p = new Process { EnableRaisingEvents = true, StartInfo = new ProcessStartInfo(node, "\"" + js + "\"") { UseShellExecute = false, CreateNoWindow = true, WorkingDirectory = ici, RedirectStandardInput = true, RedirectStandardOutput = true, RedirectStandardError = true, StandardOutputEncoding = Encoding.UTF8, StandardErrorEncoding = Encoding.UTF8 } };
        p.OutputDataReceived += (o, e) => { if (e.Data != null) Ici(() => { if (moteur == p) Lire(e.Data); }); };
        p.ErrorDataReceived += (o, e) => { if (e.Data != null) Noter(e.Data); };
        p.Exited += (o, e) => Ici(() => Fini(p));
        try { p.Start(); }
        catch (Exception e) { etat.Text = "Le serveur ne démarre pas"; info.Text = e.Message; marche.Text = "Démarrer le serveur"; return; }
        moteur = p; p.BeginOutputReadLine(); p.BeginErrorReadLine(); Eveil();
    }

    void Ici(Action a) { try { if (IsHandleCreated && !IsDisposed) BeginInvoke(a); } catch (InvalidOperationException) { /* fenêtre fermée */ } }

    void Noter(string t)
    {
        try
        {
            Directory.CreateDirectory(donnees); string f = Path.Combine(donnees, "journal.txt");
            lock (this) { if (File.Exists(f) && new FileInfo(f).Length > 1000000) File.Delete(f); File.AppendAllText(f, DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss ") + t + "\r\n"); }
        }
        catch (Exception) { /* le journal n'est pas indispensable */ }
    }

    void Dire(string t)
    {
        try { if (moteur != null) { byte[] b = Encoding.UTF8.GetBytes(t + "\n"); Stream s = moteur.StandardInput.BaseStream; s.Write(b, 0, b.Length); s.Flush(); } }
        catch (Exception) { /* le moteur vient de s'arrêter : Exited s'en occupe */ }
    }

    void Lire(string t)
    {
        string[] m = t.Split('\t');
        if (m[0] == "erreur" && m.Length > 1) { derniereErreur = m[1]; info.Text = m[1]; return; }
        if (m[0] == "info" && m.Length > 1) { MessageBox.Show(this, m[1], Text); return; }
        if (m[0] != "etat") return;
        string adr = "", prete = "", souci = ""; int n = 0; List<Joueur> l = new List<Joueur>();
        for (int i = 1; i < m.Length; i++)
        {
            int e = m[i].IndexOf('='); if (e < 0) continue; string k = m[i].Substring(0, e), v = m[i].Substring(e + 1);
            if (k == "version") titre.Text = "Valombre " + v;
            else if (k == "adresses") adr = v;
            else if (k == "prete") prete = v;
            else if (k == "souci") souci = v;
            else if (k == "nouveaux") { remplit = true; nouveaux.Checked = v == "1"; remplit = false; }
            else if (k == "j") { string[] j = v.Split(new[] { '|' }, 4); if (j.Length == 4) { l.Add(new Joueur { Cle = j[0], EnLigne = j[1] == "1", Niveau = j[2], Nom = j[3] }); if (j[1] == "1") n++; } }
        }
        etat.ForeColor = adr == "" ? Or : Vert;
        etat.Text = adr == "" ? "Aucun réseau trouvé" : n == 0 ? "Le monde est ouvert" : "Le monde est ouvert, " + n + (n > 1 ? " joueurs" : " joueur");
        adresse.Text = adr == "" ? "Relie ce PC à ta box, en Wi-Fi ou par câble." : "Sur le téléphone : « Jouer en Wi-Fi », puis « Partie de ton PC ».\nSinon, écris cette adresse : " + adr.Split(' ')[0];
        info.Text = souci != "" ? souci : prete != "" ? "La version " + prete + " est prête. Elle s’installera quand tout le monde aura quitté." : "";
        string choisi = liste.SelectedItem is Joueur ? ((Joueur)liste.SelectedItem).Cle : null;
        liste.BeginUpdate(); liste.Items.Clear(); foreach (Joueur j in l) { liste.Items.Add(j); if (j.Cle == choisi) liste.SelectedItem = j; } liste.EndUpdate(); Choix();
    }

    void Fini(Process p)
    {
        if (moteur != p) return; int code = p.ExitCode; moteur = null; p.Dispose(); liste.Items.Clear(); Choix(); Eveil(); if (ferme) return;
        if (code == 75) { Lancer(); return; }   // une nouvelle version du moteur est là
        if (DateTime.Now - lance > TimeSpan.FromMinutes(5)) chutes = 0;
        if (!arretVoulu && code != 3 && ++chutes <= 3) { Noter("moteur arrêté, code " + code); Lancer(); return; }
        etat.ForeColor = Or; etat.Text = arretVoulu ? "Le serveur est arrêté" : "Le serveur s’est arrêté"; adresse.Text = arretVoulu ? "Le monde est gardé sur ce PC." : ""; marche.Text = "Démarrer le serveur"; marche.Enabled = true;
        if (!arretVoulu) info.Text = derniereErreur != "" ? derniereErreur : "Les détails sont dans « journal.txt », dans le dossier du monde.";
    }

    void Arreter() { arretVoulu = true; marche.Enabled = false; etat.Text = "Sauvegarde…"; Dire("arreter"); }

    // ---- Boutons ----
    void Choix() { Joueur j = liste.SelectedItem as Joueur; retirer.Enabled = j != null; retirer.Text = j == null || j.EnLigne ? "Retirer" : "Réadmettre"; }

    void Retirer()
    {
        Joueur j = liste.SelectedItem as Joueur; if (j == null) return;
        if (!j.EnLigne) Dire("rendre\t" + j.Cle);
        else if (MessageBox.Show(this, "Retirer " + j.Nom + " du monde ? Son personnage est gardé, et tu pourras le réadmettre ici.", Text, MessageBoxButtons.YesNo) == DialogResult.Yes) Dire("retirer\t" + j.Cle);
    }

    void Recommencer()
    {
        if (moteur == null) { MessageBox.Show(this, "Démarre d’abord le serveur.", Text); return; }
        if (MessageBox.Show(this, "Recommencer un monde tout neuf ? Tous les joueurs repartiront du début. L’ancien monde reste dans le dossier du monde.", Text, MessageBoxButtons.YesNo, MessageBoxIcon.Warning, MessageBoxDefaultButton.Button2) == DialogResult.Yes) Dire("recommencer");
    }

    void Aide()
    {
        MessageBox.Show(this, "1. Le téléphone et ce PC doivent être sur la même box. Un Wi-Fi « invité » ne marche pas.\n\n2. Au premier lancement, Windows demande si « Node.js » peut utiliser le réseau. Il faut répondre « Autoriser » : c’est le moteur du serveur.\n\n3. Si tu as refusé : ouvre « Autoriser une application via le pare-feu Windows », puis coche « Privé » et « Public » en face de Node.js.\n\n4. Le jeu doit être à jour sur le téléphone.\n\n5. En dernier recours, écris l’adresse affichée ici dans « Jouer en Wi-Fi », « Écrire l’adresse ».", "Un appareil ne voit pas le serveur");
    }

    // ---- Windows ----
    void Eveil() { try { SetThreadExecutionState(moteur != null && veille.Checked ? 0x80000001u : 0x80000000u); } catch (Exception) { /* pas sous Windows */ } }

    void RetenirVeille()
    {
        string f = Path.Combine(donnees, "veille-permise");
        try { Directory.CreateDirectory(donnees); if (veille.Checked) File.Delete(f); else File.WriteAllText(f, ""); } catch (Exception) { /* réglage perdu au prochain lancement, sans gravité */ }
    }

    static bool Inscrit() { try { using (RegistryKey k = Registry.CurrentUser.OpenSubKey(DEMARRAGE)) return k != null && k.GetValue(NOM) != null; } catch (Exception) { return false; } }

    void Inscrire()
    {
        try { using (RegistryKey k = Registry.CurrentUser.CreateSubKey(DEMARRAGE)) { if (demarrage.Checked) k.SetValue(NOM, "\"" + Application.ExecutablePath + "\" /reduit"); else k.DeleteValue(NOM, false); } }
        catch (Exception e) { info.Text = e.Message; }
    }

    protected override void OnFormClosing(FormClosingEventArgs e)
    {
        bool joue = false; foreach (object o in liste.Items) joue |= ((Joueur)o).EnLigne;
        if (moteur != null && joue && e.CloseReason == CloseReason.UserClosing && MessageBox.Show(this, "Des joueurs sont dans le monde. Fermer arrête le serveur. Continuer ?", Text, MessageBoxButtons.YesNo) != DialogResult.Yes) { e.Cancel = true; return; }
        ferme = true; Process p = moteur;
        if (p != null) { Dire("arreter"); try { if (!p.WaitForExit(8000)) p.Kill(); } catch (InvalidOperationException) { /* déjà arrêté */ } }
        base.OnFormClosing(e);
    }
}
