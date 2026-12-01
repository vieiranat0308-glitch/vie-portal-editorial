# Vie Company · Portal Assessoria de Marketing

Portal da **consultoria editorial** da Vie Company. A equipe Vie acompanha todos os clientes num só lugar, e cada cliente tem um **acesso exclusivo** para ver o que foi entregue a ele.

## Serviços, etiquetas e abas

O portal reúne **todos os clientes da Vie**. Cada cliente recebe as etiquetas dos serviços que a Vie presta para ele, e **cada serviço define as abas que o cliente vê**. Visão geral e Documentos aparecem sempre; quem tem mais de um serviço vê a soma das abas. Padrão:

| Serviço | Abas |
|---|---|
| Gestão de Instagram | Linha editorial, Cronograma (dividido: da Vie e do cliente), Aprovação, Banco de ideias, Evolução do perfil, Métricas |
| Produção de vídeo | Cronograma, Aprovação, Banco de ideias |
| Gestão de tráfego | Métricas, Evolução do perfil |
| Consultoria editorial | Linha editorial, Cronograma, Aprovação, Banco de ideias, Evolução do perfil, Métricas |

Nome, cor e abas de cada serviço são editados em **Serviços**, no menu da Vie. Cliente sem cronograma nos serviços (por exemplo, só tráfego) tem uma visão geral de resultados: números do mês, gráfico, leitura da Vie e documentos recentes. Na visão geral da Vie, os clientes podem ser filtrados por serviço. Clientes cadastrados antes das etiquetas aparecem como Consultoria editorial.

## O que tem no portal

| Página | Equipe Vie | Cliente |
|---|---|---|
| **Visão geral** | Todos os clientes do mês: cronogramas liberados ou em rascunho, ajustes pedidos, o que está esperando aprovação | Saudação, seguidores e alcance, fluxo do mês, calendário, conteúdos de hoje e próximos, roteiro de stories do dia |
| **Linha editorial** | Edita por seções: objetivo, posicionamento, tom de voz, bio, destaques, pilares, frequência, estratégias, stories, séries, formato e próximos passos | Lê a estratégia em formato de documento (substitui o PDF) e pode imprimir ou salvar em PDF |
| **Cronograma** | Monta o mês automaticamente pela frequência da linha editorial + banco de ideias, edita cada conteúdo e libera para o cliente | Vê o mês em calendário, lista, prévia do feed e stories |
| **Aprovação** | Vê os ajustes pedidos e o que está com o cliente | Aprova ou pede ajuste com comentário; marca como gravado ou postado |
| **Banco de ideias** | Cadastra pautas por pilar e formato; “Usar no cronograma” | Consulta as pautas e **sugere ideias** |
| **Métricas** | Registra os números do mês e escreve a leitura da Vie | Vê a evolução mês a mês |
| **Documentos** | Envia PDFs/imagens (até 4 MB) ou links (Drive, Canva, Netlify) | Abre e baixa |
| **Acessos** | Gera links de convite (copiar ou enviar pelo WhatsApp) e remove acessos | — |

**Isolamento entre clientes:** toda checagem de permissão acontece no servidor (`lib/base.js → exigirAcessoCliente`). Um cliente só consegue ler os dados do próprio cliente, não vê meses em rascunho nem as notas internas da Vie. Os arquivos nunca ficam com link público: o download passa pela API, que confere quem está pedindo.

### Cronograma da Vie e cronograma do cliente

Na Gestão de Instagram, o Cronograma tem duas partes, uma ao lado da outra no topo da página:

- **Cronograma da Vie**: o que a equipe produz e publica.
- **Cronograma do cliente** (para o cliente, **Seu cronograma**): o que ele grava e posta.

Cada parte tem o próprio HTML (**Subir cronograma pronto** com a parte escolhida), a própria leitura dos posts e as próprias caixinhas. As caixinhas do cronograma da Vie são marcadas só pela equipe; o cliente vê o que já foi publicado. A aprovação do mês e a liberação valem para as duas partes juntas. A visão geral soma tudo e mostra em cada conteúdo quem faz (**Vie publica** ou **Você**). No lugar de “Próximos conteúdos” ficam duas listas lado a lado: **Para você produzir** (o que o cliente ainda precisa gravar, com os atrasados destacados) e **A Vie vai publicar** (o que vai ao ar nos próximos dias).

A divisão é a opção “Cronograma da Vie separado” em **Serviços**. Ela vem marcada na Gestão de Instagram e pode ser ligada em qualquer outro serviço.

### Conteúdo que a Vie produz: direto das pastas do Drive

No **Cronograma da Vie**, o botão **Ligar pasta do Drive** recebe o link da pasta do mês com o conteúdo pronto. Não usa planilha, não precisa de chave nem de conta paga.

- O portal entra nas subpastas de cada data (`22.10`, `22/10`, `22-10 Mesoterapia`…) e monta os conteúdos: **vídeo vira reels**, **imagens da mesma pasta viram carrossel** (uma só vira post), e o que tiver **story** no nome ou na pasta (ex.: `Stories/15.10`) vira stories. Subpastas chamadas Reels, Carrossel, Feed ou Stories também definem o formato.
- As imagens seguem a ordem do nome (1, 2, 3… 10). Uma imagem dentro de uma pasta de Reels vira a capa do vídeo.
- Um **Google Doc** ou **.txt** na pasta do dia vira a legenda (vai para o conteúdo citado no nome, ex.: “Legenda carrossel”).
- O nome da pasta, sem a data, vira o título (ex.: `22.10 Mesoterapia` → “Mesoterapia”).
- Com o mês liberado, os conteúdos ficam **Para aprovar**: o cliente vê a arte ou o vídeo e aprova ou pede ajuste em cada um.
- **Atualizar do Drive** (e uma conferência automática a cada 10 minutos, quando alguém abre o mês) traz o que entrou na pasta. O que foi aprovado continua; **arte trocada volta para aprovação**.
- A pasta precisa estar compartilhada como **“Qualquer pessoa com o link”** (Leitor). Pasta com datas do mês seguinte: ligue a mesma pasta também no outro mês.
- Opcional: a variável `GOOGLE_API_KEY` (chave gratuita do Google Cloud com a Drive API ativada) faz a leitura pela API oficial do Google. Sem ela, o portal lê a página pública da pasta.

### Legenda dos posts: comentários das fotos no Drive

Cada conteúdo tem um **box de legenda** entre o conteúdo e os comentários. A legenda vem dos **comentários das fotos no Drive** (os comentários das fotos do post, na ordem das fotos, sem repetir). Sem comentário, vale o Google Doc ou .txt da pasta do dia. A equipe também pode escrever ou corrigir a legenda direto no box (**Salvar legenda**); a legenda salva no portal fica valendo mesmo depois de ler o Drive de novo.

Ler comentários exige a API oficial do Google com uma **conta de serviço** (grátis, configuração única):
1. Em console.cloud.google.com, crie um projeto (ex.: “Portal Vie”).
2. *APIs e serviços → Biblioteca* → **Google Drive API** → **Ativar**.
3. *IAM e administrador → Contas de serviço* → **Criar conta de serviço** (ex.: portal-drive) → Concluir (não precisa de papel).
4. Abra a conta criada → *Chaves* → **Adicionar chave → Criar nova chave → JSON**. Um arquivo é baixado.
5. Na Vercel, *Settings → Environment Variables*: `GOOGLE_SERVICE_ACCOUNT` com **todo o conteúdo** desse arquivo JSON. Faça um Redeploy.
6. No Drive, compartilhe a pasta que guarda as pastas dos clientes (ex.: “Conteúdos p/ aprovação”) com o e-mail da conta de serviço (termina em `iam.gserviceaccount.com`) como **Comentador**. Mantenha também “Qualquer pessoa com o link” como Leitor, para as artes aparecerem para o cliente.

No cronograma da Vie, o cartão “Conteúdo pronto no Drive” mostra se as legendas foram puxadas ou o que falta.

### Banco de ideias em HTML

No **Banco de ideias**, a equipe pode **Subir banco de ideias (HTML)**: o arquivo aparece dentro do portal (isolado, como o cronograma interativo), o cliente recebe um aviso no celular, e as caixinhas do HTML (`<label class="done"><input type="checkbox" data-key="…">`, como “Usada”) ficam salvas no portal, iguais em qualquer aparelho. As ideias cadastradas no portal continuam na aba **Ideias no portal** (e seguem alimentando o “Montar pela linha editorial”). **Substituir HTML** troca a versão mantendo as marcações; a lixeira remove o HTML.

### Linha editorial em PDF

A estratégia que já está pronta em PDF (feita no Canva, por exemplo) pode ser enviada direto: abra o cliente → **Linha editorial** → **Subir PDF pronto**. O cliente vê todas as páginas dentro do portal (também no celular), com **Abrir em tela cheia** e **Baixar**. Para trocar, use **Substituir PDF**.

- Limite de 4 MB por arquivo. No Canva, exporte como “PDF padrão” se o “para impressão” ficar maior.
- Se o cliente também tiver a versão preenchida no portal, aparecem duas abas: “Estratégia em PDF” (primeiro) e “Versão web”. A versão web continua sendo a fonte dos pilares e da frequência usados no cronograma.
- O leitor de PDF (PDF.js, licença Apache 2.0) fica dentro do projeto em `public/vendor/pdfjs/`, sem depender de serviço externo.

### Cronograma pronto (HTML interativo)

Se o cronograma do mês é feito fora do portal (como os sites que vocês publicavam no Netlify), dá para **subir o arquivo .html pronto**:

1. Abra o cliente → **Cronograma** → escolha o mês → **Subir cronograma pronto (HTML)**.
2. Confira como ficou (ele aparece dentro do portal, com todos os cliques e interações do arquivo) e clique em **Liberar para o cliente**.
3. O cliente vê o cronograma na área exclusiva dele e pode **aprovar o cronograma** ou **pedir ajuste** com um comentário. O pedido aparece para a Vie na visão geral e na página Aprovação.
4. Precisa corrigir? **Substituir HTML**: o cliente passa a ver a nova versão, que volta a esperar aprovação.

Assim que o HTML sobe, o portal **lê os posts de dentro do arquivo**, sem IA e sem custo nenhum. Ele entende o modelo de cronograma da Vie: cada post do feed (`<article class="post" data-k="f-DDMM">`) e cada dia de stories (`<article class="day" data-k="s-DDMM">`), com data, dia e horário, pilar, formato, título, gancho, roteiro e referências. Com isso, alimenta a visão geral, o calendário, os próximos conteúdos e o fluxo do mês. Ao substituir o HTML, o que já estava aprovado ou postado continua marcado. Quando a leitura do portal aprende um modelo novo, os HTMLs que já tinham sido enviados são lidos de novo sozinhos na próxima vez que alguém abre o mês (o que foi criado à mão no portal continua). Também há o botão **Ler os posts de novo**.

O portal entende dois modelos de arquivo da Vie:

- **Cronograma** (como o da Dra. Izabella): posts do feed (`<article class="post" data-k="f-DDMM">`) e dias de stories (`<article class="day" data-k="s-DDMM">`). As caixinhas **Feito** e **Publicado** marcam o conteúdo como **Postado**.
- **Roteiros de gravação** (como o da Due Medicina): cada reel ou story é um `<section class="painel" id="a-DDMM">`, com quem grava, pilar, tema, gancho, cenas, direção e legenda. O botão **Marcar como gravado** marca o conteúdo como **Gravado**.

Se o arquivo passa da virada do mês (por exemplo, de 22/10 a 24/11), cada mês fica com os conteúdos dele, e o portal avisa: suba o mesmo arquivo também no outro mês.

**Caixinhas ligadas ao portal:** as caixinhas **Feito** (stories), **Publicado** (feed) e **Usada** (banco de ideias) do HTML ficam salvas no portal, e não só no navegador de quem marcou. Marcar **Feito** ou **Publicado** deixa o post como **Postado** na visão geral, e desmarcar volta para Aprovado. Quem abre o cronograma, em qualquer aparelho, vê as mesmas marcações.

- Num mês em HTML, a aprovação é do **cronograma inteiro**: a faixa com **Aprovar cronograma** e **Pedir ajuste** aparece para o cliente na visão geral e na aba Cronograma. Aprovar o mês marca todos os posts como aprovados. A Vie pode **Marcar como aprovado** quando o cliente aprovar por outro canal.
- Se um HTML vier em outro formato e nenhum post for encontrado, o portal avisa. O cronograma continua aparecendo normalmente, só não alimenta a visão geral.

Regras do arquivo: um único `.html` de até 4 MB (imagens dentro do arquivo ou em links externos). O HTML roda isolado do portal: ele não consegue acessar a sessão nem os dados de ninguém, e só abre para quem tem acesso àquele cliente. Assim, não fica mais um link público como no Netlify.

### Fluxo de um mês montado no portal

1. Na **linha editorial**, preencha os pilares e a **frequência do feed** (dia, horário, formato, pilar).
2. No **cronograma** do mês, clique em **Montar mês pela linha editorial**: o portal cria os conteúdos nos dias certos e puxa as ideias ainda não usadas do banco, do mesmo pilar e formato.
3. Revise, ajuste títulos, ganchos, roteiros e legendas, escreva o **foco do mês** e clique em **Liberar para o cliente**. Com a opção marcada, os conteúdos vão para “Para aprovar”.
4. O cliente aprova ou pede ajuste. Os pedidos aparecem na visão geral da Vie e na página **Aprovação**.
5. No acompanhamento mensal, registre as **métricas** e suba os **documentos**.

## App no celular (iPhone e Android)

O portal é um app instalável (PWA), sem loja e sem custo: fica com o ícone da Vie na tela do celular, abre em tela cheia, já logado, e se atualiza sozinho a cada deploy.

- **iPhone:** abrir o portal no Safari → Compartilhar → **Adicionar à Tela de Início**.
- **Android:** no Chrome, **Instalar app** (ou menu ⋮ → Instalar app).
- A página **`/#/instalar`** explica o passo a passo para o aparelho de quem abre, e não precisa de login. O link vai junto na mensagem de convite do cliente.
- No menu lateral aparece **Instalar app no celular** enquanto o app não está instalado naquele aparelho. No primeiro acesso pelo celular, depois de criar a senha, o portal já sugere instalar.
- Sem internet, o app mostra um aviso no lugar da tela de login e reabre sozinho quando a conexão volta.
- Arquivos: `public/manifest.webmanifest`, `public/sw.js` (guarda só o necessário para o aviso offline; a API nunca é guardada), `public/offline.html`, `public/js/instalar.js` e os ícones `public/img/app-*.png` e `apple-touch-icon.png`.

## Moodboard, calendário sazonal e produções

- **Moodboard** (Gestão de Instagram e Produção de vídeo): o roteiro de gravação de vídeo e foto das próximas produções. A equipe envia em **PDF** (abre dentro do portal, página por página, também no celular), **Word** (o cliente baixa) ou **link** (Drive, Canva). O cliente aprova ou pede alteração; “Nova versão” troca o arquivo e volta para aprovação. O cliente recebe aviso no celular quando chega moodboard.
- **Calendário sazonal** (Gestão de Instagram): as datas importantes dos próximos meses com a ação de marketing de cada uma. **Sugestões de datas** traz as datas comerciais e da saúde dos próximos 12 meses (inclusive Páscoa, Carnaval, Dia das Mães, Dia dos Pais e Black Friday, calculados para cada ano). Escreva as ações e use **Avisar o cliente**. Mudar a data ou a ação de uma data já aprovada volta para aprovação.
- **Próxima produção** (visão geral, em cima do calendário): a equipe agenda em **Agendar/Agenda** (data, horário, local, observações). Na véspera, às 8h, o cliente recebe no app **“Amanhã é o dia da sua produção de conteúdo!”** (com horário, local e observações), e a equipe também recebe o aviso.
- **Aprovar tudo**: na página Aprovação, o cliente aprova de uma vez os conteúdos, cronogramas em HTML, moodboards e datas sazonais que estão esperando.

## Equipe Vie: quem vê quais clientes

Em **Equipe Vie** → **Convidar**, escolha **Todos os clientes** (inclusive os que forem cadastrados depois) ou marque só os clientes daquela pessoa. O botão **Clientes** ao lado de cada pessoa muda isso depois.

- Quem tem uma lista de clientes só vê e edita esses clientes (a checagem é no servidor) e só recebe as notificações deles.
- Todos da equipe podem cadastrar clientes novos; quem tem lista passa a ver o cliente que criou.
- Serviços, Equipe Vie e excluir clientes ficam com quem vê todos os clientes.

## Notificações no celular

Notificações push pelo padrão aberto dos navegadores (Web Push): grátis, sem serviço pago e sem configurar nada (o portal cria as próprias chaves e guarda no banco; dá para fixar com `VAPID_PUBLIC_KEY` e `VAPID_PRIVATE_KEY`).

- Cada pessoa ativa no próprio aparelho: botão **Ativar notificações** no menu ou em **Minha conta** (lá também tem “Enviar teste”). No iPhone, as notificações chegam pelo app instalado na tela de início (iOS 16.4 ou mais novo).
- **Todo dia de manhã** (agendamento da Vercel em `vercel.json`, 8h de Brasília) o cliente recebe: **Grave seu story de hoje**, **Grave o reels de hoje** (com o tema) e **Tem cronograma para você aprovar!** (quando há algo esperando).
- **Na hora:** o cliente é avisado quando o mês é liberado, quando entra conteúdo novo para aprovar e quando a Vie responde um comentário; a equipe é avisada quando o cliente aprova, pede alteração ou comenta.
- Opcional: a variável `CRON_SECRET` protege a rotina diária com uma senha (a Vercel já envia sozinha).

## Identidade visual

- Logos em `public/img/` (`logo-creme.png` para fundos escuros, `logo-terracota.png` para fundos claros) e ícone da aba em `icone.png`.
- Cores da marca: terracota `#8a391b` e creme `#f1e6b2`, com chocolate e areia de apoio (variáveis no topo de `public/css/estilo.css`).
- Fontes: **Black Mango** nos títulos e **BW Modelica** nos textos. Elas são pagas e não estão no Google Fonts, então, enquanto os arquivos não forem colocados em `public/fonts/`, o portal usa Bodoni Moda e Outfit, que são parecidas. Quem tem as fontes instaladas no computador já as vê.

## Stack

O mesmo modelo dos outros projetos: Vercel com HTML/JS puro (sem build), funções serverless em `api/`, Redis (Upstash) para os dados e Vercel Blob para os arquivos.

- `public/`: telas (`js/app.js` cuida das rotas; cada página fica em `js/paginas/`).
- `api/`: `auth` (login, convites, senha), `clientes`, `editorial`, `cronograma`, `ideias`, `metricas`, `documentos`, `usuarios`.
- `lib/base.js`: Redis, sessões, senhas (scrypt) e permissões. `lib/exemplo.js` traz a linha editorial da Dra. Izabella como exemplo.

## Configuração na Vercel (uma vez)

1. **Importar**: Vercel → *Add New → Project* → este repositório. Não precisa mudar nada no build.
2. **Banco de dados**: no projeto, *Storage → Create → Upstash Redis* (o plano gratuito serve) e conecte ao projeto.
3. **Arquivos**: *Storage → Create → Blob* e conecte ao projeto. A Vercel cria sozinha a variável `BLOB_STORE_ID` (ou `BLOB_READ_WRITE_TOKEN`, nas conexões antigas); o portal aceita as duas e guarda os arquivos como privados sempre que o armazenamento permite.
4. **Variáveis de ambiente** (*Settings → Environment Variables*):
   - `ADMIN_EMAIL`: o seu e-mail de login (conta principal da Vie).
   - `ADMIN_PASSWORD`: a sua senha (use uma senha forte).
   - `ADMIN_NOME`: como o portal te chama (ex.: Natalia).
5. Faça um novo deploy (*Deployments → Redeploy*) para as variáveis valerem.
6. Entre com o e-mail e a senha acima, clique em **Novo cliente** e, se quiser ver tudo funcionando, use **Criar com o exemplo da Dra. Izabella**.
7. Para dar acesso a um cliente: abra o cliente → **Acessos do cliente** → **Convidar**. Envie o link pelo WhatsApp; ele vale 7 dias e o cliente cria a própria senha.
8. Para a equipe da Vie: **Equipe Vie** → **Convidar**.

Domínio próprio (ex.: `portal.viecompany.com.br`): *Settings → Domains* na Vercel.

## Testar no computador

```bash
npm install
npm run dev
```

Abre em `http://localhost:3000` com o login `admin@vie.local` / `vie12345`. Nesse modo os dados ficam só na memória e somem ao reiniciar.

## Copiar o portal para outra empresa (skill)

O portal vira uma skill do Claude que monta o mesmo portal para outra empresa, com nome, cores, fontes, logos e textos do nicho dela:

```bash
python3 scripts/gerar-skill.py   # gera dist/portal-assessoria.zip
```

- O código vira um modelo com marcadores (`{{EMPRESA}}`, `{{COR_PRINCIPAL}}`…); o `scripts/personalizar.py` da skill preenche com o `marca.json` da empresa nova e gera logos e ícones do app.
- As instruções da skill ficam em `scripts/skill/` (SKILL.md, referências, script e exemplo de marca.json). Edite lá e gere de novo.
- Rode o gerador sempre que o portal mudar, para a skill levar a versão nova. Ele avisa se sobrou algo da Vie no modelo.

## Próximos passos possíveis

- Puxar as métricas direto do Instagram (Meta Graph API).
- Aviso por e-mail ou WhatsApp quando há conteúdo para aprovar ou ajuste pedido.
- Redefinição de senha por e-mail (hoje a Vie gera um novo convite).
