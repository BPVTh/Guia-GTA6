package br.com.leonida.guia;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.speech.RecognizerIntent;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import androidx.webkit.WebViewAssetLoader;

import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;

/**
 * Guia de Leonida: o app inteiro é a página em assets/index.html, aberta num WebView.
 *
 * O endereço interno (https://appassets.androidplatform.net/assets/index.html) é o mesmo da
 * versão 1.5.0. Não mude: o progresso salvo (localStorage) fica preso a esse endereço.
 */
public final class MainActivity extends Activity {

    private static final String HOST = "appassets.androidplatform.net";
    private static final String INICIO = "https://" + HOST + "/assets/index.html";
    private static final int IMPORTAR = 100;
    private static final int EXPORTAR = 101;
    private static final int VOZ_MAPA = 102;
    private static final int VOZ_CHECKLIST = 103;
    private static final int LER_TELAS = 104;
    private static final int FUNDO = Color.parseColor("#100B2A");

    private WebView guia;
    private boolean guiaPronto;
    private boolean vozAberta;
    private boolean leituraAberta;
    private String vozPendente;
    private String exportPendente;
    private String syncPendente;
    private ValueCallback<Uri[]> importCallback;
    private Atualizador atualizador;

    private Uri fotoDaCamera;
    private java.io.File fotoDaCameraArquivo;

    private static boolean pedeImagem(WebChromeClient.FileChooserParams params) {
        if (params == null || params.getAcceptTypes() == null) return false;
        for (String t : params.getAcceptTypes()) if (t != null && t.startsWith("image/")) return true;
        return false;
    }

    /** Câmera do aparelho gravando num arquivo do cache do app (sem pedir permissão de câmera ao guia). */
    private Intent intentCamera() {
        Intent camera = new Intent(android.provider.MediaStore.ACTION_IMAGE_CAPTURE);
        if (camera.resolveActivity(getPackageManager()) == null) return null;
        try {
            java.io.File pasta = new java.io.File(getCacheDir(), "fotos");
            if (!pasta.exists() && !pasta.mkdirs()) return null;
            java.io.File[] velhas = pasta.listFiles();
            if (velhas != null) for (java.io.File f : velhas) f.delete();
            fotoDaCameraArquivo = new java.io.File(pasta, "foto-" + System.currentTimeMillis() + ".jpg");
            fotoDaCamera = androidx.core.content.FileProvider.getUriForFile(this, getPackageName() + ".atualizacao", fotoDaCameraArquivo);
            camera.putExtra(android.provider.MediaStore.EXTRA_OUTPUT, fotoDaCamera);
            camera.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
            camera.setClipData(ClipData.newRawUri("", fotoDaCamera));
            return camera;
        } catch (Exception e) {
            fotoDaCamera = null;
            fotoDaCameraArquivo = null;
            return null;
        }
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().setStatusBarColor(FUNDO);
        getWindow().setNavigationBarColor(FUNDO);

        final WebViewAssetLoader assets = new WebViewAssetLoader.Builder()
                .setDomain(HOST)
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        guia = new WebView(this);
        guia.setBackgroundColor(FUNDO);
        WebSettings s = guia.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(true);

        guia.addJavascriptInterface(new AcoesDoGuia(), "LeonidaAndroid");
        atualizador = new Atualizador(this, guia);
        guia.addJavascriptInterface(atualizador, "LeonidaAtualizador");

        guia.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                WebResourceResponse r = assets.shouldInterceptRequest(request.getUrl());
                if (r != null) return r;
                // Exceções: as fotos dos pontos do mapa (Open GTA 6 Map e mapa do Jean Ropke), quando houver internet.
                Uri u = request.getUrl();
                if ("GET".equals(request.getMethod()) && u != null && "https".equals(u.getScheme())
                        && "raw.githubusercontent.com".equals(u.getHost()) && u.getPath() != null
                        && u.getPath().startsWith("/fbritoferreira/gta6/main/public/screenshots/")) return null;
                if ("GET".equals(request.getMethod()) && u != null && "https".equals(u.getScheme())
                        && "map-tiles.b-cdn.net".equals(u.getHost()) && u.getPath() != null
                        && u.getPath().startsWith("/media/gtavi/")) return null;
                // Fotos da comunidade: o servidor próprio do guia (Cloudflare Worker leonida-fotos), para enviar e ver.
                if (u != null && "https".equals(u.getScheme()) && u.getHost() != null
                        && u.getHost().matches("leonida-fotos\\.[a-z0-9-]+\\.workers\\.dev")) return null;
                // Todo o resto fora dos arquivos do app fica bloqueado: o guia funciona offline.
                return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                        Collections.<String, String>emptyMap(), new ByteArrayInputStream(new byte[0]));
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !ehDoGuia(request.getUrl());
            }

            @Override
            @SuppressWarnings("deprecation")
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return !ehDoGuia(Uri.parse(url));
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                if (INICIO.equals(url)) {
                    guiaPronto = true;
                    entregarVoz();
                    entregarSync();
                    atualizador.conferirSozinho();
                }
            }
        });

        guia.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (importCallback != null) importCallback.onReceiveValue(null);
                importCallback = callback;
                fotoDaCamera = null;
                try {
                    if (pedeImagem(params)) {
                        // Foto de um ponto: galeria (ou arquivos) e, se o aparelho tiver, a câmera na mesma escolha.
                        Intent galeria = new Intent(Intent.ACTION_GET_CONTENT).setType("image/*");
                        galeria.addCategory(Intent.CATEGORY_OPENABLE);
                        Intent escolha = Intent.createChooser(galeria, "Foto do lugar");
                        Intent camera = intentCamera();
                        if (camera != null) escolha.putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[]{camera});
                        startActivityForResult(escolha, IMPORTAR);
                        return true;
                    }
                    Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("*/*");
                    i.addCategory(Intent.CATEGORY_OPENABLE);
                    startActivityForResult(i, IMPORTAR);
                } catch (ActivityNotFoundException e) {
                    importCallback = null;
                    callback.onReceiveValue(null);
                    Toast.makeText(MainActivity.this, "Seletor de arquivos indisponível.", Toast.LENGTH_SHORT).show();
                }
                return true;
            }
        });

        setContentView(guia);
        guardarSync(getIntent());
        guia.loadUrl(INICIO);
    }

    /* ---------- Progresso que chega de fora (mensagem compartilhada ou link "Abrir no app") ---------- */

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        guardarSync(intent);
        entregarSync();
    }

    private void guardarSync(Intent i) {
        if (i == null) return;
        String t = null;
        if (Intent.ACTION_SEND.equals(i.getAction())) {
            CharSequence c = i.getCharSequenceExtra(Intent.EXTRA_TEXT);
            if (c != null) t = c.toString();
        } else if (Intent.ACTION_VIEW.equals(i.getAction())) {
            t = i.getStringExtra("codigo");
            if (t == null && i.getData() != null) t = i.getData().toString();
        }
        if (t != null && t.contains("LEO1.") && t.length() <= 2_000_000) syncPendente = t;
        else if (Intent.ACTION_SEND.equals(i.getAction()))
            Toast.makeText(this, "Essa mensagem não tem um código do Guia de Leonida.", Toast.LENGTH_LONG).show();
    }

    private void entregarSync() {
        if (guiaPronto && guia != null && syncPendente != null) {
            guia.evaluateJavascript("window.leonidaReceberSync && window.leonidaReceberSync(" + JSONObject.quote(syncPendente) + ")", null);
            syncPendente = null;
        }
    }

    private static boolean ehDoGuia(Uri uri) {
        return uri != null && "https".equals(uri.getScheme()) && HOST.equals(uri.getHost());
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (atualizador != null) atualizador.aoVoltar();
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        if (guia != null && guia.canGoBack()) guia.goBack();
        else super.onBackPressed();
    }

    /* ---------- Busca por voz ---------- */

    private void iniciarVoz(int codigo) {
        if (vozAberta) return;
        Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "pt-BR");
        i.putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE, true);
        i.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
        i.putExtra(RecognizerIntent.EXTRA_PROMPT, codigo == VOZ_MAPA
                ? "O que você quer encontrar no mapa?" : "O que você quer encontrar no checklist?");
        vozAberta = true;
        try {
            startActivityForResult(i, codigo);
        } catch (ActivityNotFoundException | SecurityException e) {
            vozAberta = false;
            Toast.makeText(this, "Busca por voz indisponível neste celular. Use a busca por texto.", Toast.LENGTH_LONG).show();
        }
    }

    private void receberVoz(int codigo, int resultado, Intent dados) {
        vozAberta = false;
        if (resultado != RESULT_OK || dados == null) return;
        ArrayList<String> r = dados.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
        String texto = (r != null && !r.isEmpty()) ? r.get(0) : null;
        if (texto == null || texto.trim().isEmpty()) {
            Toast.makeText(this, "Nenhuma fala reconhecida.", Toast.LENGTH_SHORT).show();
            return;
        }
        String campo = codigo == VOZ_MAPA ? "mapQuery" : "search";
        vozPendente = "window.applyLeonidaVoiceSearch(" + JSONObject.quote(campo) + ", " + JSONObject.quote(texto) + ")";
        entregarVoz();
    }

    private void entregarVoz() {
        if (guiaPronto && vozPendente != null) {
            guia.evaluateJavascript(vozPendente, null);
            vozPendente = null;
        }
    }

    /* ---------- Leitor das telas do jogo ---------- */

    private void abrirFotos() {
        if (leituraAberta) return;
        Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("image/*");
        i.addCategory(Intent.CATEGORY_OPENABLE);
        i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
        leituraAberta = true;
        try {
            startActivityForResult(i, LER_TELAS);
        } catch (ActivityNotFoundException e) {
            leituraAberta = false;
            Toast.makeText(this, "Seletor de fotos indisponível.", Toast.LENGTH_SHORT).show();
        }
    }

    private void receberFotos(int resultado, Intent dados) {
        ArrayList<Uri> fotos = new ArrayList<>();
        if (resultado == RESULT_OK && dados != null) {
            if (dados.getClipData() != null) {
                for (int k = 0; k < dados.getClipData().getItemCount() && fotos.size() < 40; k++) {
                    Uri u = dados.getClipData().getItemAt(k).getUri();
                    if (u != null) fotos.add(u);
                }
            } else if (dados.getData() != null) {
                fotos.add(dados.getData());
            }
        }
        if (fotos.isEmpty()) {
            leituraAberta = false;
            guia.evaluateJavascript("window.leonidaTelasLidas && window.leonidaTelasLidas(null)", null);
            return;
        }
        guia.evaluateJavascript("window.leonidaLendoTelas && window.leonidaLendoTelas(" + fotos.size() + ")", null);
        new LeitorDeTelas(this, fotos, json -> {
            leituraAberta = false;
            guia.evaluateJavascript("window.leonidaTelasLidas && window.leonidaTelasLidas(" + JSONObject.quote(json) + ")", null);
        }).ler();
    }

    /* ---------- Resultado das telas do Android ---------- */

    @Override
    protected void onActivityResult(int codigo, int resultado, Intent dados) {
        super.onActivityResult(codigo, resultado, dados);
        if (codigo == VOZ_MAPA || codigo == VOZ_CHECKLIST) {
            receberVoz(codigo, resultado, dados);
            return;
        }
        if (codigo == LER_TELAS) {
            receberFotos(resultado, dados);
            return;
        }
        if (codigo == IMPORTAR && importCallback != null) {
            Uri[] escolhidos = WebChromeClient.FileChooserParams.parseResult(resultado, dados);
            // a câmera não devolve nada no Intent: a foto foi gravada no arquivo que demos a ela
            if ((escolhidos == null || escolhidos.length == 0) && resultado == RESULT_OK && fotoDaCamera != null
                    && fotoDaCameraArquivo != null && fotoDaCameraArquivo.length() > 0) {
                escolhidos = new Uri[]{fotoDaCamera};
            }
            importCallback.onReceiveValue(escolhidos);
            importCallback = null;
            fotoDaCamera = null;
            return;
        }
        if (codigo == EXPORTAR) {
            String conteudo = exportPendente;
            exportPendente = null;
            if (resultado != RESULT_OK || dados == null || dados.getData() == null || conteudo == null) return;
            try (OutputStream out = getContentResolver().openOutputStream(dados.getData(), "wt")) {
                if (out == null) throw new java.io.IOException("Destino indisponível");
                out.write(conteudo.getBytes(StandardCharsets.UTF_8));
                Toast.makeText(this, "Arquivo salvo.", Toast.LENGTH_SHORT).show();
            } catch (Exception e) {
                Toast.makeText(this, "Falha ao salvar o arquivo.", Toast.LENGTH_SHORT).show();
            }
        }
    }

    /* ---------- O que a página pode pedir ao Android (window.LeonidaAndroid) ---------- */

    private final class AcoesDoGuia {

        /** Salva o backup do progresso (JSON) ou a planilha (CSV) onde a pessoa escolher. */
        @JavascriptInterface
        public void saveFile(final String nome, final String conteudo, final String tipo) {
            if (nome == null || conteudo == null || !nome.matches("[a-zA-Z0-9_.-]{1,100}")) return;
            if (!"application/json".equals(tipo) && !"text/csv".equals(tipo)) return;
            runOnUiThread(() -> {
                if (exportPendente != null) return;
                exportPendente = conteudo;
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT).setType(tipo);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.putExtra(Intent.EXTRA_TITLE, nome);
                try {
                    startActivityForResult(i, EXPORTAR);
                } catch (ActivityNotFoundException e) {
                    exportPendente = null;
                    Toast.makeText(MainActivity.this, "Seletor de arquivos indisponível.", Toast.LENGTH_SHORT).show();
                }
            });
        }

        @JavascriptInterface
        public void searchByVoice(String campo) {
            if ("mapQuery".equals(campo)) runOnUiThread(() -> iniciarVoz(VOZ_MAPA));
            else if ("search".equals(campo)) runOnUiThread(() -> iniciarVoz(VOZ_CHECKLIST));
        }

        /** Abre a galeria para escolher fotos ou prints das telas do jogo e lê o texto delas. */
        @JavascriptInterface
        public void lerTelas() {
            runOnUiThread(MainActivity.this::abrirFotos);
        }

        /** Abre o "Compartilhar" do Android com a mensagem de sincronização (WhatsApp, e-mail…). */
        @JavascriptInterface
        public void compartilhar(final String texto) {
            if (texto == null || texto.isEmpty()) return;
            runOnUiThread(() -> {
                if (texto.length() > 400_000) {
                    Toast.makeText(MainActivity.this, "O código ficou grande demais para compartilhar. Use Exportar progresso.", Toast.LENGTH_LONG).show();
                    return;
                }
                Intent i = new Intent(Intent.ACTION_SEND).setType("text/plain");
                i.putExtra(Intent.EXTRA_SUBJECT, "Progresso do Guia de Leonida");
                i.putExtra(Intent.EXTRA_TEXT, texto);
                try {
                    startActivity(Intent.createChooser(i, "Enviar progresso"));
                } catch (ActivityNotFoundException e) {
                    Toast.makeText(MainActivity.this, "Nenhum app para compartilhar.", Toast.LENGTH_SHORT).show();
                }
            });
        }

        /** Copia texto para a área de transferência. */
        @JavascriptInterface
        public void copiar(final String texto) {
            if (texto == null) return;
            runOnUiThread(() -> {
                ClipboardManager cb = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
                if (cb == null) return;
                cb.setPrimaryClip(ClipData.newPlainText("Progresso do Guia de Leonida", texto));
                if (Build.VERSION.SDK_INT < 33) Toast.makeText(MainActivity.this, "Copiado.", Toast.LENGTH_SHORT).show();
            });
        }

        /** Lê o que está na área de transferência e entrega para a página. */
        @JavascriptInterface
        public void colar() {
            runOnUiThread(() -> {
                String t = "";
                ClipboardManager cb = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
                if (cb != null && cb.hasPrimaryClip() && cb.getPrimaryClip() != null && cb.getPrimaryClip().getItemCount() > 0) {
                    CharSequence c = cb.getPrimaryClip().getItemAt(0).coerceToText(MainActivity.this);
                    if (c != null) t = c.toString();
                }
                guia.evaluateJavascript("window.leonidaColou && window.leonidaColou(" + JSONObject.quote(t) + ")", null);
            });
        }

        /** Mantido por compatibilidade: o guia agora é todo offline e não abre site nenhum. */
        @JavascriptInterface
        public void openOnlineMap() {
            runOnUiThread(() -> Toast.makeText(MainActivity.this, "O mapa completo já está no app, sem internet.", Toast.LENGTH_SHORT).show());
        }
    }
}
