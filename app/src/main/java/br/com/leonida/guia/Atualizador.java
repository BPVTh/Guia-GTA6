package br.com.leonida.guia;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.net.ConnectivityManager;
import android.net.NetworkCapabilities;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import androidx.core.content.FileProvider;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/**
 * Atualização automática do Guia de Leonida.
 *
 * O app lê um version.json publicado no GitHub (Releases). Se o versionCode de lá for maior
 * que o instalado, avisa a tela (atualizacao.js). Ao tocar em "Atualizar agora", baixa o APK
 * e abre o instalador do Android. Sem internet, não faz nada.
 */
public class Atualizador {

    /* O endereço vem do build: no GitHub Actions é o próprio repositório (que precisa ser público). */
    public static final String VERSION_URL = BuildConfig.UPDATE_URL;

    private static final long INTERVALO_MS = 6L * 60 * 60 * 1000; // confere no máximo a cada 6 horas

    private final Activity activity;
    private final WebView webView;
    private final SharedPreferences prefs;
    private volatile JSONObject ultima;
    private volatile File apkBaixado;
    private volatile boolean baixando;

    public Atualizador(Activity activity, WebView webView) {
        this.activity = activity;
        this.webView = webView;
        this.prefs = activity.getSharedPreferences("leonida_atualizacao", Context.MODE_PRIVATE);
    }

    /* ---------- chamado pelo MainActivity ---------- */

    /** Conferência automática, ao terminar de carregar a página. */
    public void conferirSozinho() {
        long agora = System.currentTimeMillis();
        if (agora - prefs.getLong("ultima_conferencia", 0) < INTERVALO_MS) return;
        conferir(false);
    }

    /** Ao voltar da tela "Permitir desta fonte", continua a instalação. */
    public void aoVoltar() {
        if (apkBaixado != null && podeInstalar()) instalar(apkBaixado);
    }

    /* ---------- chamado pela página (window.LeonidaAtualizador) ---------- */

    @JavascriptInterface
    public String appVersion() {
        PackageInfo p = pacote();
        return p == null ? "" : p.versionName;
    }

    @JavascriptInterface
    public void checkUpdate(boolean manual) {
        conferir(manual);
    }

    @JavascriptInterface
    public void installUpdate() {
        final JSONObject info = ultima;
        if (info == null || baixando) return;
        baixando = true;
        new Thread(() -> {
            try {
                String url = info.getString("apk");
                File pasta = new File(activity.getCacheDir(), "atualizacao");
                if (!pasta.exists()) pasta.mkdirs();
                File destino = new File(pasta, "Guia_de_Leonida.apk");
                HttpURLConnection c = abrir(url);
                long total = c.getContentLength();
                try (InputStream in = c.getInputStream(); OutputStream out = new FileOutputStream(destino)) {
                    byte[] buf = new byte[64 * 1024];
                    long lido = 0;
                    int n, ultimoPct = -2;
                    while ((n = in.read(buf)) > 0) {
                        out.write(buf, 0, n);
                        lido += n;
                        int pct = total > 0 ? (int) (lido * 100 / total) : -1;
                        if (pct != ultimoPct) {
                            ultimoPct = pct;
                            js("window.leonidaUpdateProgress&&leonidaUpdateProgress(" + pct + ")");
                        }
                    }
                } finally {
                    c.disconnect();
                }
                apkBaixado = destino;
                activity.runOnUiThread(() -> {
                    if (podeInstalar()) {
                        instalar(destino);
                    } else if (Build.VERSION.SDK_INT >= 26) {
                        js("window.leonidaUpdateState&&leonidaUpdateState('permissao')");
                        Intent i = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                                Uri.parse("package:" + activity.getPackageName()));
                        activity.startActivity(i);
                    }
                });
            } catch (Exception e) {
                js("window.leonidaUpdateState&&leonidaUpdateState('erro')");
            } finally {
                baixando = false;
            }
        }).start();
    }

    /* ---------- interno ---------- */

    private void conferir(final boolean manual) {
        if (!online()) {
            if (manual) js("window.leonidaUpdateState&&leonidaUpdateState('sem-internet')");
            return;
        }
        new Thread(() -> {
            try {
                HttpURLConnection c = abrir(VERSION_URL + "?t=" + System.currentTimeMillis());
                String corpo;
                try (InputStream in = c.getInputStream()) {
                    corpo = ler(in);
                } finally {
                    c.disconnect();
                }
                JSONObject j = new JSONObject(corpo);
                prefs.edit().putLong("ultima_conferencia", System.currentTimeMillis()).apply();
                PackageInfo p = pacote();
                long instalada = p == null ? 0 : (Build.VERSION.SDK_INT >= 28 ? p.getLongVersionCode() : p.versionCode);
                if (j.optLong("versionCode", 0) > instalada) {
                    ultima = j;
                    JSONObject paraTela = new JSONObject();
                    paraTela.put("versionCode", j.getLong("versionCode"));
                    paraTela.put("versionName", j.optString("versionName", ""));
                    paraTela.put("atual", p == null ? "" : p.versionName);
                    paraTela.put("notas", j.optJSONArray("notas") == null ? new JSONArray() : j.getJSONArray("notas"));
                    js("window.leonidaUpdate&&leonidaUpdate(" + paraTela + ")");
                } else if (manual) {
                    js("window.leonidaUpdateNone&&leonidaUpdateNone(" + JSONObject.quote(p == null ? "" : p.versionName) + ")");
                }
            } catch (Exception e) {
                if (manual) js("window.leonidaUpdateState&&leonidaUpdateState('sem-internet')");
            }
        }).start();
    }

    private void instalar(File apk) {
        Uri uri = FileProvider.getUriForFile(activity, activity.getPackageName() + ".atualizacao", apk);
        Intent i = new Intent(Intent.ACTION_VIEW);
        i.setDataAndType(uri, "application/vnd.android.package-archive");
        i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
        js("window.leonidaUpdateState&&leonidaUpdateState('instalando')");
        activity.startActivity(i);
    }

    private boolean podeInstalar() {
        return Build.VERSION.SDK_INT < 26 || activity.getPackageManager().canRequestPackageInstalls();
    }

    private boolean online() {
        ConnectivityManager cm = (ConnectivityManager) activity.getSystemService(Context.CONNECTIVITY_SERVICE);
        if (cm == null) return false;
        NetworkCapabilities nc = cm.getNetworkCapabilities(cm.getActiveNetwork());
        return nc != null && nc.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET);
    }

    private PackageInfo pacote() {
        try {
            return activity.getPackageManager().getPackageInfo(activity.getPackageName(), 0);
        } catch (Exception e) {
            return null;
        }
    }

    /** Abre a conexão seguindo os redirecionamentos do GitHub (github.com → objects.githubusercontent.com). */
    private static HttpURLConnection abrir(String endereco) throws Exception {
        String atual = endereco;
        for (int i = 0; i < 6; i++) {
            HttpURLConnection c = (HttpURLConnection) new URL(atual).openConnection();
            c.setConnectTimeout(15000);
            c.setReadTimeout(30000);
            c.setInstanceFollowRedirects(false);
            c.setRequestProperty("User-Agent", "GuiaDeLeonida");
            int code = c.getResponseCode();
            if (code >= 300 && code < 400) {
                String prox = c.getHeaderField("Location");
                c.disconnect();
                if (prox == null || !prox.startsWith("https://")) throw new Exception("redirecionamento inválido");
                atual = prox;
                continue;
            }
            if (code != 200) {
                c.disconnect();
                throw new Exception("HTTP " + code);
            }
            return c;
        }
        throw new Exception("redirecionamentos demais");
    }

    private static String ler(InputStream in) throws Exception {
        ByteArrayOutputStream b = new ByteArrayOutputStream();
        byte[] buf = new byte[8192];
        int n;
        while ((n = in.read(buf)) > 0) b.write(buf, 0, n);
        return b.toString("UTF-8");
    }

    private void js(final String codigo) {
        activity.runOnUiThread(() -> webView.evaluateJavascript(codigo, null));
    }
}
