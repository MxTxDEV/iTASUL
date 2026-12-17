# Grupo Itasul — Site institucional

Site vitrine do **Grupo Itasul**: locação de equipamentos para construção civil, caçambas de entulho e caminhão Munck.

Feito em HTML, CSS e JavaScript puros: não precisa instalar nada. Basta abrir o `index.html` ou publicar a pasta em qualquer hospedagem (Hostinger, Vercel, Netlify, GitHub Pages…).

## Estrutura: três áreas, cada uma com menu e cor próprios

O site é o **Grupo Itasul**, que reúne duas empresas. Uma barra no topo de todas as páginas
(Grupo · Itasul Locações · MAP Reciclagem) leva de uma área à outra, e o menu muda conforme a área.

```
GRUPO ITASUL (página principal)
  index.html            → apresenta o grupo e as duas empresas (clique em cada uma)
  contatos.html         → Guia da Cidade (contatos de Itatiaiuçu)

ITASUL LOCAÇÕES (vermelho)
  locacoes.html         → visão geral da empresa
  ferramentas.html      → catálogo de ferramentas (com filtro por tipo)
  cacambas.html         → caçambas de entulho (fotos no chão e cheias)
  munck.html            → caminhão Munck (fotos do serviço atendendo)

MAP RECICLAGEM (verde)
  map.html              → visão geral da empresa
  mudas.html            → mudas frutíferas: fichas das espécies

assets/css/style.css    → visual (cores no topo do arquivo, em :root)
assets/js/main.js       → menu, animações, galeria e formulário → WhatsApp
assets/img/             → imagens
tools/atualizar-paginas.py → mantém cabeçalho, rodapé e menus iguais em todas as páginas
```

### Mudar o menu, o rodapé ou criar uma página nova

O cabeçalho e o rodapé se repetem em todas as páginas, então são gerados por um script.
Edite os menus em `tools/atualizar-paginas.py` e rode:

```
python3 tools/atualizar-paginas.py
```

Para uma página nova: crie o `.html` com `<header class="header" id="header"></header>` e
`<footer class="footer"></footer>` vazios, inclua-a em `PAGES` no script e rode o comando.

### Tipografia

O site usa uma única família, a **Inter** (a mais usada em sites e produtos digitais modernos),
hospedada em `assets/fonts/` (não depende do Google). Os tamanhos e pesos de cada tipo de texto
ficam em `assets/css/style.css`. Padrão de escrita: títulos e botões com só a primeira letra
maiúscula (ex.: "Locação de ferramentas"); rótulos pequenos em maiúsculas com espaçamento.

### Cores

- **Itasul Locações** usa o vermelho (`--red`).
- **MAP Reciclagem** usa o verde: a classe `theme-map` no `<body>` troca o vermelho por verde
  em toda a página (botões, destaques, rodapé), sem precisar mexer página por página.

## Imagens: onde colocar cada uma

Salve os arquivos em `assets/img/` com **exatamente** estes nomes. Enquanto uma imagem não existir, o site mostra um fundo padrão no lugar dela.

| Arquivo                     | Onde aparece                                  | Tamanho sugerido |
|-----------------------------|-----------------------------------------------|------------------|
| `logo-horizontal-branca.png` | Menu no topo (ícones + nome em branco)       | já incluída      |
| `logo-branca.png`           | Rodapé (logo vertical, nome em branco)        | já incluída      |
| `logo.png`                  | Logo vertical com nome preto (fundos claros)  | já incluída      |
| `logo-icone.png`            | Só os ícones, sem o nome                      | já incluída      |
| `favicon.png`               | Ícone da aba do navegador                     | já incluída      |
| `hero.jpg`                  | Banner principal (tela de abertura)           | 1920×1080        |
| `sobre.jpg`                 | Seção "Quem somos" (vertical)                 | 800×1000         |
| `servico-equipamentos.jpg`  | Card de Locação de Equipamentos               | 800×500          |
| `servico-cacambas.jpg`      | Card de Caçambas de Entulho                   | 800×500          |
| `servico-munck.jpg`         | Card de Caminhão Munck                        | 800×500          |
| `galeria-1.jpg` … `galeria-6.jpg` | Galeria "Nossa frota em ação"           | 1200×800         |

**Página Ferramentas**

| Arquivo | Onde aparece |
|---|---|
| `ferramentas-topo.jpg` | Fundo do topo da página (1920×1080) |
| `ferramenta-betoneira.jpg` | Betoneira |
| `ferramenta-compactador-de-solo.jpg` | Compactador de solo |
| `ferramenta-placa-vibratoria.jpg` | Placa vibratória |
| `ferramenta-andaime.jpg` | Andaime |
| `ferramenta-furadeira.jpg` | Furadeira |
| `ferramenta-martelete.jpg` | Martelete |
| `ferramenta-serra-marmore.jpg` | Serra mármore |

Fotos das ferramentas: formato 4:3 (ex.: 800×600).

**Página Caçambas**

| Arquivo | Onde aparece |
|---|---|
| `cacambas-topo.jpg` | Fundo do topo da página |
| `cacamba-servico.jpg` | Foto ao lado do texto "O serviço" |
| `cacamba-chao-1.jpg` … `cacamba-chao-3.jpg` | Caçamba no chão / no local |
| `cacamba-cheia-1.jpg` … `cacamba-cheia-3.jpg` | Caçamba cheia |

**Página Caminhão Munck**

| Arquivo | Onde aparece |
|---|---|
| `munck-topo.jpg` | Fundo do topo da página |
| `munck-servico.jpg` | Foto ao lado do texto "O serviço" |
| `munck-atendimento-1.jpg` … `munck-atendimento-6.jpg` | "Nosso serviço atendendo" (a 1ª aparece grande) |

## Mudas (MAP Reciclagem)

Os dados de cada espécie ficam em `assets/js/mudas-dados.js`. Os campos marcados como
"Consulte" (idade, tamanho, altura e procedência da muda) aparecem em cinza no site até
serem preenchidos. Fotos (opcionais): `assets/img/muda-laranja-bahia.jpg`,
`muda-mexerica-ponca.jpg`, `muda-acerola.jpg`, `muda-limao-tahiti.jpg` e `mudas-topo.jpg`.
Cada espécie tem link direto, ex.: `mudas.html#acerola`.

## Conteúdo institucional

Os textos de história, missão, visão, valores, endereço e da MAP Reciclagem vêm da apresentação
institucional do Grupo Itasul. Fotos tiradas dos slides: `assets/img/map-*.jpg` (central de
transbordo e planta de RCC), `frota-*.jpg` (galeria da Itasul Locações) e `sobre.jpg`.
Para fotos melhores, basta trocar os arquivos mantendo o mesmo nome.

## Guia da Cidade (contatos de Itatiaiuçu)

Os dados ficam em `data/guia.json` (um bloco por estabelecimento). Cada um aparece em um cartão
(foto da fachada + logo sobreposta) e tem a sua página em `/guia/<slug>` (`estabelecimento.html`),
com descrição, serviços, horário, contatos, mapa e o link "Fonte". Sem foto, o cartão usa um fundo
por categoria e as iniciais no lugar da logo. O mais fácil é editar tudo pelo painel `/admin`.

## Painel de administração (`/admin`)

Mesmo modelo do painel da plataforma de lojas (Center Imports, repositório `center`), personalizado para a Itasul:
entrada dividida (marca + formulário), **tela de módulos**, cabeçalho com "você está em", abas de cada módulo, menu da conta
(editar o site, ver como visitante, minha senha, sair) e **modo claro/escuro**. Entrada: `/admin` ou o link "Admin" no rodapé.

| Módulo | Telas | Equivalente no painel da loja |
|---|---|---|
| Visão geral | Painel: números do site, "Atenção" e atividade recente (quem salvou o quê) | Visão geral |
| Catálogo | **Equipamentos** (página Ferramentas: nome, categoria, foto, descrição, usos, destaque, ordem, categorias/filtros) · **Disponibilidade** (unidades, alugadas, em manutenção; o site mostra "disponível", "última unidade" ou "indisponível") · **Promoções** (% de desconto, equipamentos, início e fim; selo no cartão, faixa no catálogo e mensagem do WhatsApp) | Produtos · Estoque · Promoções e cupons |
| Site | Aparência (cores, logotipos, **barra de aviso**, texto do rodapé) · Banners (imagens, título/subtítulo/botão sobre a imagem, agenda, tempo do carrossel) · Página inicial (seções) · **Páginas** (páginas novas em `/p/endereco`, com link no rodapé) · Textos e imagens · Guia da Cidade | Aparência · Banners · Páginas |
| Configuração | Usuários (papel, ativar/desativar, nova senha, remover) · Contatos e redes · Minha senha | Usuários · Configurações |

Papéis: **dono** (tudo), **editor** (site, catálogo, promoções, páginas, guia), **operador do pátio** (só a disponibilidade; o
servidor recusa qualquer outra mudança). Funções do painel da loja que não existem num site de locação (caixa/PDV, turnos de
caixa, pedidos, clientes, pagamentos e importar catálogo .zip) ficaram de fora.

Dados: `data/catalogo.json` (equipamentos, categorias e promoções, lido por `ferramentas.html`), `data/paginas.json`
(lido por `pagina.html` em `/p/:slug`), `data/site.json` e `data/guia.json`.

**Senhas.** `ADMIN_PASSWORD` (Vercel) é só a senha *inicial*: no primeiro acesso entre com ela (usuário em branco), crie o seu
usuário e a sua senha (mínimo 10 caracteres) e, a partir daí, ela deixa de valer. Os usuários ficam em `private/usuarios.json`
no repositório, com senha em hash (scrypt) e o arquivo todo **cifrado** (AES-256-GCM, chave de `ADMIN_SECRET`); trocar senha
não republica o site (`[skip ci]`). Se perder o acesso do dono: apague `private/usuarios.json` no GitHub e a senha inicial volta a valer.
Não troque `ADMIN_SECRET` depois de criar os usuários (o arquivo deixaria de abrir; use a mesma recuperação).

Salvar grava os arquivos de `data/` e as imagens (`assets/img/uploads/`) no GitHub (commit), e a Vercel publica sozinha
em cerca de 1 minuto. As funções ficam em `api/` (login, logout, me, senha, usuarios, data, save, upload, atividade). Textos, imagens, cores,
banners e seções ficam em `data/site.json` e são aplicados por cima do HTML por `assets/js/main.js`.

**Ativação (uma vez só), na Vercel → projeto → Settings → Environment Variables:**

1. `ADMIN_PASSWORD`: senha inicial (nunca envie no chat).
2. `ADMIN_SECRET`: texto longo e aleatório (assina o login e cifra a lista de usuários).
3. `GITHUB_TOKEN`: token do GitHub só para este repositório, com *Contents: Read and write*.
4. Opcionais: `GITHUB_REPO` (padrão `MxTxDEV/iTASUL`), `GITHUB_BRANCH` (padrão: a branch publicada).
5. Faça um *Redeploy* para as variáveis valerem.

Cuidados: cada salvamento de conteúdo gera um deploy (o plano gratuito da Vercel limita deploys por dia, então salve várias
mudanças de uma vez). Tirar o acesso de alguém: *Usuários → Desativar* ou *Remover* (a sessão dela cai na hora).

## Adicionar uma ferramenta

No painel: *Catálogo → Equipamentos → Novo equipamento*. O HTML de `ferramentas.html` continua com os cartões originais
(para o Google e para quando os dados não carregam), e o catálogo de `data/catalogo.json` os substitui ao abrir a página.

## O que falta personalizar

- **WhatsApp**: em `assets/js/main.js`, troque `WHATSAPP_NUMBER` (ex.: `5511999998888`).
- **Telefone, e-mail, endereço e horário**: seção de contato e rodapé do `index.html`.
- **Nossa história**: anos (`20XX`) e textos da linha do tempo.
- **Números**: anos de mercado, obras atendidas etc. (atributos `data-count`).
- **Redes sociais**: links do Instagram e Facebook no rodapé.

## Portfólio (para enviar aos clientes)

`portfolio.html` (menu **Portfólio**) é a apresentação institucional completa, com as fotos do site: grupo,
Itasul Locações, catálogo, MAP Reciclagem, mudas e contato. Tem botões **Baixar em PDF**, **Compartilhar**
(WhatsApp/menu do celular) e **Copiar link**. Também imprime em A4, uma seção por folha.

- **PDF** (`assets/downloads/Portfolio-Grupo-Itasul.pdf`) e **imagem de pré-visualização**
  (`assets/img/og-portfolio.jpg`) são gerados por `node tools/gerar-portfolio-pdf.mjs`
  (precisa de `npm i playwright`). Rode de novo sempre que mudar textos, fotos ou contatos.
- **Contatos**: telefone, WhatsApp e e-mail ficam no topo de `assets/js/main.js`. Enquanto o WhatsApp (ou o e-mail) estiver sem preencher, o
  número de exemplo, o portfólio esconde telefone e botões de WhatsApp (nunca mostra contato falso).
- Os endereços `og:url`/`og:image` do `<head>` usam o domínio `https://grupoitasul.com.br`.

## Perguntas frequentes, mapa, galeria e SEO

- **Perguntas frequentes**: seção `#faq` em `cacambas.html`, `munck.html` e `ferramentas.html` (blocos `<details class="faq__item">`). Se mudar uma pergunta, ajuste também o JSON-LD `FAQPage` no `<head>` da mesma página.
- **Como chegar**: seção `#como-chegar` na página inicial (mapa do Google com o endereço e botão "Abrir no Google Maps").
- **Nossa frota**: galeria `#frota` na página inicial (`assets/img/frota-obra-1.jpg` … `-6.jpg`).
- **SEO**: cada página tem `canonical`, tags Open Graph e a página inicial tem dados de empresa local (JSON-LD). `sitemap.xml` e `robots.txt` ficam na raiz; adicione páginas novas no `sitemap.xml`.

## WhatsApp e horário

No topo de `assets/js/main.js`: `WHATSAPP_NUMBER` (31 97107-8138), `WHATSAPP_DISPLAY`, `HOURS` e, opcionalmente, `WHATSAPP_LINK`
(link curto; se preencher, ele substitui as mensagens prontas por serviço). Depois de mudar, gere o PDF do portfólio de novo.

## Mapa de cuidados da muda

`cuidados-mudas.html` mostra, para cada espécie, um passo a passo interativo (passe o mouse ou toque em cada etapa: plantio, primeiro mês, primeiro ano, segundo ano, flores e primeiros frutos, planta adulta e colheita), com a ilustração da muda crescendo até o fruto. No PDF e na impressão sai a lista completa dos cuidados (plantar, irrigação, adubação, podas, pragas e calendário). O conteúdo vem de
`assets/js/mudas-dados.js` (os mesmos dados das fichas), montado por `assets/js/cuidados-mudas.js`. No fim da página há o botão que baixa
`assets/downloads/Cuidados-das-Mudas-Grupo-Itasul.pdf`, gerado junto com o PDF do portfólio por `node tools/gerar-portfolio-pdf.mjs`.
Se mudar algum cuidado em `mudas-dados.js`, rode o gerador de novo para atualizar o PDF.

**WhatsApp da MAP:** as páginas verdes (MAP e mudas) usam `WHATSAPP_MAP_NUMBER` / `WHATSAPP_MAP_DISPLAY` em `assets/js/main.js`
(31 99013-5873), com a mensagem "Olá, MAP Reciclagem!". As demais páginas usam o WhatsApp do Grupo.

## Banner da promoção (página inicial)

O banner "Mês de Natal Itasul" fica no topo da página inicial (`<section class="promo-banner">` em `index.html`), com a imagem em
`assets/img/banner-natal.jpg` (2172 × 724 px) e uma versão leve para celular em `assets/img/banner-natal-mobile.jpg`.
Para trocar por outro banner, substitua os dois arquivos (formato 3:1). Para tirar do ar quando a campanha acabar, apague essa seção do `index.html`.
