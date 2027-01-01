# Servidor das fotos e dos pontos da comunidade

O app manda para este servidor as fotos e os pontos novos que os jogadores criam no mapa. Elas ficam esperando até você aprovar na página
de aprovação. Só as aprovadas entram na lista que os apps baixam uma vez por semana.

O servidor roda de graça num **Cloudflare Worker** e guarda as fotos no **Workers KV**. O KV não pede
cartão de crédito. O plano grátis guarda 1 GB, umas 5 mil fotos do tamanho que o app manda (cerca de
200 KB cada). Se um dia isso encher, dá para passar as fotos para o R2, que guarda 10 GB de graça, mas
pede um cartão cadastrado para ser ativado.

## Passo a passo pelo painel (uma vez só)

1. **Crie o espaço das fotos.** Entre em <https://dash.cloudflare.com>. No menu da esquerda, abra
   **Armazenamento e bancos de dados › KV** (em inglês: *Storage & Databases › KV*) e clique em
   **Criar** (*Create*). Dê o nome `leonida-fotos` e confirme.

2. **Crie o Worker.** Abra **Compute (Workers) › Workers e Pages**, clique em **Criar** › **Worker**,
   dê o nome `leonida-fotos` (tem que ser esse nome) e clique em **Implantar** (*Deploy*).

3. **Cole o código.** No Worker recém-criado, clique em **Editar código** (*Edit code*). Apague tudo
   o que estiver no editor e cole o conteúdo inteiro do arquivo `worker.js` desta pasta. Clique em
   **Implantar** (*Deploy*).

4. **Ligue o espaço das fotos ao Worker.** No Worker, abra **Configurações › Vinculações**
   (*Settings › Bindings*), clique em **Adicionar** › **Namespace do KV**. No nome da variável,
   escreva exatamente `FOTOS`. Escolha o namespace `leonida-fotos` e salve.

5. **Crie a sua senha de aprovação.** Ainda em **Configurações**, vá em **Variáveis e segredos**
   (*Variables and Secrets*) › **Adicionar**. Tipo: **Segredo** (*Secret*). Nome: `CHAVE_ADMIN`.
   Valor: uma frase longa que só você sabe, por exemplo quatro ou cinco palavras. Salve e implante.

6. **Pegue o endereço.** No topo da página do Worker aparece o endereço, no formato
   `https://leonida-fotos.SEU-SUBDOMINIO.workers.dev`. Abra esse endereço no navegador: deve
   aparecer `{"ok":true,...}`.

7. **Ponha o endereço no app.** No arquivo `app/src/main/assets/fotos-config.js`, troque
   `SEU-SUBDOMINIO` pelo seu subdomínio e publique uma versão nova. Ou me mande o endereço que eu
   troco. Enquanto o endereço não for trocado, o app guarda as fotos só no aparelho de quem tirou.

## Como aprovar

Abra `https://leonida-fotos.SEU-SUBDOMINIO.workers.dev/admin`, digite a senha e clique em **Entrar**.

- **Fotos para aprovar:** as fotos que chegaram. Toque na foto para ver grande. Dá para corrigir o apelido
  antes de clicar em **Aprovar**. Use **Recusar** para tirar a foto da fila.
- **Fotos aprovadas:** o que já está publicado. Use **Tirar do ar** se aprovou algo por engano.
- **Pontos para aprovar:** os pontos novos que os jogadores criaram no mapa e quiseram mandar para
  todos. Cada um mostra o nome, o tipo (que escolhe o ícone, como `mailbox` para caixa de correio),
  o bairro, a anotação e um link **ver no mapa**, que abre o mapa do guia no site exatamente naquele
  lugar. Dá para corrigir o nome, o tipo, a anotação e o apelido antes de aprovar.
- **Pontos aprovados:** os pontos publicados, com **Tirar do ar**.

A lista pública (fotos e pontos) muda na hora em que você aprova. Cada app baixa a lista de novo uma vez por semana,
então uma foto aprovada aparece para todos em até 7 dias.

## Proteções que já vêm no servidor

- Só aceita imagem de verdade (webp, jpeg ou png), até 2 MB. O servidor confere o começo do arquivo,
  não só o nome.
- Cada aparelho pode mandar até 15 fotos por dia, e cada endereço de internet até 30.
- A fila de aprovação para de aceitar fotos novas quando chega a 500 esperando.
- Cada ponto mostra no máximo 6 fotos aprovadas. Quando entra uma nova, a mais antiga sai.
- A senha nunca fica na página: você digita e ela fica guardada só naquela aba do navegador.
- O app tira a localização e os dados do celular antes de enviar.
