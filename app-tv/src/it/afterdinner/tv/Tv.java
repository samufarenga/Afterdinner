package it.afterdinner.tv;

import android.annotation.TargetApi;
import android.app.Activity;
import android.content.Context;
import android.graphics.Color;
import android.net.ConnectivityManager;
import android.net.NetworkInfo;
import android.net.Uri;
import android.net.http.SslError;
import android.net.wifi.WifiInfo;
import android.net.wifi.WifiManager;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.SystemClock;
import android.view.Display;
import android.view.FrameMetrics;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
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
    static final String VERSIONE = "1.2"; // uguale al nome dato a costruisci.sh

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
        pocaElaborazione();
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

    /** Wi-Fi sempre sveglio mentre l'app è in vista: a riposo la TV può trattenere i comandi dei telefoni e consegnarli tutti insieme.
        Si chiedono tutt'e due i modi: quello a bassa latenza (da Android 10) vale solo se la TV lo sa fare, altrimenti resta l'altro. */
    WifiManager.WifiLock[] svegli = {};

    @SuppressWarnings("deprecation")
    void wifiSveglio(boolean si) {
        try {
            if (si && svegli.length == 0) {
                WifiManager w = (WifiManager) getApplicationContext().getSystemService(Context.WIFI_SERVICE);
                if (w == null) return;
                WifiManager.WifiLock piena = w.createWifiLock(WifiManager.WIFI_MODE_FULL_HIGH_PERF, "afterdinner:piena");
                svegli = Build.VERSION.SDK_INT < 29 ? new WifiManager.WifiLock[] {piena}
                    : new WifiManager.WifiLock[] {piena, w.createWifiLock(WifiManager.WIFI_MODE_FULL_LOW_LATENCY, "afterdinner:pronta")};
                for (WifiManager.WifiLock l : svegli) l.setReferenceCounted(false);
            }
            for (WifiManager.WifiLock l : svegli) { if (si) l.acquire(); else if (l.isHeld()) l.release(); }
        } catch (RuntimeException e) { } // TV senza Wi-Fi o che non lo permette: si gioca come prima
    }

    /** Come è collegata la TV, per la nota «Fps in TV»: cavo, oppure Wi-Fi con frequenza e segnale. Niente nome della rete. */
    @SuppressWarnings("deprecation")
    String collegamento() {
        try {
            NetworkInfo n = ((ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE)).getActiveNetworkInfo();
            if (n == null) return "";
            if (n.getType() == ConnectivityManager.TYPE_ETHERNET) return "cavo";
            if (n.getType() != ConnectivityManager.TYPE_WIFI) return "altro";
            WifiInfo i = ((WifiManager) getApplicationContext().getSystemService(Context.WIFI_SERVICE)).getConnectionInfo();
            return "Wi-Fi " + i.getFrequency() + " MHz, segnale " + i.getRssi() + " dBm, " + i.getLinkSpeed() + " Mbit/s";
        } catch (RuntimeException e) { return ""; }
    }

    /** Chiede alla TV di mostrare le immagini subito, senza i ritocchi che le ritardano (come il modo gioco delle console). Da Android 11, e solo se la TV lo sa fare. */
    void pocaElaborazione() {
        if (Build.VERSION.SDK_INT < 30) return;
        try { Window.class.getMethod("setPreferMinimalPostProcessing", boolean.class).invoke(getWindow(), true); } catch (Exception e) { }
    }

    String schermo() {
        try {
            Display d = getWindowManager().getDefaultDisplay();
            String t = d.getMode().getPhysicalWidth() + "x" + d.getMode().getPhysicalHeight() + " a " + Math.round(d.getRefreshRate()) + " Hz";
            if (Build.VERSION.SDK_INT >= 30) t += ", modo gioco " + (Boolean.TRUE.equals(Display.class.getMethod("isMinimalPostProcessingSupported").invoke(d)) ? "chiesto" : "non disponibile");
            return t;
        } catch (Exception e) { return ""; }
    }

    final Misura misura = new Misura();

    /** I fotogrammi che Android consegna davvero allo schermo. La pagina conta solo quelli che prepara lei: se la grafica resta indietro dopo, dal conteggio della pagina non si vede.
        La pagina chiama via() quando si scopre la pista e nota() a fine sessione; fuori da lì non si misura niente. */
    class Misura {
        static final int GRAFICA = 12; // FrameMetrics.GPU_DURATION, da Android 12
        static final long FERMO = 700000000L; // oltre: schermo fermo apposta (pausa), non un fotogramma in ritardo
        Object ascolto;
        HandlerThread filo;
        long inizio, ultimo, somma, massimo, sommaG, massimoG;
        int n, saltati, lente, nonVisti, nG;
        final long[] peggio = new long[3], quando = new long[3];

        @JavascriptInterface public void via() { if (Build.VERSION.SDK_INT >= 26) runOnUiThread(new Runnable() { public void run() { accendi(); } }); }

        @JavascriptInterface public String nota() {
            if (Build.VERSION.SDK_INT < 26) return "";
            runOnUiThread(new Runnable() { public void run() { spegni(); } });
            return testo();
        }

        @TargetApi(26) void accendi() {
            spegni();
            synchronized (this) { inizio = ultimo = somma = massimo = sommaG = massimoG = 0; n = saltati = lente = nonVisti = nG = 0; java.util.Arrays.fill(peggio, 0); }
            final long passo = (long) (1e9 / Math.max(24f, getWindowManager().getDefaultDisplay().getRefreshRate()));
            try {
                if (filo == null) { filo = new HandlerThread("misura"); filo.start(); }
                Window.OnFrameMetricsAvailableListener a = new Window.OnFrameMetricsAvailableListener() {
                    public void onFrameMetricsAvailable(Window w, FrameMetrics m, int persi) { conta(m, persi, passo); }
                };
                getWindow().addOnFrameMetricsAvailableListener(a, new Handler(filo.getLooper()));
                ascolto = a;
            } catch (RuntimeException e) { ascolto = null; }
        }

        @TargetApi(26) void spegni() {
            if (ascolto == null) return;
            try { getWindow().removeOnFrameMetricsAvailableListener((Window.OnFrameMetricsAvailableListener) ascolto); } catch (RuntimeException e) { }
            ascolto = null;
        }

        @TargetApi(26) synchronized void conta(FrameMetrics m, int persi, long passo) {
            long t = m.getMetric(FrameMetrics.VSYNC_TIMESTAMP), d = m.getMetric(FrameMetrics.TOTAL_DURATION), g = Build.VERSION.SDK_INT >= 31 ? m.getMetric(GRAFICA) : 0, b = t - ultimo;
            nonVisti += persi;
            if (inizio == 0) inizio = t;
            else if (persi == 0 && b > passo * 3 / 2 && b < FERMO) {
                saltati += Math.round((double) b / passo) - 1;
                for (int i = 0; i < 3; i++) if (b > peggio[i]) {
                    for (int j = 2; j > i; j--) { peggio[j] = peggio[j - 1]; quando[j] = quando[j - 1]; }
                    peggio[i] = b; quando[i] = t - inizio; break;
                }
            }
            ultimo = t; n++; somma += d; massimo = Math.max(massimo, d);
            if (d > passo * 2) lente++;
            if (g > 0) { nG++; sommaG += g; massimoG = Math.max(massimoG, g); }
        }

        synchronized String testo() {
            if (n < 60) return schermo();
            StringBuilder s = new StringBuilder(schermo()).append(": ").append(n).append(" immagini, saltate ").append(saltati);
            for (int i = 0; i < 3 && peggio[i] > 0; i++) s.append(i == 0 ? " (" : ", ").append(ms(peggio[i])).append(" ms a ").append(quando[i] / 1000000000L).append(" s");
            if (peggio[0] > 0) s.append(")");
            s.append(" · pronte in ").append(ms(somma / n)).append(" ms, max ").append(ms(massimo)).append(", lente ").append(lente);
            if (nG > 0) s.append(" · scheda grafica ").append(ms(sommaG / nG)).append(" ms, max ").append(ms(massimoG));
            if (nonVisti > 0) s.append(" · non misurate ").append(nonVisti);
            return s.toString();
        }

        long ms(long ns) { return Math.round(ns / 1e6); }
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
        web.addJavascriptInterface(misura, "ADMISURA"); // si aprono solo le nostre pagine; due funzioni che contano fotogrammi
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
            v.evaluateJavascript("window.ADTV={v:'" + VERSIONE + "',rete:'" + collegamento() + "'}", null);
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
        wifiSveglio(true);
        if (web == null || errore) carica();
        else { web.onResume(); audio(true); }
    }

    @Override protected void onStop() {
        inVista = false;
        wifiSveglio(false);
        orologio.removeCallbacks(riprova);
        audio(false);
        if (web != null) web.onPause();
        super.onStop();
    }

    @Override protected void onDestroy() {
        orologio.removeCallbacksAndMessages(null);
        butta();
        if (Build.VERSION.SDK_INT >= 26) misura.spegni();
        if (misura.filo != null) misura.filo.quit();
        super.onDestroy();
    }
}
