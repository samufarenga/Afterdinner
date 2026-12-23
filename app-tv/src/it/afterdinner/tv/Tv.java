package it.afterdinner.tv;

import android.annotation.TargetApi;
import android.app.Activity;
import android.graphics.Color;
import android.net.Uri;
import android.net.http.SslError;
import android.os.Bundle;
import android.os.Handler;
import android.os.SystemClock;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.SslErrorHandler;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.TextView;

/** AfterDinner sulla TV: apre a schermo intero la pagina online, così le novità del sito arrivano senza reinstallare. */
public class Tv extends Activity {
    static final String SITO = "samufarenga.github.io", CARTELLA = "/Afterdinner/", PAGINA = "https://" + SITO + CARTELLA + "tv";
    static final int RIPROVA_MS = 10000, BLOCCATA_MS = 4000;

    FrameLayout tutto;
    WebView web;
    TextView avviso;
    boolean errore, inVista;
    long indietroDa; // da quando la pagina non risponde al tasto indietro
    final Handler orologio = new Handler();
    final Runnable riprova = new Runnable() { public void run() { carica(); } };

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        tutto = new FrameLayout(this);
        tutto.setBackgroundColor(0xff06071a);
        avviso = new TextView(this);
        avviso.setTextColor(Color.WHITE);
        avviso.setTextSize(24);
        avviso.setLineSpacing(0, 1.3f);
        avviso.setGravity(Gravity.CENTER);
        avviso.setBackgroundColor(0xff06071a);
        avviso.setVisibility(View.GONE);
        setContentView(tutto);
        crea();
        tutto.addView(avviso, pieno());
        carica();
    }

    static FrameLayout.LayoutParams pieno() { return new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT); }

    void crea() {
        try { web = new WebView(this); }
        catch (RuntimeException e) { web = null; return; } // sulla TV manca il componente di sistema che mostra le pagine
        web.setBackgroundColor(0xff06071a);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);                  // record e impostazioni restano sulla TV
        s.setMediaPlaybackRequiresUserGesture(false);  // suoni senza dover prima premere un tasto
        s.setUseWideViewPort(true);
        s.setTextZoom(100);                            // i caratteri ingranditi della TV non devono spostare la pagina
        s.setSupportZoom(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setGeolocationEnabled(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new Pagina());
        tutto.addView(web, 0, pieno());
        web.requestFocus();
    }

    void carica() {
        orologio.removeCallbacks(riprova);
        if (web == null) crea();
        if (web == null) { mostra("Questa TV non riesce ad aprire AfterDinner.\nAggiorna «Android System WebView» dal Play Store, poi premi OK."); return; }
        errore = false;
        web.loadUrl(PAGINA);
    }

    void mostra(String t) { avviso.setText(t); avviso.setVisibility(View.VISIBLE); }

    void guasto(String t) {
        errore = true;
        mostra(t + "\n\nRiprovo da solo tra poco, oppure premi OK.");
        orologio.removeCallbacks(riprova);
        if (inVista) orologio.postDelayed(riprova, RIPROVA_MS);
    }

    /** Solo le pagine di AfterDinner: qualunque altro indirizzo non si apre. */
    static boolean nostra(Uri u) {
        String p = u.getPath();
        return "https".equals(u.getScheme()) && SITO.equals(u.getHost()) && u.getPort() == -1 && p != null && p.startsWith(CARTELLA);
    }

    class Pagina extends WebViewClient {
        @Override public boolean shouldOverrideUrlLoading(WebView v, String u) { return !nostra(Uri.parse(u)); }
        @Override @TargetApi(24) public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !nostra(r.getUrl()); }

        @Override public void onReceivedError(WebView v, int codice, String d, String u) { rete(); } // fino ad Android 5: solo pagina principale
        @Override @TargetApi(23) public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) { if (r.isForMainFrame()) rete(); }
        @Override @TargetApi(23) public void onReceivedHttpError(WebView v, WebResourceRequest r, WebResourceResponse e) {
            if (r.isForMainFrame()) guasto("AfterDinner non risponde in questo momento.");
        }
        @Override public void onReceivedSslError(WebView v, SslErrorHandler h, SslError e) {
            h.cancel(); // mai aprire una pagina non sicura; di solito sulle TV è l'orologio sbagliato
            if (PAGINA.equals(e.getUrl())) guasto("Connessione non sicura.\nControlla data e ora della TV.");
        }
        void rete() { guasto("Manca la connessione a internet.\nControlla il Wi-Fi della TV."); }

        @Override public void onPageFinished(WebView v, String u) {
            if (errore) return;
            avviso.setVisibility(View.GONE);
            v.requestFocus();
        }

        /** Se la TV chiude la pagina per mancanza di memoria, si riapre invece di chiudere l'app. */
        @Override @TargetApi(26) public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            if (v != web) return true;
            butta();
            if (inVista) carica(); // altrimenti si riapre al ritorno sull'app
            return true;
        }
    }

    void butta() {
        if (web == null) return;
        tutto.removeView(web);
        web.destroy();
        web = null;
    }

    @Override public boolean dispatchKeyEvent(KeyEvent e) {
        int k = e.getKeyCode();
        boolean ok = k == KeyEvent.KEYCODE_DPAD_CENTER || k == KeyEvent.KEYCODE_ENTER || k == KeyEvent.KEYCODE_NUMPAD_ENTER || k == KeyEvent.KEYCODE_BUTTON_A;
        if (avviso.getVisibility() == View.VISIBLE) {
            if (ok) { if (e.getAction() == KeyEvent.ACTION_UP) carica(); return true; }
            return super.dispatchKeyEvent(e);
        }
        // il tasto centrale arriva alla pagina sempre come Invio, su ogni telecomando
        if (ok && k != KeyEvent.KEYCODE_ENTER)
            e = new KeyEvent(e.getDownTime(), e.getEventTime(), e.getAction(), KeyEvent.KEYCODE_ENTER, e.getRepeatCount(), 0, e.getDeviceId(), 0, e.getFlags(), e.getSource());
        return super.dispatchKeyEvent(e);
    }

    /** Indietro: decide la pagina, come nel browser. Dalla schermata iniziale si esce. */
    @Override public void onBackPressed() {
        if (web == null || avviso.getVisibility() == View.VISIBLE) { finish(); return; }
        long ora = SystemClock.uptimeMillis();
        if (indietroDa != 0) { if (ora - indietroDa > BLOCCATA_MS) finish(); return; }
        indietroDa = ora;
        web.evaluateJavascript("(function(){ if(typeof indietro !== 'function' || window.titolo !== false) return 'esci'; indietro(); return 'ok'; })()", new ValueCallback<String>() {
            public void onReceiveValue(String r) { indietroDa = 0; if ("\"esci\"".equals(r)) finish(); }
        });
    }

    /** Uscendo col tasto Home l'audio tace; tornando riprende. La stanza resta aperta finché la TV tiene l'app in memoria. */
    void audio(boolean acceso) {
        if (web == null) return;
        String f = acceso ? "resume" : "suspend";
        web.evaluateJavascript("(function(){ [window, window.quadro && quadro.contentWindow].forEach(function(w){ try{ if(w && w.AC) w.AC." + f + "(); }catch(e){} }); })()", null);
    }

    @Override protected void onStart() {
        super.onStart();
        inVista = true;
        if (web == null || errore) carica();
        else { web.onResume(); audio(true); }
    }

    @Override protected void onStop() {
        inVista = false;
        orologio.removeCallbacks(riprova);
        audio(false);
        if (web != null) web.onPause();
        super.onStop();
    }

    @Override protected void onDestroy() {
        orologio.removeCallbacksAndMessages(null);
        butta();
        super.onDestroy();
    }
}
