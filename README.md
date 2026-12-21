# Guia de Leonida — projeto do app (Android)

Este é o projeto completo do app. O GitHub gera o APK sozinho e publica cada versão, e o app
avisa no celular quando sai uma versão nova.

- `app/src/main/assets/` — o guia inteiro (página, mapa, fotos, fichas). É aqui que fica quase tudo.
- `app/src/main/java/.../MainActivity.java` — abre o guia, busca por voz, salvar e abrir backup.
- `app/src/main/java/.../Atualizador.java` — confere se há versão nova e instala.
- `gradle.properties` — número da versão.
- `NOVIDADES.md` — o texto que aparece no aviso de atualização.
- `.github/workflows/publicar.yml` — a automação que gera e publica o APK.

O progresso salvo no celular continua valendo: o app usa o mesmo endereço interno e o mesmo
nome de pacote (`br.com.leonida.guia`) da versão 1.5.0.

---

## 1. Criar o repositório

1. No GitHub, crie um repositório **público** (por exemplo, `guia-de-leonida`).
   Precisa ser público: o app baixa as atualizações dele sem senha.
2. Envie todos os arquivos desta pasta. São mais de 700 arquivos, e o site do GitHub só aceita
   100 por vez, então use o **GitHub Desktop**: *File → Add local repository* (escolha esta pasta,
   aceite criar o repositório) → *Publish repository* (desmarque "Keep this code private").

A pasta `.github` começa com ponto e pode ficar oculta no Windows. Ela precisa ir junto.

## 2. A chave de assinatura (importante)

O Android só aceita a atualização por cima se o APK novo for assinado com **a mesma chave** do
app instalado. O app 1.5.0 foi assinado com uma chave de debug com esta impressão digital (SHA-256):

```
3B:AD:4B:1B:47:F3:D5:0F:88:2B:38:13:01:5F:AA:34:C3:3F:69:9A:F2:B5:33:91:17:94:88:74:A1:8C:1C:89
```

Ela fica no PC onde você gerou o app, em `C:\Users\SEU_NOME\.android\debug.keystore`.
Para conferir se é ela, no PowerShell (precisa do Java/Android Studio instalado):

```powershell
keytool -list -v -keystore "$env:USERPROFILE\.android\debug.keystore" -storepass android | Select-String SHA256
```

**Se bater:** use esse arquivo no passo 3. As senhas são as padrão (`android`), então você
só precisa criar o segredo `LEONIDA_KEYSTORE_B64`.

**Se não achar ou não bater:** crie uma chave nova (guarde o arquivo e a senha para sempre):

```powershell
keytool -genkeypair -v -keystore leonida.keystore -alias leonida -keyalg RSA -keysize 2048 -validity 10000
```

Nesse caso a primeira instalação precisa de uma troca manual, uma única vez:
no app atual, toque em **⋯ → Exportar progresso**; desinstale o app; instale o APK novo
(passo 4); toque em **⋯ → Importar progresso** e escolha o arquivo salvo. Daí em diante as
atualizações vêm sozinhas.

## 3. Guardar a chave no GitHub

No repositório: *Settings → Secrets and variables → Actions → New repository secret*.

1. `LEONIDA_KEYSTORE_B64` — o arquivo da chave em texto. Para copiar, no PowerShell:
   ```powershell
   [Convert]::ToBase64String([IO.File]::ReadAllBytes("$env:USERPROFILE\.android\debug.keystore")) | Set-Clipboard
   ```
   (troque o caminho se for a chave nova) e cole no campo do segredo.
2. Só se você criou a chave nova:
   - `LEONIDA_KEYSTORE_SENHA` — a senha da chave
   - `LEONIDA_KEY_ALIAS` — `leonida`
   - `LEONIDA_KEY_SENHA` — a mesma senha

A chave nunca vai para o repositório (o `.gitignore` bloqueia arquivos `.keystore`).

## 4. Publicar uma versão

1. Em `gradle.properties`, aumente `versaoCodigo` (ex.: 7 → 8) e `versaoNome` (ex.: 1.6.0 → 1.6.1).
2. Escreva as novidades em `NOVIDADES.md` (cada linha começando com `- ` vira um item do aviso).
3. Faça o commit e envie (*Push*).
4. Crie a versão: no site do repositório, *Releases → Draft a new release → Choose a tag*,
   digite `v1.6.1` (o mesmo `versaoNome`, com "v" na frente) → *Create new tag* → *Publish release*.

O GitHub gera o APK em uns 5 minutos (acompanhe na aba *Actions*) e anexa à versão o
`Guia_de_Leonida.apk` e o `version.json`. A partir daí, quem tem o app recebe o aviso.

**Só testar, sem publicar:** *Actions → Gerar e publicar o APK → Run workflow*. O APK fica
para baixar no fim da execução, em *Artifacts*.

A primeira versão (1.6.0) instale à mão, baixando o APK da página da versão. A 1.5.0 ainda
não tem o atualizador.

## 5. Compilar no PC (opcional)

Abra a pasta no Android Studio e use *Build → Build APK(s)*. Sem a chave do passo 3, ele assina
com a chave de debug do seu PC.

## Como a atualização funciona

Com internet, o app confere no máximo a cada 6 horas o arquivo
`releases/latest/download/version.json` do repositório. Se o `versionCode` de lá for maior que
o instalado, mostra o aviso. "Atualizar agora" baixa o APK e abre o instalador do Android (na
primeira vez, o Android pede para permitir instalar a partir do app). Sem internet, nada
aparece. Na tela *Sobre o guia* há o botão "Procurar atualização agora".
