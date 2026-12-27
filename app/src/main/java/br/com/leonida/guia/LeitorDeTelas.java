package br.com.leonida.guia;

import android.app.Activity;
import android.content.ContentResolver;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Matrix;
import android.graphics.Rect;
import android.net.Uri;

import androidx.exifinterface.media.ExifInterface;

import com.google.android.gms.tasks.Tasks;
import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.text.Text;
import com.google.mlkit.vision.text.TextRecognition;
import com.google.mlkit.vision.text.TextRecognizer;
import com.google.mlkit.vision.text.latin.TextRecognizerOptions;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.IOException;
import java.io.InputStream;
import java.util.List;

/**
 * Lê o texto das fotos ou prints das telas do jogo, tudo no próprio celular (ML Kit, sem internet).
 * Devolve, para cada imagem, as linhas lidas com a posição e uma medida de "branco" nos cantos do
 * ícone à esquerda de cada linha (o ✓ pequeno que o jogo põe no ícone do que foi concluído).
 * Quem decide o que marcar é a página (leitor.js), depois de a pessoa confirmar.
 */
final class LeitorDeTelas {

    interface Fim {
        void pronto(String json);
    }

    private static final int LADO_MAXIMO = 2600;

    private final Activity atividade;
    private final List<Uri> fotos;
    private final Fim fim;

    LeitorDeTelas(Activity atividade, List<Uri> fotos, Fim fim) {
        this.atividade = atividade;
        this.fotos = fotos;
        this.fim = fim;
    }

    void ler() {
        new Thread(() -> {
            JSONArray saida = new JSONArray();
            TextRecognizer leitor = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS);
            for (int i = 0; i < fotos.size(); i++) {
                Bitmap imagem = null;
                try {
                    imagem = carregar(fotos.get(i));
                    Text texto = Tasks.await(leitor.process(InputImage.fromBitmap(imagem, 0)));
                    saida.put(converter(texto, imagem, i));
                } catch (Exception e) {
                    try {
                        saida.put(new JSONObject().put("img", i).put("erro", true));
                    } catch (Exception ignorado) {
                        // nada a fazer
                    }
                } finally {
                    if (imagem != null) imagem.recycle();
                }
            }
            leitor.close();
            final String json = saida.toString();
            atividade.runOnUiThread(() -> fim.pronto(json));
        }, "leitor-de-telas").start();
    }

    private Bitmap carregar(Uri uri) throws IOException {
        ContentResolver cr = atividade.getContentResolver();
        BitmapFactory.Options medidas = new BitmapFactory.Options();
        medidas.inJustDecodeBounds = true;
        try (InputStream in = cr.openInputStream(uri)) {
            BitmapFactory.decodeStream(in, null, medidas);
        }
        int lado = Math.max(medidas.outWidth, medidas.outHeight);
        int amostra = 1;
        while (lado / amostra > LADO_MAXIMO) amostra *= 2;

        BitmapFactory.Options opcoes = new BitmapFactory.Options();
        opcoes.inSampleSize = amostra;
        Bitmap imagem;
        try (InputStream in = cr.openInputStream(uri)) {
            imagem = BitmapFactory.decodeStream(in, null, opcoes);
        }
        if (imagem == null) throw new IOException("Imagem ilegível");

        int giro = 0;
        try (InputStream in = cr.openInputStream(uri)) {
            if (in != null) {
                int o = new ExifInterface(in).getAttributeInt(ExifInterface.TAG_ORIENTATION, ExifInterface.ORIENTATION_NORMAL);
                if (o == ExifInterface.ORIENTATION_ROTATE_90) giro = 90;
                else if (o == ExifInterface.ORIENTATION_ROTATE_180) giro = 180;
                else if (o == ExifInterface.ORIENTATION_ROTATE_270) giro = 270;
            }
        } catch (Exception ignorado) {
            // sem EXIF: fica como está
        }
        if (giro != 0) {
            Matrix m = new Matrix();
            m.postRotate(giro);
            Bitmap girada = Bitmap.createBitmap(imagem, 0, 0, imagem.getWidth(), imagem.getHeight(), m, true);
            if (girada != imagem) imagem.recycle();
            imagem = girada;
        }
        return imagem;
    }

    private static JSONObject converter(Text texto, Bitmap imagem, int indice) throws Exception {
        JSONArray linhas = new JSONArray();
        for (Text.TextBlock bloco : texto.getTextBlocks()) {
            for (Text.Line linha : bloco.getLines()) {
                Rect r = linha.getBoundingBox();
                if (r == null) continue;
                int h = Math.max(1, r.height());
                int esq = r.left - (int) (2.3 * h);
                int dir = r.left - (int) (0.15 * h);
                int topo = r.top - (int) (0.35 * h);
                int base = r.bottom + (int) (0.2 * h);
                int meioX = (esq + dir) / 2;
                int meioY = (topo + base) / 2;
                linhas.put(new JSONObject()
                        .put("t", linha.getText())
                        .put("x", r.left).put("y", r.top).put("w", r.width()).put("h", h)
                        .put("tr", branco(imagem, meioX, topo, dir, meioY))
                        .put("bl", branco(imagem, esq, meioY, meioX, base)));
            }
        }
        return new JSONObject().put("img", indice).put("w", imagem.getWidth()).put("h", imagem.getHeight()).put("lines", linhas);
    }

    /** Fração de pixels quase brancos num retângulo (0 a 1). */
    private static double branco(Bitmap b, int x0, int y0, int x1, int y1) {
        x0 = Math.max(0, x0);
        y0 = Math.max(0, y0);
        x1 = Math.min(b.getWidth(), x1);
        y1 = Math.min(b.getHeight(), y1);
        if (x1 - x0 < 2 || y1 - y0 < 2) return 0;
        int passoX = Math.max(1, (x1 - x0) / 24);
        int passoY = Math.max(1, (y1 - y0) / 24);
        int brancos = 0, total = 0;
        for (int y = y0; y < y1; y += passoY) {
            for (int x = x0; x < x1; x += passoX) {
                int c = b.getPixel(x, y);
                int vr = (c >> 16) & 255, vg = (c >> 8) & 255, vb = c & 255;
                int mx = Math.max(vr, Math.max(vg, vb)), mn = Math.min(vr, Math.min(vg, vb));
                if (mx > 185 && mx - mn < 45) brancos++;
                total++;
            }
        }
        return total == 0 ? 0 : Math.round(1000.0 * brancos / total) / 1000.0;
    }
}
