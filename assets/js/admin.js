/* Painel de administração do Grupo Itasul (/admin).
   Mesmo modelo do painel da plataforma de lojas (Center Imports): tela de módulos, cabeçalho com abas,
   menu da conta, modo claro/escuro e papéis de acesso. Personalizado para o que a Itasul tem:
     Visão geral ........ números do site e o que mudou por último
     Catálogo ........... equipamentos da página Ferramentas, disponibilidade e promoções
     Site ............... aparência, banners, página inicial, páginas, textos e imagens, Guia da Cidade
     Configuração ....... usuários, contatos e redes, minha senha
   Tudo é salvo em arquivos JSON no GitHub (data/*.json) e a Vercel publica em cerca de 1 minuto. */
(function () {
  "use strict";
  const app = document.getElementById("app");
  const H = { "Content-Type": "application/json", "X-Requested-With": "itasul" };
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const api = async (url, body) => {
    const r = await fetch(url, body === undefined ? { headers: H } : { method: "POST", headers: H, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (r.status === 401 && !/login|senha/.test(url)) location.reload();
    if (!r.ok) throw new Error(j.erro || "Erro " + r.status);
    return j;
  };
  const slugify = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\(.*?\)/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
  const $ = (s, c = app) => c.querySelector(s);
  const $$ = (s, c = app) => [...c.querySelectorAll(s)];
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const dataBR = (iso) => (iso ? new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "");
  const toLocal = (iso) => { if (!iso) return ""; const d = new Date(iso); return isNaN(d) ? "" : new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); };
  const fromLocal = (v) => (v ? new Date(v).toISOString() : "");

  /* ---------- ícones (traço simples, no estilo dos ícones do painel da loja) ---------- */
  const P = {
    grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
    chart: "M4 20V10M10 20V4M16 20v-7M22 20H2",
    tool: "M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z",
    boxes: "M3 7l9-4 9 4-9 4zM3 7v10l9 4 9-4V7M12 11v10",
    percent: "M19 5L5 19M7 7h.01M17 17h.01M6.5 4.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM17.5 15.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4z",
    palette: "M12 3a9 9 0 1 0 0 18c1 0 1.6-.8 1.6-1.6 0-.5-.2-.8-.5-1.1-.3-.3-.5-.7-.5-1.1 0-.9.7-1.6 1.6-1.6H16a5 5 0 0 0 5-5C21 6.6 17 3 12 3zM7.5 11h.01M10 7.5h.01M14.5 7.5h.01",
    image: "M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M15.5 8.5h.01",
    home: "M3 11l9-8 9 8M5 9.5V21h14V9.5",
    file: "M14 3H6v18h12V7zM14 3v4h4M9 13h6M9 17h6",
    pen: "M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4",
    pin: "M12 21s-7-6.1-7-11a7 7 0 0 1 14 0c0 4.9-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
    users: "M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM20 20v-1.5a3.5 3.5 0 0 0-2.5-3.3M15.5 4.2a3.5 3.5 0 0 1 0 6.6",
    phone: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2",
    key: "M14.5 3.5a5 5 0 1 0 3.5 8.6l2.5 2.4V17h2.5v-2.5L14.5 6.5M8 8h.01",
    settings: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3.1 14H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 3.1V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 20.9 10H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",
    globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18",
    right: "M5 12h14M13 6l6 6-6 6",
    left: "M19 12H5M11 6l-6 6 6 6",
    chev: "M9 6l6 6-6 6",
    ext: "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5",
    eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
    out: "M15 4h4v16h-4M10 17l5-5-5-5M15 12H3",
    sun: "M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4",
    moon: "M20.9 13.2A9 9 0 0 1 10.8 3.1a9 9 0 1 0 10.1 10.1z",
    plus: "M12 5v14M5 12h14",
    up: "M12 19V5M6 11l6-6 6 6",
    down: "M12 5v14M18 13l-6 6-6-6",
    alert: "M12 3l10 18H2zM12 10v4M12 17.5h.01",
  };
  const ic = (n, size) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"${size ? ` style="width:${size}px;height:${size}px"` : ""}><path d="${P[n] || P.grid}"/></svg>`;

  /* ---------- dados fixos do site da Itasul ---------- */
  const PAGES = [["index.html", "Página inicial"], ["locacoes.html", "Itasul Locações"], ["ferramentas.html", "Ferramentas"], ["cacambas.html", "Caçambas"], ["munck.html", "Caminhão Munck"], ["map.html", "MAP Reciclagem"], ["mudas.html", "Mudas"], ["cuidados-mudas.html", "Mapa de cuidados"], ["portfolio.html", "Portfólio"], ["contatos.html", "Guia da Cidade"]];
  const SECOES = [["sobre", "Quem somos"], ["stats", "Números do grupo"], ["frota", "Nossa frota"], ["meio-ambiente", "Meio ambiente"], ["historia", "Nossa história"], ["cta", "Chamada para orçamento"], ["contato", "Contato e formulário"], ["como-chegar", "Como chegar"]];
  const LOGOS = [["assets/img/logo-horizontal-branca.png", "Logo do topo (horizontal, branca)"], ["assets/img/logo-branca.png", "Logo do rodapé (quadrada, branca)"]];
  const CF = [["whatsapp", "WhatsApp do Grupo/Itasul (só números, com 55 e DDD)", "5531971078138"], ["whatsappDisplay", "WhatsApp como aparece escrito", "(31) 97107-8138"], ["mapWhatsapp", "WhatsApp da MAP Reciclagem (só números)", "5531990135873"], ["mapWhatsappDisplay", "WhatsApp da MAP como aparece escrito", "(31) 99013-5873"], ["phone", "Telefone fixo (só números, com 55 e DDD)", "553135721440"], ["phoneDisplay", "Telefone fixo como aparece escrito", "(31) 3572-1440"], ["hours", "Horário de atendimento", "7h às 17h"], ["email", "E-mail (aparece no site quando preenchido)", "contato@grupoitasul.com.br"], ["instagram", "Instagram (link completo)", "https://instagram.com/…"], ["facebook", "Facebook (link completo)", "https://facebook.com/…"]];
  const DEF = { red: "#c8102e", green: "#2f8f3e" };
  const ROLE = { dono: "Dono", editor: "Editor", operador: "Operador do pátio" };
  const ROLE_DESC = { editor: "Edita o site, o catálogo, as promoções, as páginas e o guia. Não mexe nos acessos.", operador: "Só atualiza a disponibilidade dos equipamentos (unidades alugadas e em manutenção)." };

  /* Módulos, como na central do painel da loja: [nome, ícone, descrição, telas[[rota, ícone, nome, papéis]]] */
  const TODOS = ["dono", "editor", "operador"], EDIT = ["dono", "editor"];
  const MODULES = [
    ["Visão geral", "chart", "Números do site e o que mudou por último.", [["painel", "chart", "Painel", TODOS]]],
    ["Catálogo", "tool", "Equipamentos para locação, disponibilidade e promoções.", [
      ["equipamentos", "tool", "Equipamentos", EDIT], ["disponibilidade", "boxes", "Disponibilidade", TODOS], ["promocoes", "percent", "Promoções", EDIT]]],
    ["Site", "globe", "Visual, banners, páginas, textos e o Guia da Cidade.", [
      ["aparencia", "palette", "Aparência", EDIT], ["banners", "image", "Banners", EDIT], ["inicio", "home", "Página inicial", EDIT],
      ["paginas", "file", "Páginas", EDIT], ["textos", "pen", "Textos e imagens", EDIT], ["guia", "pin", "Guia da Cidade", EDIT]]],
    ["Configuração", "settings", "Acessos da equipe, contatos e a sua senha.", [
      ["usuarios", "users", "Usuários", ["dono"]], ["contatos", "phone", "Contatos e redes", EDIT], ["senha", "key", "Minha senha", TODOS]]],
  ];
  const pode = (route) => MODULES.some(([, , , scr]) => scr.some(([r, , , roles]) => r === route && roles.includes(me.role)));
  const visiveis = () => MODULES.map(([label, glyph, desc, scr]) => ({ label, glyph, desc, scr: scr.filter(([, , , roles]) => roles.includes(me.role)) })).filter((m) => m.scr.length);

  let me, guia, site, cat, pags, dirty = false, editing = null;

  /* ---------- tema do painel: claro, escuro ou o do aparelho ---------- */
  const TEMA_KEY = "itasul.admin.tema";
  function setTema(v) {
    const root = document.documentElement;
    if (v === "sistema") delete root.dataset.tema; else root.dataset.tema = v;
    try { v === "sistema" ? localStorage.removeItem(TEMA_KEY) : localStorage.setItem(TEMA_KEY, v); } catch {}
  }
  const escuro = () => { const t = document.documentElement.dataset.tema; return t ? t === "escuro" : matchMedia("(prefers-color-scheme: dark)").matches; };
  try { const t = localStorage.getItem(TEMA_KEY); if (t) document.documentElement.dataset.tema = t; } catch {}

  /* ---------- utilidades ---------- */
  function msg(text, kind) { const m = $("#msg"); if (m) { m.textContent = text || ""; m.className = "msg " + (kind || ""); } }
  function toast(text) { const t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); t.textContent = text; document.body.appendChild(t); setTimeout(() => t.remove(), 2600); }
  function resize(file, max, keepPng) {
    return new Promise((ok, fail) => {
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        const png = keepPng && file.type === "image/png";
        const url = c.toDataURL(png ? "image/png" : "image/jpeg", 0.86);
        ok({ url, b64: url.split(",")[1] });
      };
      img.onerror = () => fail(new Error("Não consegui abrir essa imagem."));
      img.src = URL.createObjectURL(file);
    });
  }
  async function upload(file, name, max, png) {
    msg("Enviando imagem…");
    const r = await resize(file, max, png);
    const j = await api("/api/upload", { nome: name, dados: r.b64 });
    msg("Imagem enviada.", "ok");
    return { path: j.path, preview: r.url };
  }
  const markDirty = () => { dirty = true; const b = $("#save"); if (b) b.disabled = false; };
  const saveBar = (label) => `<div class="savebar"><span class="msg" id="msg"></span><button class="btn btn--primary" id="save" ${dirty ? "" : "disabled"}>${label}</button></div>`;
  async function persist(file, content, okText) {
    const b = $("#save"); if (b) b.disabled = true; msg("Salvando…");
    try { await api("/api/save", { file, content }); dirty = false; msg(okText || "Salvo! As mudanças aparecem no site em cerca de 1 minuto.", "ok"); return true; }
    catch (e) { msg(e.message, "err"); if (b) b.disabled = false; return false; }
  }
  // salva só as partes do site.json que esta tela controla, sobre a versão mais recente (evita apagar edições feitas em outra aba)
  async function saveSite(keys, okText) {
    const b = $("#save"); if (b) b.disabled = true; msg("Salvando…");
    try {
      const latest = await api("/api/data?file=data/site.json");
      keys.forEach((k) => { if (site[k] === undefined) delete latest[k]; else latest[k] = site[k]; });
      await api("/api/save", { file: "data/site.json", content: latest });
      Object.assign(site, latest); dirty = false; msg(okText || "Salvo! As mudanças aparecem no site em cerca de 1 minuto.", "ok");
    } catch (e) { msg(e.message, "err"); if (b) b.disabled = false; }
  }
  const saveCat = (okText) => persist("data/catalogo.json", cat, okText);

  /* ---------- catálogo: contas usadas em várias telas ---------- */
  const agora = () => Date.now();
  const livres = (it) => (Number(it.unidades) || 0) - (Number(it.alugadas) || 0) - (Number(it.manutencao) || 0);
  function dispBadge(it) {
    if (!Number(it.unidades)) return '<span class="badge">Sem controle</span>';
    const l = livres(it);
    if (l <= 0) return '<span class="badge badge--bad">Indisponível</span>';
    if (l === 1) return '<span class="badge badge--warn">Última unidade</span>';
    return `<span class="badge badge--ok">${l} livres</span>`;
  }
  function promoStatus(p) {
    const n = agora();
    if (p.ativo === false) return ["Desligada", ""];
    if (p.de && Date.parse(p.de) > n) return ["Agendada", "badge--warn"];
    if (p.ate && Date.parse(p.ate) < n) return ["Encerrada", ""];
    return ["No ar", "badge--ok"];
  }
  const promoDe = (id) => (cat.promocoes || []).filter((p) => promoStatus(p)[0] === "No ar" && (!p.itens || !p.itens.length || p.itens.includes(id))).sort((a, b) => b.desconto - a.desconto)[0];
  const catNome = (id) => (cat.categorias.find((c) => c.id === id) || {}).nome || "Sem categoria";
  const bannerNoAr = (b) => b.ativo !== false && (!b.de || Date.parse(b.de) <= agora()) && (!b.ate || Date.parse(b.ate) >= agora());

  /* ---------- rotas (#/tela) ---------- */
  const rota = () => (location.hash.replace(/^#\/?/, "").split("/")[0] || "modulos");
  function go(r) { if (dirty && !confirm("Há alterações não salvas. Sair desta tela mesmo assim?")) return; dirty = false; editing = null; location.hash = "#/" + r; }
  window.addEventListener("hashchange", () => { dirty = false; editing = null; render(); });

  /* ---------- entrada (mesma composição do painel da loja: painel da marca + formulário) ---------- */
  const temaSelect = () => `<label class="f" style="margin:0;min-width:110px">Tema<select id="temaSel">${[["sistema", "Sistema"], ["claro", "Claro"], ["escuro", "Escuro"]].map(([v, l]) => `<option value="${v}" ${(document.documentElement.dataset.tema || "sistema") === v ? "selected" : ""}>${l}</option>`).join("")}</select></label>`;
  function loginShell(inner) {
    app.innerHTML = `<div class="login-wrap"><aside class="login-panel"><img src="/assets/img/logo-horizontal-branca.png" alt="Grupo Itasul">
      <div><h2>Painel do site</h2><p>Equipamentos, promoções, banners, páginas e o Guia da Cidade do Grupo Itasul, num só lugar.</p></div>
      <a href="/index.html">${ic("left")} Voltar para o site</a></aside><div class="login-area">${inner}</div></div>`;
    const t = $("#temaSel"); if (t) t.onchange = () => setTema(t.value);
  }
  function loginView(info) {
    loginShell(`<form class="card login-card" id="lf"><div class="login-head"><div><h1>Entrar</h1><p class="muted" style="margin:2px 0 0">Grupo Itasul</p></div>${temaSelect()}</div>
      ${info.pronto ? "" : '<div class="alert alert--warn">O painel ainda não foi ativado na Vercel (faltam as variáveis ADMIN_PASSWORD e GITHUB_TOKEN).</div>'}
      ${info.primeiroAcesso ? '<div class="alert alert--info">Primeiro acesso: entre com a senha inicial e deixe o usuário em branco. Depois você cria o seu acesso.</div>' : ""}
      <label class="f">Usuário<input id="lg" autocomplete="username" autocapitalize="none" ${info.primeiroAcesso ? "" : "required autofocus"}></label>
      <label class="f">Senha<input type="password" id="pw" autocomplete="current-password" required ${info.primeiroAcesso ? "autofocus" : ""}></label>
      <button class="btn btn--primary btn--block">Entrar</button><p class="msg err" id="msg"></p></form>`);
    $("#lf").onsubmit = async (e) => {
      e.preventDefault();
      try { await api("/api/login", { login: $("#lg").value, senha: $("#pw").value }); location.reload(); }
      catch (er) { msg(er.message, "err"); }
    };
  }
  function setupView() {
    loginShell(`<form class="card login-card" id="sf"><h1>Crie o seu acesso</h1><p class="muted">A senha inicial vale só para este passo. Escolha o seu usuário e uma senha definitiva (mínimo 10 caracteres). Depois você cria os acessos da equipe.</p>
      <label class="f">Seu nome<input id="sn" required></label>
      <label class="f">Usuário (letras minúsculas e números)<input id="sl" required autocapitalize="none" placeholder="ex.: joao"></label>
      <label class="f">Nova senha<input type="password" id="s1" required minlength="10" autocomplete="new-password"></label>
      <label class="f">Repita a senha<input type="password" id="s2" required minlength="10" autocomplete="new-password"></label>
      <button class="btn btn--primary btn--block">Criar acesso</button><p class="msg err" id="msg"></p></form>`);
    $("#sf").onsubmit = async (e) => {
      e.preventDefault();
      if ($("#s1").value !== $("#s2").value) return msg("As senhas não são iguais.", "err");
      try { await api("/api/senha", { nome: $("#sn").value, login: $("#sl").value, nova: $("#s1").value }); location.reload(); }
      catch (er) { msg(er.message, "err"); }
    };
  }

  /* ---------- casca: cabeçalho com marca, "você está em", tema, conta e abas do módulo ---------- */
  function shell(r, title, sub, inner, bar, acts) {
    const portal = r === "modulos";
    const mod = visiveis().find((m) => m.scr.some(([x]) => x === r));
    const ini = me.nome.trim().split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
    const logo = (site.imgs || {})["assets/img/logo-horizontal-branca.png"] || "assets/img/logo-horizontal-branca.png";
    const head = `<header class="adm-header"><div class="adm-toolbar">
        <a class="adm-brand" href="#/modulos" aria-label="Grupo Itasul · Módulos"><span class="mark"><img src="/${esc(logo)}" alt="Grupo Itasul"></span></a>
        ${portal ? "" : `<nav class="adm-where" aria-label="Você está em"><a href="#/modulos">${ic("grid", 16)}<span class="lbl">Módulos</span></a>${mod ? `${ic("chev", 14)}<strong>${ic(mod.glyph, 16)}<span class="lbl">${esc(mod.label)}</span></strong>` : ""}</nav>`}
        <div class="adm-actions"><button class="theme-btn" id="temaBtn" type="button" aria-label="${escuro() ? "Ativar modo claro" : "Ativar modo escuro"}" title="${escuro() ? "Ativar modo claro" : "Ativar modo escuro"}">${ic(escuro() ? "sun" : "moon")}</button>
        <details class="account" id="acc"><summary aria-label="Menu do usuário"><span class="ini">${esc(ini)}</span><span class="nm"><strong>${esc(me.nome)}</strong><span>${ROLE[me.role] || esc(me.role)}</span></span></summary>
          <div class="account-panel"><span class="shop">Grupo Itasul</span>
            ${me.role !== "operador" ? `<a href="/index.html" target="_blank" rel="noopener">${ic("pen")}Entrar no site (editar)</a>` : ""}
            <a href="/index.html?visitante=1" target="_blank" rel="noopener">${ic("eye")}Ver como visitante</a>
            <a href="#/senha">${ic("key")}Minha senha</a>
            <button type="button" id="temaSis">${ic("settings")}Usar tema do aparelho</button>
            <button type="button" id="out">${ic("out")}Sair</button></div></details></div></div>
      ${mod && mod.scr.length > 1 ? `<nav class="tabs" aria-label="Telas de ${esc(mod.label)}">${mod.scr.map(([x, g, l]) => `<a href="#/${x}" ${x === r ? 'aria-current="page"' : ""}>${ic(g, 16)}${esc(l)}</a>`).join("")}</nav>` : ""}</header>`;
    const body = portal ? inner : `<main class="content" id="main" tabindex="-1"><div class="pagehead"><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ""}</div>${acts ? `<div class="acts">${acts}</div>` : ""}</div>${inner}</main>`;
    app.innerHTML = head + body + (bar || "");
    $("#temaBtn").onclick = () => { setTema(escuro() ? "claro" : "escuro"); const d = dirty; render(); if (d) markDirty(); };
    $("#temaSis").onclick = () => { setTema("sistema"); const d = dirty; render(); if (d) markDirty(); };
    $("#out").onclick = async () => { await api("/api/logout", {}).catch(() => {}); location.href = "/"; };
    $$("a[href^='#/']").forEach((a) => a.addEventListener("click", (e) => { if (!dirty) return; e.preventDefault(); go(a.getAttribute("href").slice(2)); }));
  }
  document.addEventListener("click", (e) => { const a = document.getElementById("acc"); if (a && a.open && !a.contains(e.target)) a.open = false; });
  document.addEventListener("keydown", (e) => { const a = document.getElementById("acc"); if (e.key === "Escape" && a && a.open) { a.open = false; a.querySelector("summary").focus(); } });

  /* ---------- Tela de módulos ---------- */
  function modulosView() {
    const cards = visiveis().map((m, i) => `<li><a class="portal-card" href="#/${m.scr[0][0]}" style="--i:${i}"><span class="ic">${ic(m.glyph)}</span><span class="ar">${ic("right", 17)}</span>
      <strong>${esc(m.label)}</strong><span class="d">${esc(m.desc)}</span><span class="scr">${m.scr.map(([, , l]) => `<span class="badge">${esc(l)}</span>`).join("")}</span></a></li>`).join("");
    shell("modulos", "", "", `<div class="portal"><p class="portal-eyebrow">ÁREA DE ACESSO</p><h1>Módulos do <span>Sistema</span></h1>
      <p class="portal-sub">Olá, ${esc(me.nome.split(" ")[0])}! Escolha o módulo e gerencie o site do Grupo Itasul. Tudo o que você salva aparece no site em cerca de 1 minuto.</p>
      <div class="portal-acts">${me.role === "operador" ? `<a class="btn btn--primary" href="#/disponibilidade">${ic("boxes")}Atualizar disponibilidade${ic("right", 16)}</a>` : `<a class="btn btn--primary" href="/index.html" target="_blank" rel="noopener">${ic("pen")}Editar o site${ic("right", 16)}</a>`}
      <a class="btn" href="/index.html?visitante=1" target="_blank" rel="noopener">Abrir site ${ic("ext", 16)}</a></div>
      <ul class="portal-grid" aria-label="Módulos disponíveis">${cards}</ul></div>`);
    $$(".portal-card").forEach((c) => c.addEventListener("pointermove", (e) => { const r = c.getBoundingClientRect(); c.style.setProperty("--px", e.clientX - r.left + "px"); c.style.setProperty("--py", e.clientY - r.top + "px"); }));
  }

  /* ---------- Visão geral ---------- */
  const feedHtml = (l) => l.length ? l.map((a) => `<div><time>${dataBR(a.quando)}</time><span>${esc(a.oque)}${a.quem ? ` <span class="muted">· ${esc(a.quem)}</span>` : ""}</span></div>`).join("") : '<div class="muted">Nenhuma alteração ainda.</div>';
  function painelView() {
    const itens = cat.itens, noSite = itens.filter((i) => i.ativo !== false);
    const controlados = noSite.filter((i) => Number(i.unidades));
    const indisp = controlados.filter((i) => livres(i) <= 0);
    const livresTot = controlados.reduce((s, i) => s + Math.max(0, livres(i)), 0);
    const alugadas = controlados.reduce((s, i) => s + (Number(i.alugadas) || 0), 0);
    const promosAr = (cat.promocoes || []).filter((p) => promoStatus(p)[0] === "No ar");
    const banners = Array.isArray(site.banners) ? site.banners : null;
    const bAr = banners ? banners.filter(bannerNoAr).length : 1;
    const pend = guia.itens.filter((c) => c.pendente).length;
    const pgs = pags.itens.filter((p) => p.ativo !== false).length;
    const k = (r, label, val, small, cls) => `<a class="kpi ${cls || ""}" href="#/${r}"><span>${label}</span><b>${val}</b><small>${small}</small></a>`;
    const ed = me.role !== "operador";
    const at = [];
    indisp.forEach((i) => at.push(`<b>${esc(i.nome)}</b> está sem unidade livre no site.`));
    const n = agora();
    (cat.promocoes || []).forEach((p) => { if (promoStatus(p)[0] === "No ar" && p.ate && Date.parse(p.ate) - n < 3 * 864e5) at.push(`A promoção <b>${esc(p.titulo)}</b> termina em ${dataBR(p.ate)}.`); });
    if (banners && banners.length && !bAr) at.push("Nenhum banner está no ar: a faixa do topo da página inicial sumiu.");
    if (ed && pend) at.push(`${pend} estabelecimento(s) do Guia da Cidade com dados pendentes.`);
    if (site.aviso && site.aviso.on) at.push(`A barra de aviso está ligada: “${esc(site.aviso.texto)}”.`);
    shell("painel", "Visão geral", "O site do Grupo Itasul agora: catálogo, promoções, banners e o que mudou por último.", `
      <div class="kpis">
        ${ed ? k("equipamentos", "Equipamentos no site", noSite.length, `${itens.length - noSite.length} fora do site`) : ""}
        ${k("disponibilidade", "Unidades livres", controlados.length ? livresTot : "—", controlados.length ? `${alugadas} alugadas agora` : "Disponibilidade ainda não preenchida", "kpi--ok")}
        ${k("disponibilidade", "Sem unidade livre", indisp.length, "equipamentos", indisp.length ? "kpi--bad" : "")}
        ${ed ? k("promocoes", "Promoções no ar", promosAr.length, promosAr.length ? promosAr.map((p) => p.desconto + "%").join(", ") : "nenhuma agora", "kpi--accent") : ""}
        ${ed ? k("banners", "Banners no ar", bAr, banners ? `${banners.length} cadastrados` : "banner de Natal do site") : ""}
        ${ed ? k("guia", "Guia da Cidade", guia.itens.length, pend ? `${pend} com dados pendentes` : "estabelecimentos") : ""}
        ${ed ? k("paginas", "Páginas criadas", pgs, `${pags.itens.length - pgs} fora do ar`) : ""}
      </div>
      <div class="two"><section class="card"><h2>Atenção</h2><p class="sub">O que pode precisar de você.</p>${at.length ? `<div class="list">${at.map((t) => `<div class="item">${ic("alert")}<div class="t">${t}</div></div>`).join("")}</div>` : '<div class="empty">Tudo em ordem.</div>'}</section>
      <section class="card"><h2>Atividade recente</h2><p class="sub">As últimas alterações salvas no painel.</p><div class="feed" id="feed"><div class="muted">Carregando…</div></div></section></div>`);
    api("/api/atividade").then((r) => { const f = $("#feed"); if (f) f.innerHTML = feedHtml(r.itens); })
      .catch((e) => { const f = $("#feed"); if (f) f.innerHTML = `<div class="msg err">${esc(e.message)}</div>`; });
  }

  /* ---------- Catálogo: Equipamentos (como “Produtos” do painel da loja) ---------- */
  let filtro = { q: "", cat: "", site: "" };
  function equipamentosView() {
    if (editing !== null) return equipEdit();
    const L = cat.itens;
    const vis = L.map((it, i) => [it, i]).filter(([it]) => (!filtro.q || slugify(it.nome).includes(slugify(filtro.q))) && (!filtro.cat || it.cat === filtro.cat) && (!filtro.site || (filtro.site === "sim") === (it.ativo !== false)));
    shell("equipamentos", "Equipamentos", "O catálogo da página Ferramentas. A ordem daqui é a ordem do site; os marcados como destaque aparecem primeiro.", `
      <div class="toolbar"><label class="f">Buscar<input id="fq" value="${esc(filtro.q)}" placeholder="Nome do equipamento"></label>
        <label class="f">Categoria<select id="fc"><option value="">Todas</option>${cat.categorias.map((c) => `<option value="${esc(c.id)}" ${filtro.cat === c.id ? "selected" : ""}>${esc(c.nome)}</option>`).join("")}</select></label>
        <label class="f">No site<select id="fs"><option value="">Todos</option><option value="sim" ${filtro.site === "sim" ? "selected" : ""}>Aparecem no site</option><option value="nao" ${filtro.site === "nao" ? "selected" : ""}>Fora do site</option></select></label></div>
      <div class="list">${vis.map(([it, i]) => { const pr = promoDe(it.id); return `<div class="item ${it.ativo === false ? "off" : ""}"><div class="thumb" style="${it.img ? `background-image:url('/${esc(it.img)}')` : ""}"></div>
        <div class="t"><b>${esc(it.nome)}${it.destaque ? ' <span class="badge badge--accent">Destaque</span>' : ""}</b><small>${esc(catNome(it.cat))}${it.ativo === false ? " · fora do site" : ""}</small></div>
        <div class="acts">${pr ? `<span class="badge badge--accent">-${esc(pr.desconto)}%</span>` : ""}${dispBadge(it)}
        <button class="btn btn--sm btn--icon" data-mv="${i},-1" aria-label="Subir" ${i === 0 ? "disabled" : ""}>${ic("up", 16)}</button><button class="btn btn--sm btn--icon" data-mv="${i},1" aria-label="Descer" ${i === L.length - 1 ? "disabled" : ""}>${ic("down", 16)}</button>
        <button class="btn btn--sm" data-e="${i}">Editar</button></div></div>`; }).join("") || '<div class="empty">Nenhum equipamento com esse filtro.</div>'}</div>
      <section class="card" style="margin-top:18px"><h2>Categorias</h2><p class="sub">Viram os filtros do topo do catálogo. Uma categoria só pode sair quando nenhum equipamento usa.</p>
        <div class="list">${cat.categorias.map((c, i) => `<div class="item"><div class="t"><label class="f" style="margin:0"><span class="sr">Nome da categoria</span><input data-cn="${i}" value="${esc(c.nome)}" style="margin:0"></label></div>
          <span class="badge">${L.filter((it) => it.cat === c.id).length} equip.</span><button class="btn btn--sm btn--icon" data-cm="${i},-1" aria-label="Subir" ${i === 0 ? "disabled" : ""}>${ic("up", 16)}</button><button class="btn btn--sm btn--icon" data-cm="${i},1" aria-label="Descer" ${i === cat.categorias.length - 1 ? "disabled" : ""}>${ic("down", 16)}</button>
          <button class="btn btn--sm btn--danger" data-cd="${i}" ${L.some((it) => it.cat === c.id) ? "disabled" : ""}>Remover</button></div>`).join("")}</div>
        <div class="toolbar" style="margin:12px 0 0"><label class="f">Nova categoria<input id="ncat" placeholder="ex.: Limpeza"></label><button class="btn" id="addcat">${ic("plus", 16)}Adicionar</button></div></section>`,
      saveBar("Salvar catálogo"), `<button class="btn btn--primary" id="novo">${ic("plus", 16)}Novo equipamento</button><a class="btn" href="/ferramentas.html?visitante=1" target="_blank" rel="noopener">Ver no site ${ic("ext", 16)}</a>`);
    const refiltra = (el) => { filtro = { q: $("#fq").value, cat: $("#fc").value, site: $("#fs").value }; const keep = dirty; equipamentosView(); if (keep) markDirty(); if (el === "q") { const q = $("#fq"); q.focus(); q.setSelectionRange(q.value.length, q.value.length); } };
    $("#fq").oninput = () => refiltra("q"); $("#fc").onchange = () => refiltra(); $("#fs").onchange = () => refiltra();
    const redraw = () => { equipamentosView(); markDirty(); };
    $$("[data-mv]").forEach((b) => (b.onclick = () => { const [i, d] = b.dataset.mv.split(",").map(Number); [L[i], L[i + d]] = [L[i + d], L[i]]; redraw(); }));
    $$("[data-e]").forEach((b) => (b.onclick = () => { editing = +b.dataset.e; const keep = dirty; equipamentosView(); if (keep) markDirty(); }));
    $("#novo").onclick = () => { L.push({ id: "", nome: "", cat: (cat.categorias[0] || {}).id || "", img: "", desc: "", usos: [], ativo: true, destaque: false, unidades: 0, alugadas: 0, manutencao: 0, novo: true }); editing = L.length - 1; const keep = dirty; equipamentosView(); if (keep) markDirty(); };
    $$("[data-cn]").forEach((i) => (i.oninput = () => { cat.categorias[+i.dataset.cn].nome = i.value; markDirty(); }));
    $$("[data-cm]").forEach((b) => (b.onclick = () => { const [i, d] = b.dataset.cm.split(",").map(Number); const C = cat.categorias; [C[i], C[i + d]] = [C[i + d], C[i]]; redraw(); }));
    $$("[data-cd]").forEach((b) => (b.onclick = () => { cat.categorias.splice(+b.dataset.cd, 1); redraw(); }));
    $("#addcat").onclick = () => {
      const nome = $("#ncat").value.trim(); const id = slugify(nome);
      if (!id) return msg("Digite o nome da categoria.", "err");
      if (cat.categorias.some((c) => c.id === id)) return msg("Essa categoria já existe.", "err");
      cat.categorias.push({ id, nome }); redraw();
    };
    $("#save").onclick = () => { if (cat.categorias.some((c) => !c.nome.trim())) return msg("Toda categoria precisa de nome.", "err"); saveCat(); };
  }
  function equipEdit() {
    const it = cat.itens[editing];
    const num = (k, label, hint) => `<label class="f">${label}<input type="number" min="0" max="9999" inputmode="numeric" data-n="${k}" value="${Number(it[k]) || 0}"><small>${hint}</small></label>`;
    shell("equipamentos", it.novo ? "Novo equipamento" : esc(it.nome), "Preencha o que aparece no cartão do equipamento na página Ferramentas.", `
      <div class="split"><div>
      <section class="card"><h2>Dados gerais</h2>
        <div class="row"><label class="f">Nome<input data-k="nome" value="${esc(it.nome)}" maxlength="80"></label>
        <label class="f">Categoria<select data-k="cat">${cat.categorias.map((c) => `<option value="${esc(c.id)}" ${c.id === it.cat ? "selected" : ""}>${esc(c.nome)}</option>`).join("")}</select></label></div>
        <label class="f">Descrição<textarea data-k="desc" maxlength="400">${esc(it.desc)}</textarea></label>
        <label class="f">Para que serve (um uso por linha)<textarea data-k="usos">${esc((it.usos || []).join("\n"))}</textarea></label>
        <label class="chk"><input type="checkbox" data-k="ativo" ${it.ativo !== false ? "checked" : ""}> Aparece no site</label>
        <label class="chk"><input type="checkbox" data-k="destaque" ${it.destaque ? "checked" : ""}> Destaque (vem primeiro, com selo)</label>
        <label class="f">Código (automático)<input data-k="id" value="${esc(it.id)}" ${it.novo ? "" : "readonly"}></label></section>
      <section class="card"><h2>Foto</h2><div class="imgup"><div class="pv photo" id="pvimg" style="${it.img ? `background-image:url('/${esc(it.img)}')` : ""}"></div>
        <div><small class="muted">JPG, PNG ou WebP. É reduzida automaticamente. Foto deitada (4:3) fica melhor.</small><input type="file" accept="image/*" id="upimg">${it.img ? '<button type="button" class="btn btn--sm" id="rmimg">Remover foto</button>' : ""}</div></div></section>
      <section class="card"><h2>Disponibilidade</h2><p class="sub">Deixe as unidades em 0 para não mostrar disponibilidade no site.</p>
        <div class="row">${num("unidades", "Unidades na frota", "Quantas a Itasul tem.")}${num("alugadas", "Alugadas agora", "Estão com clientes.")}${num("manutencao", "Em manutenção", "Paradas na oficina.")}</div>
        <p id="livre" class="muted" style="margin:0"></p></section>
      <p style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn--primary" id="done">Concluir</button><button class="btn" id="cancel">Voltar</button><button class="btn btn--danger" id="del">Excluir</button></p>
      </div><div class="preview"><div class="pvbar">Prévia do cartão no site</div><div style="padding:16px;background:#f6f6f6" id="pvcard"></div></div></div>`, saveBar("Salvar catálogo"));
    const card = () => {
      const pr = promoDe(it.id), l = livres(it);
      const disp = Number(it.unidades) ? (l <= 0 ? ["#fde8eb", "#9b0f25", "Indisponível no momento"] : l === 1 ? ["#fff4d6", "#8a5a00", "Última unidade disponível"] : ["#e8f6ec", "#1d6b34", l + " disponíveis"]) : null;
      $("#pvcard").innerHTML = `<div style="max-width:320px;margin:auto;background:#fff;border-radius:6px;overflow:hidden;box-shadow:0 12px 40px rgba(0,0,0,.12);border-bottom:4px solid ${it.destaque ? "#c8102e" : "#0d0d0d"};color:#0d0d0d;font-family:Inter,system-ui,sans-serif">
        <div style="position:relative;aspect-ratio:4/3;background:#ddd ${it.img ? `url('/${esc(it.img)}') center/cover` : ""}"><span style="position:absolute;top:14px;left:14px;padding:4px 12px;color:#fff;background:#c8102e;border-radius:3px;font-size:.7rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase">${esc(catNome(it.cat))}</span>
        ${pr ? `<span style="position:absolute;top:14px;right:14px;padding:6px 12px;border-radius:999px;background:#ffd400;font-weight:800">-${esc(pr.desconto)}%</span>` : ""}</div>
        <div style="padding:20px"><h3 style="margin:0 0 8px;font-size:1.25rem">${esc(it.nome || "Nome do equipamento")}</h3>
        ${disp ? `<span style="display:inline-block;margin-bottom:10px;padding:3px 10px;border-radius:999px;font-size:.78rem;font-weight:700;background:${disp[0]};color:${disp[1]}">${disp[2]}</span>` : ""}
        <p style="margin:0 0 12px;color:#4a4a4a;font-size:.95rem">${esc(it.desc)}</p><ul style="margin:0 0 16px;padding-left:18px;font-size:.9rem">${(it.usos || []).map((u) => `<li>${esc(u)}</li>`).join("")}</ul>
        <span style="display:block;padding:12px;text-align:center;background:#0d0d0d;color:#fff;border-radius:6px;font-weight:700">${disp && l <= 0 ? "Consultar disponibilidade" : "Alugar agora"}</span></div></div>`;
      $("#livre").textContent = Number(it.unidades) ? `Livres para alugar: ${Math.max(0, l)}${l < 0 ? " (alugadas e em manutenção passaram das unidades)" : ""}` : "";
    };
    card();
    $$("[data-k]").forEach((el) => (el.oninput = el.onchange = () => {
      const k = el.dataset.k;
      it[k] = el.type === "checkbox" ? el.checked : k === "usos" ? el.value.split("\n").map((x) => x.trim()).filter(Boolean) : el.value;
      if (k === "nome" && it.novo) { it.id = slugify(it.nome); $('[data-k="id"]').value = it.id; }
      markDirty(); card();
    }));
    $$("[data-n]").forEach((el) => (el.oninput = () => { it[el.dataset.n] = Math.max(0, Math.min(9999, parseInt(el.value, 10) || 0)); markDirty(); card(); }));
    $("#upimg").onchange = async () => {
      const f = $("#upimg").files[0]; if (!f) return;
      try { const r = await upload(f, "ferramenta-" + (it.id || it.nome || "equipamento"), 1400); it.img = r.path; $("#pvimg").style.backgroundImage = `url('${r.preview}')`; markDirty(); card(); msg("Foto enviada. Clique em Salvar catálogo.", "ok"); } catch (e) { msg(e.message, "err"); }
    };
    if ($("#rmimg")) $("#rmimg").onclick = () => { it.img = ""; equipEdit(); markDirty(); };
    const valido = () => {
      if (!it.nome.trim() || !it.id) return "Informe o nome.";
      if (cat.itens.some((x, i) => i !== editing && x.id === it.id)) return "Já existe um equipamento com esse código.";
      if (!cat.categorias.some((c) => c.id === it.cat)) return "Escolha a categoria.";
      return "";
    };
    const volta = () => { editing = null; const keep = dirty; equipamentosView(); if (keep) markDirty(); };
    $("#done").onclick = () => { const e = valido(); if (e) return msg(e, "err"); delete it.novo; volta(); };
    $("#cancel").onclick = () => { if (it.novo) cat.itens.pop(); volta(); };
    $("#del").onclick = () => {
      if (!confirm("Excluir " + (it.nome || "este equipamento") + " do catálogo?")) return;
      cat.itens.splice(editing, 1); (cat.promocoes || []).forEach((p) => { p.itens = (p.itens || []).filter((x) => x !== it.id); });
      dirty = true; volta();
    };
    $("#save").onclick = async () => { const e = valido(); if (e) return msg(e, "err"); const n = it.novo; delete it.novo; if (!(await saveCat()) && n) it.novo = true; };
  }

  /* ---------- Catálogo: Disponibilidade (como “Estoque” do painel da loja) ---------- */
  function disponibilidadeView() {
    let q = "";
    const draw = () => {
      const rows = cat.itens.map((it, i) => [it, i]).filter(([it]) => !q || slugify(it.nome).includes(slugify(q)));
      $("#tb").innerHTML = rows.map(([it, i]) => `<tr><td><b>${esc(it.nome)}</b><br><small class="muted">${esc(catNome(it.cat))}${it.ativo === false ? " · fora do site" : ""}</small></td>
        ${[["unidades", "Unidades"], ["alugadas", "Alugadas"], ["manutencao", "Em manutenção"]].map(([k, l]) => `<td class="num"><span class="stepper"><button type="button" data-st="${i},${k},-1" aria-label="Menos ${l.toLowerCase()} de ${esc(it.nome)}">−</button><input type="number" min="0" inputmode="numeric" data-sv="${i},${k}" value="${Number(it[k]) || 0}" aria-label="${l} de ${esc(it.nome)}"><button type="button" data-st="${i},${k},1" aria-label="Mais ${l.toLowerCase()} de ${esc(it.nome)}">+</button></span></td>`).join("")}
        <td class="num">${Number(it.unidades) ? Math.max(0, livres(it)) : "—"}</td><td>${dispBadge(it)}</td></tr>`).join("") || '<tr><td colspan="6" class="muted">Nenhum equipamento.</td></tr>';
      $$("[data-st]").forEach((b) => (b.onclick = () => { const [i, k, d] = b.dataset.st.split(","); const it = cat.itens[+i]; it[k] = Math.max(0, Math.min(9999, (Number(it[k]) || 0) + Number(d))); markDirty(); draw(); }));
      $$("[data-sv]").forEach((el) => (el.onchange = () => { const [i, k] = el.dataset.sv.split(","); cat.itens[+i][k] = Math.max(0, Math.min(9999, parseInt(el.value, 10) || 0)); markDirty(); draw(); }));
    };
    shell("disponibilidade", "Disponibilidade", "Quantas unidades de cada equipamento a Itasul tem, quantas estão alugadas e quantas estão na manutenção. O site mostra “disponível”, “última unidade” ou “indisponível no momento” a partir daqui.", `
      <div class="toolbar"><label class="f">Buscar equipamento<input id="dq" placeholder="Nome"></label></div>
      <section class="card table-wrap"><table class="table"><thead><tr><th>Equipamento</th><th class="num">Unidades</th><th class="num">Alugadas</th><th class="num">Manutenção</th><th class="num">Livres</th><th>No site</th></tr></thead><tbody id="tb"></tbody></table>
      <p class="muted small" style="margin:12px 0 0">Unidades em 0 = o site não mostra disponibilidade daquele equipamento.</p></section>
      <section class="card"><h2>Histórico</h2><p class="sub">Últimas vezes que o catálogo foi salvo.</p><div class="feed" id="hist"><div class="muted">Carregando…</div></div></section>`, saveBar("Salvar disponibilidade"));
    $("#dq").oninput = () => { q = $("#dq").value; draw(); };
    draw();
    $("#save").onclick = () => saveCat("Disponibilidade salva! O site atualiza em cerca de 1 minuto.");
    api("/api/atividade").then((r) => { const h = $("#hist"); if (h) h.innerHTML = feedHtml(r.itens.filter((a) => /Catálogo/.test(a.oque))); })
      .catch(() => { const h = $("#hist"); if (h) h.innerHTML = '<div class="muted">Não deu para carregar agora.</div>'; });
  }

  /* ---------- Catálogo: Promoções (como “Promoções e cupons” do painel da loja) ---------- */
  function promocoesView() {
    cat.promocoes = cat.promocoes || [];
    const L = cat.promocoes;
    if (editing !== null) return promoEdit();
    shell("promocoes", "Promoções", "Desconto em equipamentos por um período. O site mostra o selo “-X%” no cartão e uma faixa com as promoções acima do catálogo. A mensagem do WhatsApp já cita a promoção.", `
      ${L.length ? `<div class="list">${L.map((p, i) => { const [st, cls] = promoStatus(p); return `<div class="item ${st === "No ar" ? "" : "off"}"><div class="thumb" style="display:grid;place-items:center;font-weight:800;color:var(--accent)">${esc(p.desconto)}%</div>
        <div class="t"><b>${esc(p.titulo)}</b><small>${p.itens && p.itens.length ? p.itens.length + " equipamento(s)" : "Todos os equipamentos"}${p.de ? " · de " + dataBR(p.de) : ""}${p.ate ? " · até " + dataBR(p.ate) : ""}</small></div>
        <div class="acts"><span class="badge ${cls}">${st}</span><button class="btn btn--sm" data-e="${i}">Editar</button></div></div>`; }).join("")}</div>` : '<div class="empty">Nenhuma promoção cadastrada ainda.</div>'}`,
      saveBar("Salvar promoções"), `<button class="btn btn--primary" id="nova">${ic("plus", 16)}Nova promoção</button>`);
    $("#nova").onclick = () => { L.push({ id: "promo-" + Date.now().toString(36), titulo: "", desconto: 10, itens: [], de: "", ate: "", ativo: true, novo: true }); editing = L.length - 1; const keep = dirty; promocoesView(); if (keep) markDirty(); };
    $$("[data-e]").forEach((b) => (b.onclick = () => { editing = +b.dataset.e; const keep = dirty; promocoesView(); if (keep) markDirty(); }));
    $("#save").onclick = () => saveCat("Promoções salvas! O site atualiza em cerca de 1 minuto.");
  }
  function promoEdit() {
    const p = cat.promocoes[editing];
    shell("promocoes", p.novo ? "Nova promoção" : esc(p.titulo), "Sem equipamento marcado, o desconto vale para todo o catálogo.", `<section class="card">
      <div class="row"><label class="f">Título<input data-k="titulo" value="${esc(p.titulo)}" maxlength="80" placeholder="ex.: Mês de Natal Itasul"></label>
      <label class="f">Desconto (%)<input type="number" min="1" max="90" data-k="desconto" value="${esc(p.desconto)}"></label></div>
      <div class="row"><label class="f">Começa em (opcional)<input type="datetime-local" data-k="de" value="${toLocal(p.de)}"></label><label class="f">Termina em (opcional)<input type="datetime-local" data-k="ate" value="${toLocal(p.ate)}"></label></div>
      <p class="f" style="margin-bottom:6px">Equipamentos da promoção</p><div class="pick">${cat.itens.map((it) => `<label class="chk"><input type="checkbox" data-it="${esc(it.id)}" ${(p.itens || []).includes(it.id) ? "checked" : ""}> ${esc(it.nome)}</label>`).join("")}</div>
      <label class="chk"><input type="checkbox" data-k="ativo" ${p.ativo !== false ? "checked" : ""}> Promoção ligada</label>
      <p style="display:flex;gap:8px;flex-wrap:wrap;margin:0"><button class="btn btn--primary" id="done">Concluir</button><button class="btn" id="cancel">Voltar</button><button class="btn btn--danger" id="del">Excluir</button></p></section>`, saveBar("Salvar promoções"));
    $$("[data-k]").forEach((el) => (el.oninput = el.onchange = () => {
      const k = el.dataset.k;
      p[k] = el.type === "checkbox" ? el.checked : el.type === "datetime-local" ? fromLocal(el.value) : k === "desconto" ? Math.max(1, Math.min(90, parseInt(el.value, 10) || 1)) : el.value;
      markDirty();
    }));
    $$("[data-it]").forEach((el) => (el.onchange = () => { p.itens = $$("[data-it]").filter((x) => x.checked).map((x) => x.dataset.it); markDirty(); }));
    const valido = () => (!p.titulo.trim() ? "Dê um título para a promoção." : p.de && p.ate && Date.parse(p.ate) <= Date.parse(p.de) ? "O fim precisa ser depois do começo." : "");
    const volta = () => { editing = null; const keep = dirty; promocoesView(); if (keep) markDirty(); };
    $("#done").onclick = () => { const e = valido(); if (e) return msg(e, "err"); delete p.novo; volta(); };
    $("#cancel").onclick = () => { if (p.novo) cat.promocoes.pop(); volta(); };
    $("#del").onclick = () => { if (!confirm("Excluir a promoção?")) return; cat.promocoes.splice(editing, 1); dirty = true; volta(); };
    $("#save").onclick = async () => { const e = valido(); if (e) return msg(e, "err"); const n = p.novo; delete p.novo; if (!(await saveCat("Promoção salva! O site atualiza em cerca de 1 minuto.")) && n) p.novo = true; };
  }

  /* ---------- Site: Aparência (cores, logotipos, barra de aviso e rodapé, com prévia ao vivo) ---------- */
  function aparenciaView() {
    site.theme = site.theme || {}; site.imgs = site.imgs || {};
    site.aviso = site.aviso || { on: false, texto: "", link: "" }; site.rodape = site.rodape || { texto: "" };
    const cur = (k) => site.theme[k] || DEF[k];
    shell("aparencia", "Aparência", "Cores, logotipos, barra de aviso e rodapé de todo o site. A prévia ao lado mostra na hora.", `<div class="split">
      <div><section class="card"><h2>Cores</h2><div class="row">
        ${[["red", "Cor principal (Itasul, botões e destaques)"], ["green", "Cor da MAP Reciclagem"]].map(([k, t]) => `<label class="f">${t}<span class="colorf"><input type="color" data-c="${k}" value="${cur(k)}"><input data-h="${k}" value="${cur(k)}" maxlength="7"></span></label>`).join("")}</div>
        <button class="btn btn--sm" id="rst">Voltar às cores originais</button></section>
      <section class="card"><h2>Logotipos</h2><p class="sub">Use PNG com fundo transparente.</p>${LOGOS.map(([k, t]) => `<div class="imgup"><div class="pv dark" id="pv-${btoa(k)}" style="background-image:url('/${esc(site.imgs[k] || k)}')"></div><div><b>${t}</b><input type="file" accept="image/*" data-logo="${k}">${site.imgs[k] ? `<button class="btn btn--sm" data-lrm="${k}">Voltar ao original</button>` : ""}</div></div>`).join("")}</section>
      <section class="card"><h2>Barra de aviso</h2><p class="sub">Uma faixa fina no topo de todas as páginas, para recados como horário de fim de ano ou uma promoção.</p>
        <label class="chk"><input type="checkbox" id="avOn" ${site.aviso.on ? "checked" : ""}> Mostrar a barra de aviso</label>
        <label class="f">Texto<input id="avTx" value="${esc(site.aviso.texto)}" maxlength="160" placeholder="ex.: Fechado de 24 a 26/12. Bom Natal!"></label>
        <label class="f">Link ao clicar (opcional)<input id="avLk" value="${esc(site.aviso.link)}" placeholder="ferramentas.html, #contato ou https://…"></label></section>
      <section class="card"><h2>Rodapé</h2><label class="f">Texto abaixo do logotipo do rodapé (em branco = o texto atual do site)<textarea id="rdTx" maxlength="400">${esc(site.rodape.texto)}</textarea></label></section></div>
      <div class="preview"><div class="pvbar">Prévia <a href="/index.html?visitante=1" target="_blank" rel="noopener">abrir ${ic("ext", 14)}</a></div><iframe id="pf" src="/index.html?visitante=1" title="Prévia do site"></iframe></div></div>`, saveBar("Salvar aparência"));
    const apply = () => { const fr = $("#pf"); const d = fr && fr.contentWindow; if (!d) return; if (d.ItasulApplyTheme) d.ItasulApplyTheme(site.theme); if (d.ItasulApplyAviso) d.ItasulApplyAviso(site.aviso); if (d.ItasulApplyRodape) d.ItasulApplyRodape(site.rodape); };
    $("#pf").onload = () => setTimeout(apply, 300); // a prévia recebe as mudanças sem salvar
    const set = (k, v) => { if (!/^#[0-9a-fA-F]{6}$/.test(v)) return; site.theme[k] = v.toLowerCase(); $(`[data-c="${k}"]`).value = v; $(`[data-h="${k}"]`).value = v; apply(); markDirty(); };
    $$("[data-c]").forEach((i) => (i.oninput = () => set(i.dataset.c, i.value)));
    $$("[data-h]").forEach((i) => (i.onchange = () => set(i.dataset.h, i.value)));
    $("#rst").onclick = () => { site.theme = {}; aparenciaView(); markDirty(); };
    $$("[data-logo]").forEach((i) => (i.onchange = async () => {
      const f = i.files[0]; if (!f) return;
      try { const r = await upload(f, "logo", 800, true); site.imgs[i.dataset.logo] = r.path; $("#pv-" + btoa(i.dataset.logo)).style.backgroundImage = `url('${r.preview}')`; markDirty(); msg("Logo enviado. Clique em Salvar aparência.", "ok"); } catch (e) { msg(e.message, "err"); }
    }));
    $$("[data-lrm]").forEach((b) => (b.onclick = () => { delete site.imgs[b.dataset.lrm]; aparenciaView(); markDirty(); }));
    $("#avOn").onchange = () => { site.aviso.on = $("#avOn").checked; apply(); markDirty(); };
    $("#avTx").oninput = () => { site.aviso.texto = $("#avTx").value; apply(); markDirty(); };
    $("#avLk").oninput = () => { site.aviso.link = $("#avLk").value.trim(); apply(); markDirty(); };
    $("#rdTx").oninput = () => { site.rodape.texto = $("#rdTx").value; apply(); markDirty(); };
    $("#save").onclick = () => { if (site.aviso.on && !site.aviso.texto.trim()) return msg("Escreva o texto da barra de aviso ou desligue a barra.", "err"); saveSite(["theme", "imgs", "aviso", "rodape"]); };
  }

  /* ---------- Site: Banners ---------- */
  const BANNER_PADRAO = [{ img: "assets/img/banner-natal.jpg", imgMobile: "assets/img/banner-natal-mobile.jpg", alt: "Mês de Natal Itasul: descontos especiais durante todo o mês de Natal, com 10%, 30% e 50% de desconto em ferramentas selecionadas.", link: "", ativo: true, de: "", ate: "", titulo: "", subtitulo: "", botao: "" }];
  function bannersView() {
    if (!Array.isArray(site.banners)) site.banners = clone(BANNER_PADRAO);
    site.carrossel = site.carrossel || { intervalo: 6 };
    const L = site.banners;
    const one = (b, i) => { const [st, cls] = bannerNoAr(b) ? ["No ar", "badge--ok"] : b.ativo === false ? ["Desligado", ""] : b.de && Date.parse(b.de) > agora() ? ["Agendado", "badge--warn"] : ["Encerrado", ""]; return `<section class="card bn">
      <div class="bn__top"><b>Banner ${i + 1} <span class="badge ${cls}">${st}</span></b><span style="display:flex;gap:6px"><button class="btn btn--sm btn--icon" data-mv="${i},-1" aria-label="Subir" ${i === 0 ? "disabled" : ""}>${ic("up", 16)}</button><button class="btn btn--sm btn--icon" data-mv="${i},1" aria-label="Descer" ${i === L.length - 1 ? "disabled" : ""}>${ic("down", 16)}</button><button class="btn btn--sm btn--danger" data-del="${i}">Excluir</button></span></div>
      <div class="bn__imgs"><div><div class="pv wide" id="bp-${i}" style="background-image:url('/${esc(b.img)}')"></div><label class="f">Imagem do computador (recomendado 2400 × 800)<input type="file" accept="image/*" data-bi="${i},img,2400"></label></div>
      <div><div class="pv tall" id="bm-${i}" style="background-image:url('/${esc(b.imgMobile || b.img)}')"></div><label class="f">Imagem do celular (opcional, ex.: 1000 × 800)<input type="file" accept="image/*" data-bi="${i},imgMobile,1100"></label></div></div>
      <label class="f">Texto alternativo (descreva a imagem, para leitores de tela e Google)<input data-bf="${i},alt" value="${esc(b.alt)}" maxlength="300"></label>
      <div class="row"><label class="f">Título sobre a imagem (opcional)<input data-bf="${i},titulo" value="${esc(b.titulo)}" maxlength="120"></label><label class="f">Subtítulo (opcional)<input data-bf="${i},subtitulo" value="${esc(b.subtitulo)}" maxlength="120"></label></div>
      <div class="row"><label class="f">Link ao clicar (ferramentas.html, #contato ou https://…)<input data-bf="${i},link" value="${esc(b.link)}"></label><label class="f">Texto do botão (opcional, precisa de link)<input data-bf="${i},botao" value="${esc(b.botao)}" maxlength="40" placeholder="ex.: Ver ferramentas"></label></div>
      <div class="row"><label class="f">Mostrar a partir de (opcional)<input type="datetime-local" data-bf="${i},de" value="${toLocal(b.de)}"></label><label class="f">Mostrar até (opcional)<input type="datetime-local" data-bf="${i},ate" value="${toLocal(b.ate)}"></label></div>
      <label class="chk"><input type="checkbox" data-bf="${i},ativo" ${b.ativo !== false ? "checked" : ""}> Banner ativo</label></section>`; };
    shell("banners", "Banners", "Aparecem no topo da página inicial. Com mais de um, viram um carrossel. Sem nenhum banner no ar, a faixa some.", `
      <section class="card"><h2>Carrossel</h2><label class="f" style="max-width:320px">Tempo de cada banner (segundos)<input type="number" id="intv" min="2" max="30" value="${esc(site.carrossel.intervalo)}"><small>De 2 a 30 segundos. Só vale com mais de um banner.</small></label></section>
      ${L.map(one).join("")}`, saveBar("Salvar banners"), L.length < 12 ? `<button class="btn btn--primary" id="addb">${ic("plus", 16)}Adicionar banner</button>` : "");
    $("#intv").oninput = () => { site.carrossel.intervalo = Math.max(2, Math.min(30, Number($("#intv").value) || 6)); markDirty(); };
    if ($("#addb")) $("#addb").onclick = () => { L.push({ img: "", imgMobile: "", alt: "", link: "", ativo: true, de: "", ate: "", titulo: "", subtitulo: "", botao: "" }); bannersView(); markDirty(); };
    $$("[data-mv]").forEach((b) => (b.onclick = () => { const [i, d] = b.dataset.mv.split(",").map(Number); [L[i], L[i + d]] = [L[i + d], L[i]]; bannersView(); markDirty(); }));
    $$("[data-del]").forEach((b) => (b.onclick = () => { if (!confirm("Excluir este banner?")) return; L.splice(+b.dataset.del, 1); bannersView(); markDirty(); }));
    $$("[data-bf]").forEach((el) => (el.onchange = el.oninput = () => {
      const [i, k] = el.dataset.bf.split(","); const b = L[+i];
      b[k] = el.type === "checkbox" ? el.checked : el.type === "datetime-local" ? fromLocal(el.value) : el.value; markDirty();
    }));
    $$("[data-bi]").forEach((el) => (el.onchange = async () => {
      const [i, k, max] = el.dataset.bi.split(","); const f = el.files[0]; if (!f) return;
      try { const r = await upload(f, "banner", +max); L[+i][k] = r.path; $((k === "img" ? "#bp-" : "#bm-") + i).style.backgroundImage = `url('${r.preview}')`; markDirty(); msg("Imagem enviada. Clique em Salvar banners.", "ok"); } catch (e) { msg(e.message, "err"); }
    }));
    $("#save").onclick = () => { if (L.some((b) => !b.img)) return msg("Todo banner precisa de uma imagem do computador.", "err"); saveSite(["banners", "carrossel"]); };
  }

  /* ---------- Site: Página inicial (seções) ---------- */
  function inicioView() {
    site.secoes = site.secoes || {};
    let list = site.secoes["index.html"] || SECOES.map(([id]) => ({ id, on: true }));
    SECOES.forEach(([id]) => { if (!list.some((x) => x.id === id)) list.push({ id, on: true }); });
    list = list.filter((x) => SECOES.some(([id]) => id === x.id)); site.secoes["index.html"] = list;
    const label = (id) => SECOES.find(([i]) => i === id)[1];
    shell("inicio", "Página inicial", "Mostre, esconda e mude a ordem das seções. O topo (banner e apresentação) fica sempre no início.", `<div class="list">${list.map((x, i) => `<div class="item ${x.on === false ? "off" : ""}"><label class="chk" style="margin:0"><input type="checkbox" data-on="${i}" ${x.on !== false ? "checked" : ""} aria-label="Mostrar ${esc(label(x.id))}"></label><div class="t"><b>${label(x.id)}</b><small>${x.on !== false ? "Visível" : "Escondida"}</small></div><div class="acts"><button class="btn btn--sm btn--icon" data-mv="${i},-1" aria-label="Subir" ${i === 0 ? "disabled" : ""}>${ic("up", 16)}</button><button class="btn btn--sm btn--icon" data-mv="${i},1" aria-label="Descer" ${i === list.length - 1 ? "disabled" : ""}>${ic("down", 16)}</button></div></div>`).join("")}</div>`, saveBar("Salvar página inicial"));
    $$("[data-on]").forEach((c) => (c.onchange = () => { list[+c.dataset.on].on = c.checked; inicioView(); markDirty(); }));
    $$("[data-mv]").forEach((b) => (b.onclick = () => { const [i, d] = b.dataset.mv.split(",").map(Number); [list[i], list[i + d]] = [list[i + d], list[i]]; inicioView(); markDirty(); }));
    $("#save").onclick = () => saveSite(["secoes"]);
  }

  /* ---------- Site: Páginas (como “Páginas da loja”): páginas novas em /p/endereco ---------- */
  const inline = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  const formatar = (text) => String(text || "").split(/\n\s*\n/).map((bl) => {
    const ln = bl.split("\n").map((l) => l.trim()).filter(Boolean); if (!ln.length) return "";
    if (ln.every((l) => l.startsWith("- "))) return "<ul>" + ln.map((l) => `<li>${inline(l.slice(2))}</li>`).join("") + "</ul>";
    if (ln.length === 1 && ln[0].startsWith("## ")) return `<h2>${inline(ln[0].slice(3))}</h2>`;
    return `<p>${ln.map(inline).join("<br>")}</p>`;
  }).join("");
  const savePags = () => persist("data/paginas.json", { itens: pags.itens.map(({ novo, ...p }) => p) });
  function paginasView() {
    if (editing !== null) return paginaEdit();
    const L = pags.itens;
    shell("paginas", "Páginas", "Crie páginas novas para o site, como “Como funciona a locação” ou “Política de privacidade”. Cada uma ganha o seu endereço e pode ter link no rodapé.", `
      ${L.length ? `<div class="list">${L.map((p, i) => `<div class="item ${p.ativo === false ? "off" : ""}"><div class="thumb" style="display:grid;place-items:center;color:var(--muted)">${ic("file")}</div><div class="t"><b>${esc(p.titulo)}</b><small>/p/${esc(p.slug)}${p.rodape ? " · link no rodapé" : ""}</small></div>
        <div class="acts"><span class="badge ${p.ativo === false ? "" : "badge--ok"}">${p.ativo === false ? "Fora do ar" : "No ar"}</span>${p.ativo !== false ? `<a class="btn btn--sm" href="/p/${esc(p.slug)}" target="_blank" rel="noopener">Ver ${ic("ext", 14)}</a>` : ""}<button class="btn btn--sm" data-e="${i}">Editar</button></div></div>`).join("")}</div>` : '<div class="empty">Nenhuma página criada ainda.</div>'}`,
      saveBar("Salvar páginas"), `<button class="btn btn--primary" id="nova">${ic("plus", 16)}Nova página</button>`);
    $("#nova").onclick = () => { L.push({ slug: "", titulo: "", descricao: "", texto: "", ativo: true, rodape: true, novo: true }); editing = L.length - 1; const keep = dirty; paginasView(); if (keep) markDirty(); };
    $$("[data-e]").forEach((b) => (b.onclick = () => { editing = +b.dataset.e; const keep = dirty; paginasView(); if (keep) markDirty(); }));
    $("#save").onclick = savePags;
  }
  function paginaEdit() {
    const p = pags.itens[editing];
    shell("paginas", p.novo ? "Nova página" : esc(p.titulo), "Escreva como numa mensagem: linha em branco separa parágrafos, “## ” no começo vira subtítulo, “- ” vira lista e **texto** fica em negrito.", `<div class="split"><div><section class="card">
      <label class="f">Título<input data-k="titulo" value="${esc(p.titulo)}" maxlength="100"></label>
      <label class="f">Endereço (link)<input data-k="slug" value="${esc(p.slug)}" ${p.novo ? "" : "readonly"}><small id="slugHint">O site mostra em grupoitasul.com.br/p/${esc(p.slug || "endereco")}</small></label>
      <label class="f">Descrição para o Google (opcional)<input data-k="descricao" value="${esc(p.descricao)}" maxlength="160"></label>
      <label class="f">Texto<textarea data-k="texto" style="min-height:260px">${esc(p.texto)}</textarea></label>
      <label class="chk"><input type="checkbox" data-k="ativo" ${p.ativo !== false ? "checked" : ""}> Página no ar</label>
      <label class="chk"><input type="checkbox" data-k="rodape" ${p.rodape ? "checked" : ""}> Link no rodapé do site</label>
      <p style="display:flex;gap:8px;flex-wrap:wrap;margin:0"><button class="btn btn--primary" id="done">Concluir</button><button class="btn" id="cancel">Voltar</button><button class="btn btn--danger" id="del">Excluir</button></p></section></div>
      <div class="preview"><div class="pvbar">Prévia</div><div class="pg-preview" id="pgpv" style="border:0;border-radius:0"></div></div></div>`, saveBar("Salvar páginas"));
    const pv = () => { $("#pgpv").innerHTML = `<h1>${esc(p.titulo || "Título da página")}</h1>${formatar(p.texto) || '<p style="color:#888">O texto aparece aqui.</p>'}`; $("#slugHint").textContent = "O site mostra em grupoitasul.com.br/p/" + (p.slug || "endereco"); };
    pv();
    $$("[data-k]").forEach((el) => (el.oninput = el.onchange = () => {
      const k = el.dataset.k; p[k] = el.type === "checkbox" ? el.checked : k === "slug" ? slugify(el.value) : el.value;
      if (k === "titulo" && p.novo) { p.slug = slugify(p.titulo); $('[data-k="slug"]').value = p.slug; }
      markDirty(); pv();
    }));
    const valido = () => (!p.titulo.trim() ? "Dê um título para a página." : !/^[a-z0-9-]{2,60}$/.test(p.slug) ? "Endereço inválido (use letras minúsculas, números e hífen)." : pags.itens.some((x, i) => i !== editing && x.slug === p.slug) ? "Já existe uma página com esse endereço." : "");
    const volta = () => { editing = null; const keep = dirty; paginasView(); if (keep) markDirty(); };
    $("#done").onclick = () => { const e = valido(); if (e) return msg(e, "err"); delete p.novo; volta(); };
    $("#cancel").onclick = () => { if (p.novo) pags.itens.pop(); volta(); };
    $("#del").onclick = () => { if (!confirm("Excluir a página " + (p.titulo || "") + "?")) return; pags.itens.splice(editing, 1); dirty = true; volta(); };
    $("#save").onclick = async () => { const e = valido(); if (e) return msg(e, "err"); const n = p.novo; delete p.novo; if (!(await savePags()) && n) p.novo = true; };
  }

  /* ---------- Site: Textos e imagens ---------- */
  function textosView() {
    shell("textos", "Textos e imagens", "Edite qualquer texto ou foto direto na página, como ela aparece para o visitante.", `<section class="card"><ol class="steps"><li>Abra a página abaixo.</li><li>Na barra preta do rodapé, clique em <b>Ativar edição</b>.</li><li>Clique em qualquer texto para mudar. Clique numa foto para trocar.</li><li>Clique em <b>Salvar alterações</b>.</li></ol>
      <div class="pages">${PAGES.map(([f, t]) => `<a href="/${f}" target="_blank" rel="noopener"><span>${t}</span><small>${f}</small></a>`).join("")}</div>
      <p class="muted small" style="margin:14px 0 0">Os equipamentos da página Ferramentas e as páginas criadas no painel são editados nas telas Equipamentos e Páginas.</p></section>`);
  }

  /* ---------- Site: Guia da Cidade ---------- */
  const cleanGuia = (g) => ({ ...g, atualizado: new Date().toLocaleDateString("pt-BR", { month: "long", year: "numeric" }), itens: g.itens.map(({ novo, ...c }) => c) });
  function guiaView() {
    if (editing !== null) return guiaEdit();
    const by = {};
    guia.itens.forEach((c, i) => (by[c.cat] = by[c.cat] || []).push([c, i]));
    const cats = guia.categorias.filter((c) => by[c]);
    shell("guia", "Guia da Cidade", "Cada estabelecimento tem o seu cartão e a sua página no site.", `<section class="card">
      ${cats.map((c) => `<div class="catname">${esc(c)}</div><div class="list">${by[c].map(([x, i]) => `<div class="item"><div class="thumb" style="${x.fachada ? `background-image:url('/${esc(x.fachada)}')` : ""}"></div><div class="t"><b>${esc(x.nome)}</b><small>${esc(x.end || "sem endereço")}</small></div><div class="acts">${x.pendente ? '<span class="badge badge--warn">Dados pendentes</span>' : ""}<button class="btn btn--sm" data-e="${i}">Editar</button></div></div>`).join("")}</div>`).join("")}</section>`,
      saveBar("Salvar guia"), `<button class="btn btn--primary" id="add">${ic("plus", 16)}Adicionar estabelecimento</button>`);
    $("#add").onclick = () => { guia.itens.push({ slug: "", nome: "", cat: guia.categorias[1] || guia.categorias[0], end: "", tel: "", whats: false, insta: "", site: "", horario: "", descricao: "", servicos: [], obs: "", fonte: "", fachada: "", logo: "", novo: true }); editing = guia.itens.length - 1; const keep = dirty; guiaView(); if (keep) markDirty(); };
    $$("[data-e]").forEach((b) => (b.onclick = () => { editing = +b.dataset.e; const keep = dirty; guiaView(); if (keep) markDirty(); }));
    $("#save").onclick = () => persist("data/guia.json", cleanGuia(guia));
  }
  function imgField(c, key, label) {
    return `<div class="imgup"><div class="pv" id="pv-${key}" style="${c[key] ? `background-image:url('/${esc(c[key])}')` : ""}"></div>
      <div><b>${label}</b><small class="muted">JPG, PNG ou WebP. É reduzida automaticamente.</small><input type="file" accept="image/*" data-up="${key}"> ${c[key] ? `<button type="button" class="btn btn--sm" data-rm="${key}">Remover</button>` : ""}</div></div>`;
  }
  function guiaEdit() {
    const c = guia.itens[editing];
    shell("guia", c.novo ? "Novo estabelecimento" : esc(c.nome), "Preencha o que você sabe; o que ficar em branco não aparece no site.", `<section class="card">
      <div class="row"><label class="f">Nome<input data-k="nome" value="${esc(c.nome)}"></label>
      <label class="f">Categoria<select data-k="cat">${guia.categorias.map((x) => `<option ${x === c.cat ? "selected" : ""}>${esc(x)}</option>`).join("")}</select></label></div>
      ${imgField(c, "fachada", "Foto da fachada")}${imgField(c, "logo", "Logo (quadrada)")}
      <div class="row"><label class="f">Endereço<input data-k="end" value="${esc(c.end)}"></label><label class="f">Telefone<input data-k="tel" value="${esc(c.tel)}" placeholder="(31) 3572-0000"></label></div>
      <label class="chk"><input type="checkbox" data-k="whats" ${c.whats ? "checked" : ""}> Este número tem WhatsApp</label>
      <div class="row"><label class="f">Instagram (sem @)<input data-k="insta" value="${esc(c.insta)}"></label><label class="f">Site<input data-k="site" value="${esc(c.site)}" placeholder="https://"></label></div>
      <label class="f">Horário de funcionamento<input data-k="horario" value="${esc(c.horario)}" placeholder="Seg a sex, 8h às 18h"></label>
      <label class="f">Descrição (sobre o comércio)<textarea data-k="descricao">${esc(c.descricao)}</textarea></label>
      <label class="f">Serviços e produtos (um por linha)<textarea data-k="servicos">${esc((c.servicos || []).join("\n"))}</textarea></label>
      <label class="f">Observação<input data-k="obs" value="${esc(c.obs)}"></label>
      <label class="f">Fonte das informações (link)<input data-k="fonte" value="${esc(c.fonte)}" placeholder="https://"></label>
      <label class="f">Endereço da página (automático)<input data-k="slug" value="${esc(c.slug)}" ${c.novo ? "" : "readonly"}></label>
      <p style="display:flex;gap:8px;flex-wrap:wrap;margin:0"><button class="btn btn--primary" id="done">Concluir</button><button class="btn" id="cancel">Voltar</button><button class="btn btn--danger" id="del">Excluir</button></p></section>`, saveBar("Salvar guia"));
    $$("[data-k]").forEach((el) => {
      el.oninput = el.onchange = () => {
        const k = el.dataset.k;
        c[k] = el.type === "checkbox" ? el.checked : k === "servicos" ? el.value.split("\n").map((x) => x.trim()).filter(Boolean) : el.value;
        if (c.pendente && ["end", "tel"].includes(k) && el.value) delete c.pendente;
        if (k === "nome" && c.novo) { c.slug = slugify(c.nome); $('[data-k="slug"]').value = c.slug; }
        markDirty();
      };
    });
    $$("[data-up]").forEach((inp) => (inp.onchange = async () => {
      const f = inp.files[0]; if (!f) return; const k = inp.dataset.up;
      try { const r = await upload(f, c.slug || c.nome || "imagem", k === "logo" ? 400 : 1600, k === "logo"); c[k] = r.path; $("#pv-" + k).style.backgroundImage = `url('${r.preview}')`; markDirty(); msg("Imagem enviada. Clique em Salvar guia para publicar.", "ok"); } catch (e) { msg(e.message, "err"); }
    }));
    $$("[data-rm]").forEach((b) => (b.onclick = () => { c[b.dataset.rm] = ""; guiaEdit(); markDirty(); }));
    const volta = () => { editing = null; const keep = dirty; guiaView(); if (keep) markDirty(); };
    $("#done").onclick = () => { if (!c.nome.trim() || !c.slug) return msg("Informe o nome.", "err"); delete c.novo; volta(); };
    $("#cancel").onclick = () => { if (c.novo) guia.itens.pop(); volta(); };
    $("#del").onclick = () => { if (!confirm("Excluir " + (c.nome || "este item") + "?")) return; guia.itens.splice(editing, 1); dirty = true; volta(); };
    $("#save").onclick = () => { if (!c.nome.trim() || !c.slug) return msg("Informe o nome.", "err"); delete c.novo; persist("data/guia.json", cleanGuia(guia)); };
  }

  /* ---------- Configuração: Contatos e redes ---------- */
  function contatosView() {
    site.contacts = site.contacts || {};
    const c = site.contacts;
    shell("contatos", "Contatos e redes", "Vale para todas as páginas (menu, rodapé e botões de WhatsApp). Em branco = usa o valor atual do site.", `<section class="card"><div class="row">${CF.map(([k, t, ph]) => `<label class="f">${t}<input data-c="${k}" value="${esc(c[k] || "")}" placeholder="${esc(ph)}"></label>`).join("")}</div></section>`, saveBar("Salvar contatos"));
    $$("[data-c]").forEach((i) => (i.oninput = () => { c[i.dataset.c] = i.value.trim(); markDirty(); }));
    $("#save").onclick = () => saveSite(["contacts"]);
  }

  /* ---------- Configuração: Usuários (só o dono), com papel e situação, como no painel da loja ---------- */
  async function usuariosView() {
    let lista; try { lista = (await api("/api/usuarios")).usuarios; } catch (e) { return shell("usuarios", "Usuários", "", `<p class="msg err">${esc(e.message)}</p>`); }
    const papelSel = (u) => u.role === "dono" ? '<span class="badge badge--accent">Dono</span>' : `<label class="f" style="margin:0"><span class="sr">Papel de ${esc(u.nome)}</span><select data-pp="${esc(u.login)}" style="margin:0;padding:6px 10px">${["editor", "operador"].map((r) => `<option value="${r}" ${u.role === r ? "selected" : ""}>${ROLE[r]}</option>`).join("")}</select></label>`;
    shell("usuarios", "Usuários", "Cada pessoa da equipe tem o seu usuário e a sua senha. Você pode mudar o papel, desativar ou tirar o acesso de alguém sem afetar os outros.", `
      <section class="card"><h2>Pessoas com acesso</h2><div class="list">${lista.map((u) => `<div class="item ${u.ativo ? "" : "off"}"><div class="t"><b>${esc(u.nome)}</b><small>usuário: ${esc(u.login)}${u.criado ? " · desde " + new Date(u.criado).toLocaleDateString("pt-BR") : ""}</small></div>
        <div class="acts">${papelSel(u)}${u.login === me.login ? '<span class="badge">Você</span>' : `<span class="badge ${u.ativo ? "badge--ok" : ""}">${u.ativo ? "Ativo" : "Inativo"}</span><button class="btn btn--sm" data-at="${esc(u.login)}" data-v="${u.ativo ? 0 : 1}">${u.ativo ? "Desativar" : "Reativar"}</button><button class="btn btn--sm" data-rp="${esc(u.login)}">Nova senha</button><button class="btn btn--sm btn--danger" data-rm="${esc(u.login)}">Remover</button>`}</div></div>`).join("")}</div></section>
      <section class="card"><h2>Novo acesso</h2><ul class="roles">${["editor", "operador"].map((r) => `<li><b>${ROLE[r]}:</b> ${ROLE_DESC[r]}</li>`).join("")}</ul>
        <div class="row"><label class="f">Nome<input id="un"></label><label class="f">Usuário<input id="ul" autocapitalize="none" placeholder="ex.: maria"></label><label class="f">Papel<select id="ur"><option value="editor">Editor</option><option value="operador">Operador do pátio</option></select></label></div>
        <label class="f">Senha (mínimo 10 caracteres; passe para a pessoa e peça para trocar em “Minha senha”)<input id="up" type="text" autocomplete="off"></label><button class="btn btn--primary" id="uc">Criar acesso</button> <span class="msg" id="msg"></span></section>`);
    const act = async (body, ok) => { try { await api("/api/usuarios", body); toast(ok); usuariosView(); } catch (e) { msg(e.message, "err"); toast(e.message); } };
    $("#uc").onclick = () => act({ acao: "criar", nome: $("#un").value, login: $("#ul").value, senha: $("#up").value, papel: $("#ur").value }, "Acesso criado.");
    $$("[data-pp]").forEach((s) => (s.onchange = () => act({ acao: "papel", login: s.dataset.pp, papel: s.value }, "Papel alterado.")));
    $$("[data-at]").forEach((b) => (b.onclick = () => act({ acao: "ativo", login: b.dataset.at, ativo: b.dataset.v === "1" }, b.dataset.v === "1" ? "Acesso reativado." : "Acesso desativado.")));
    $$("[data-rp]").forEach((b) => (b.onclick = () => { const s = prompt("Nova senha para " + b.dataset.rp + " (mínimo 10 caracteres):"); if (s) act({ acao: "senha", login: b.dataset.rp, senha: s }, "Senha trocada."); }));
    $$("[data-rm]").forEach((b) => (b.onclick = () => { if (confirm("Remover o acesso de " + b.dataset.rm + "?")) act({ acao: "remover", login: b.dataset.rm }, "Acesso removido."); }));
  }

  /* ---------- Configuração: Minha senha ---------- */
  function senhaView() {
    shell("senha", "Minha senha", "Troque a sua senha quando quiser. Mínimo de 10 caracteres. As outras sessões abertas com a senha antiga caem.", `<form class="card" id="pf" style="max-width:440px"><label class="f">Senha atual<input type="password" id="p0" required autocomplete="current-password"></label>
      <label class="f">Nova senha<input type="password" id="p1" required minlength="10" autocomplete="new-password"></label><label class="f">Repita a nova senha<input type="password" id="p2" required minlength="10" autocomplete="new-password"></label>
      <button class="btn btn--primary">Trocar senha</button> <span class="msg" id="msg"></span></form>`);
    $("#pf").onsubmit = async (e) => {
      e.preventDefault();
      if ($("#p1").value !== $("#p2").value) return msg("As senhas novas não são iguais.", "err");
      try { await api("/api/senha", { atual: $("#p0").value, nova: $("#p1").value }); $("#pf").reset(); msg("Senha trocada.", "ok"); } catch (er) { msg(er.message, "err"); }
    };
  }

  const VIEWS = { modulos: modulosView, painel: painelView, equipamentos: equipamentosView, disponibilidade: disponibilidadeView, promocoes: promocoesView, aparencia: aparenciaView, banners: bannersView, inicio: inicioView, paginas: paginasView, textos: textosView, guia: guiaView, usuarios: usuariosView, contatos: contatosView, senha: senhaView };
  function render() {
    let r = rota();
    if (r !== "modulos" && (!VIEWS[r] || !pode(r))) { r = "modulos"; history.replaceState(null, "", "#/modulos"); }
    VIEWS[r]();
    const m = document.getElementById("main"); if (m) m.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  (async () => {
    let info;
    try { info = await (await fetch("/api/me")).json(); } catch { app.innerHTML = '<p class="adm__load">Não foi possível falar com o servidor.</p>'; return; }
    if (!info.logado) return loginView(info);
    me = info.usuario;
    if (me.inicial) return setupView();
    try {
      [guia, site, cat, pags] = await Promise.all(["guia", "site", "catalogo", "paginas"].map((f) => api(`/api/data?file=data/${f}.json`)));
    } catch (e) { app.innerHTML = `<p class="adm__load">${esc(e.message)}</p>`; return; }
    guia.categorias = guia.categorias || []; guia.itens = guia.itens || [];
    cat.categorias = cat.categorias || []; cat.itens = cat.itens || []; cat.promocoes = cat.promocoes || [];
    pags.itens = pags.itens || [];
    document.title = "Painel – Grupo Itasul";
    window.addEventListener("beforeunload", (e) => { if (dirty) { e.preventDefault(); e.returnValue = ""; } });
    render();
  })();
})();
