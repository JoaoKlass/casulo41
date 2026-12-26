package br.com.casulo41;

import android.app.Activity;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.IOException;
import java.security.SecureRandom;
import org.json.JSONObject;

public class MainActivity extends Activity {
    private static final String LOCAL = "file:///android_asset/";
    private WebView web;
    private String site;
    private SharedPreferences dados;
    private volatile String codigo = null;
    private String chegou = null; // login que voltou antes de a pagina abrir
    private boolean pronta = false;
    private volatile boolean embutido = false; // usa a copia do jogo que vem dentro do app
    private boolean respondeu = false;
    private final Runnable demora = new Runnable() { @Override public void run() { if (!respondeu) usaEmbutido(); } };

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        Window w = getWindow();
        w.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28) {
            try { // usa a area do recorte da camera
                WindowManager.LayoutParams lp = w.getAttributes();
                lp.getClass().getField("layoutInDisplayCutoutMode").setInt(lp, 1);
                w.setAttributes(lp);
            } catch (Exception ignored) { }
        }
        site = getString(R.string.site);
        dados = getSharedPreferences("casulo41", MODE_PRIVATE);
        codigo = dados.getString("codigo", null);
        web = new WebView(this);
        web.setBackgroundColor(0xFF160A18);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setLongClickable(false);
        web.setHapticFeedbackEnabled(false);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(true);
        s.setTextZoom(100);
        web.addJavascriptInterface(new Ponte(), "App");
        web.setWebViewClient(new WebViewClient() {
            // existe a partir do Android 7, o minimo do jogo
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest q) {
                String u = q.getUrl().toString();
                if (u.startsWith(site) && !u.contains("baixar.html") && !u.endsWith(".apk")) return false;
                if (u.startsWith(LOCAL)) return false;
                if (u.startsWith("https://")) abrirFora(u);
                return true;
            }
            @Override
            public void onReceivedError(WebView v, WebResourceRequest q, WebResourceError e) {
                if (q.isForMainFrame() && q.getUrl().toString().startsWith(site)) usaEmbutido();
            }
            @Override
            public void onReceivedHttpError(WebView v, WebResourceRequest q, WebResourceResponse r) {
                if (q.isForMainFrame() && q.getUrl().toString().startsWith(site)) usaEmbutido();
            }
            @Override
            public void onPageCommitVisible(WebView v, String u) {
                if (u != null && u.startsWith(site)) respondeu = true;
            }
            // mesma origem do site: o progresso e o mesmo com ou sem internet
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest q) {
                String u = q.getUrl().toString();
                if (!embutido || !"GET".equals(q.getMethod()) || !u.startsWith(site)) return null;
                String n = u.substring(site.length()).split("[?#]", 2)[0];
                if (n.isEmpty()) n = "index.html";
                if (n.equals("entrar.html") || n.equals("baixar.html") || n.equals("sw.js")) return null;
                try {
                    return new WebResourceResponse(tipo(n), n.endsWith("png") || n.endsWith("woff2") ? null : "utf-8", getAssets().open("jogo/" + n));
                } catch (IOException e) { return null; }
            }
            @Override
            public void onPageFinished(WebView v, String u) {
                pronta = u != null && u.startsWith(site);
                if (pronta) entrega();
            }
        });
        setContentView(web);
        cheia();
        trata(getIntent());
        // na primeira abertura, busca o progresso guardado pelas versoes antigas
        if (dados.getBoolean("migrou", false)) abre(); else web.loadUrl(LOCAL + "migra.html");
    }

    // procura a versao mais nova; se o site nao responder, abre a que veio no app
    private void abre() {
        respondeu = false;
        web.removeCallbacks(demora);
        web.postDelayed(demora, 8000);
        web.loadUrl(site);
    }

    private void usaEmbutido() {
        web.removeCallbacks(demora);
        if (embutido) return;
        embutido = true;
        web.post(new Runnable() { @Override public void run() { web.stopLoading(); web.loadUrl(site); } });
    }

    private static String tipo(String n) {
        return n.endsWith(".html") ? "text/html" : n.endsWith(".css") ? "text/css" : n.endsWith(".js") ? "text/javascript"
            : n.endsWith(".png") ? "image/png" : n.endsWith(".woff2") ? "font/woff2" : "application/json";
    }

    private void abrirFora(String u) {
        try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(u)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (Exception ignored) { }
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        trata(i);
        entrega();
    }

    // volta do login: so vale se trouxer o codigo sorteado por este aparelho
    private void trata(Intent i) {
        Uri u = i == null ? null : i.getData();
        if (u == null || !"casulo41".equals(u.getScheme())) return;
        String s = u.getQueryParameter("s"), t = u.getQueryParameter("t");
        if (codigo != null && codigo.equals(s) && t != null && t.length() < 6000) {
            chegou = t;
            codigo = null;
            dados.edit().remove("codigo").apply();
        }
        i.setData(null);
    }

    private void entrega() {
        if (!pronta || chegou == null) return;
        final String t = chegou;
        chegou = null;
        web.evaluateJavascript("window.recebeToken&&recebeToken(" + JSONObject.quote(t) + ")", null);
    }

    // o que o jogo pode pedir ao aparelho
    private class Ponte {
        @JavascriptInterface
        public void entrar() {
            byte[] b = new byte[16];
            new SecureRandom().nextBytes(b);
            StringBuilder s = new StringBuilder();
            for (byte x : b) s.append(String.format("%02x", x));
            codigo = s.toString();
            dados.edit().putString("codigo", codigo).apply();
            abrirFora(site + "entrar.html?s=" + codigo);
        }
        @JavascriptInterface
        public void compartilhar(String t) {
            Intent i = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, t);
            startActivity(Intent.createChooser(i, "Mandar o jogo").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        }
        @JavascriptInterface
        public String antigo() { return dados.getString("antigo", ""); }
        @JavascriptInterface
        public void herdado() { dados.edit().remove("antigo").apply(); }
        @JavascriptInterface
        public void migra(String json) {
            SharedPreferences.Editor e = dados.edit().putBoolean("migrou", true);
            if (json != null && json.length() > 2) e.putString("antigo", json);
            e.commit();
            abreSite();
        }
        private void abreSite() {
            runOnUiThread(new Runnable() { @Override public void run() { abre(); } });
        }
    }

    private void cheia() {
        getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
    }

    @Override
    public void onWindowFocusChanged(boolean f) {
        super.onWindowFocusChanged(f);
        if (f) cheia();
    }

    @Override
    protected void onPause() {
        web.evaluateJavascript("if(typeof saveGame==='function'){if(G.mode==='play'&&W&&!W.hub)UI.pause();else saveGame();if(AU.ctx)AU.ctx.suspend()}", null);
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        web.evaluateJavascript("typeof AU!=='undefined'&&AU.ctx&&AU.ctx.resume()", null);
        cheia();
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("typeof voltar==='function'&&voltar()", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String v) {
                if (!"true".equals(v)) moveTaskToBack(true);
            }
        });
    }
}
