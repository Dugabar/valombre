package fr.valombre.jeu;

import android.app.Activity;
import android.graphics.Insets;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import java.io.ByteArrayInputStream;
import java.io.IOException;

/** Affiche le jeu, rangé dans l'application, en plein écran. */
public class Jeu extends Activity {
    // Adresse interne : elle ne quitte jamais l'appareil et garde les sauvegardes au même endroit.
    private static final String HOTE = "jeu.valombre.invalid";
    private WebView vue;
    private MiseAJour maj;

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
        maj = new MiseAJour(this, () -> vue.evaluateJavascript("dispatchEvent(new Event('pagehide'))", null));
        vue.loadUrl("https://" + HOTE + "/");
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
        if (actif) vue.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override protected void onPause() { super.onPause(); vue.onPause(); }
    @Override protected void onResume() { super.onResume(); vue.onResume(); maj.verifier(); }
    @Override protected void onStop() { super.onStop(); maj.enPartant(); }

    /** Le bouton retour ferme d'abord les panneaux du jeu. */
    @Override
    public void onBackPressed() {
        vue.evaluateJavascript("!!(window.V && V.retour && V.retour())", r -> { if (!"true".equals(r)) moveTaskToBack(true); });
    }
}
