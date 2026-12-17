/* Painel de administração do Grupo Itasul (/admin) — inspirado no painel do lojista da plataforma de lojas virtuais.
   Áreas: Aparência, Banners, Seções da página inicial, Guia da Cidade, Contatos e redes, Textos e imagens, Acessos, Minha senha. */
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
  const slugify = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\(.*?\)/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const $ = (s, c = app) => c.querySelector(s);
  const $$ = (s, c = app) => [...c.querySelectorAll(s)];

  const PAGES = [["index.html", "Página inicial"], ["locacoes.html", "Itasul Locações"], ["ferramentas.html", "Ferramentas"], ["cacambas.html", "Caçambas"], ["munck.html", "Caminhão Munck"], ["map.html", "MAP Reciclagem"], ["mudas.html", "Mudas"], ["cuidados-mudas.html", "Mapa de cuidados"], ["portfolio.html", "Portfólio"], ["contatos.html", "Guia da Cidade"]];
  const SECOES = [["sobre", "Quem somos"], ["stats", "Números do grupo"], ["frota", "Nossa frota"], ["meio-ambiente", "Meio ambiente"], ["historia", "Nossa história"], ["cta", "Chamada para orçamento"], ["contato", "Contato e formulário"], ["como-chegar", "Como chegar"]];
  const LOGOS = [["assets/img/logo-horizontal-branca.png", "Logo do topo (horizontal, branca)"], ["assets/img/logo-branca.png", "Logo do rodapé (quadrada, branca)"]];
  const CF = [["whatsapp", "WhatsApp do Grupo/Itasul (só números, com 55 e DDD)", "5531971078138"], ["whatsappDisplay", "WhatsApp como aparece escrito", "(31) 97107-8138"], ["mapWhatsapp", "WhatsApp da MAP Reciclagem (só números)", "5531990135873"], ["mapWhatsappDisplay", "WhatsApp da MAP como aparece escrito", "(31) 99013-5873"], ["phone", "Telefone fixo (só números, com 55 e DDD)", "553135721440"], ["phoneDisplay", "Telefone fixo como aparece escrito", "(31) 3572-1440"], ["hours", "Horário de atendimento", "7h às 17h"], ["email", "E-mail (aparece no site quando preenchido)", "contato@grupoitasul.com.br"], ["instagram", "Instagram (link completo)", "https://instagram.com/…"], ["facebook", "Facebook (link completo)", "https://facebook.com/…"]];
  const DEF = { red: "#c8102e", green: "#2f8f3e" };
  const MENU = [["inicio", "Início", "◧"], ["aparencia", "Aparência", "🎨"], ["banners", "Banners", "🖼"], ["secoes", "Página inicial", "☰"], ["guia", "Guia da Cidade", "📍"], ["contatos", "Contatos e redes", "☎"], ["textos", "Textos e imagens", "✎"], ["acessos", "Acessos", "👥", "dono"], ["senha", "Minha senha", "🔑"]];

  let me, guia, site, tab = "inicio", editing = null, dirty = false;

  /* ---------- utilidades ---------- */
  function msg(text, kind) { const m = $("#msg"); if (m) { m.textContent = text || ""; m.className = "msg " + (kind || ""); } }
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
  const markDirty = () => { if (!dirty) { dirty = true; const b = $("#save"); if (b) b.disabled = false; } };
  const saveBar = (label) => `<div class="savebar"><span class="msg" id="msg"></span><button class="btn" id="save" ${dirty ? "" : "disabled"}>${label}</button></div>`;
  async function persist(file, content, okText) {
    const b = $("#save"); if (b) b.disabled = true; msg("Salvando…");
    try { await api("/api/save", { file, content }); dirty = false; msg(okText || "Salvo! As mudanças aparecem no site em cerca de 1 minuto.", "ok"); }
    catch (e) { msg(e.message, "err"); if (b) b.disabled = false; }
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

  /* ---------- entrada ---------- */
  function loginView(info) {
    app.innerHTML = `<form class="card login" id="lf">
      <h1>Grupo <span>Itasul</span> · Administração</h1>
      <p class="sub">${info.primeiroAcesso ? "Primeiro acesso: entre com a <b>senha inicial</b> (deixe o usuário em branco) e depois crie o seu acesso." : "Entre com o seu usuário e senha."}</p>
      ${info.pronto ? "" : '<div class="warn">O painel ainda não foi ativado na Vercel (faltam as variáveis ADMIN_PASSWORD e GITHUB_TOKEN).</div>'}
      <label class="f">Usuário<input id="lg" autocomplete="username" autocapitalize="none" ${info.primeiroAcesso ? "" : "required autofocus"}></label>
      <label class="f">Senha<input type="password" id="pw" autocomplete="current-password" required ${info.primeiroAcesso ? "autofocus" : ""}></label>
      <button class="btn" style="width:100%">Entrar</button><p class="msg err" id="msg"></p></form>`;
    $("#lf").onsubmit = async (e) => {
      e.preventDefault();
      try { await api("/api/login", { login: $("#lg").value, senha: $("#pw").value }); location.reload(); }
      catch (er) { msg(er.message, "err"); }
    };
  }
  function setupView() {
    app.innerHTML = `<form class="card login" id="sf">
      <h1>Crie o seu acesso</h1><p class="sub">A senha inicial vale só para este passo. Escolha o seu usuário e uma senha definitiva (mínimo 10 caracteres). Depois você poderá criar acessos para os responsáveis.</p>
      <label class="f">Seu nome<input id="sn" required></label>
      <label class="f">Usuário (letras minúsculas e números)<input id="sl" required autocapitalize="none" placeholder="ex.: joao"></label>
      <label class="f">Nova senha<input type="password" id="s1" required minlength="10" autocomplete="new-password"></label>
      <label class="f">Repita a senha<input type="password" id="s2" required minlength="10" autocomplete="new-password"></label>
      <button class="btn" style="width:100%">Criar acesso</button><p class="msg err" id="msg"></p></form>`;
    $("#sf").onsubmit = async (e) => {
      e.preventDefault();
      if ($("#s1").value !== $("#s2").value) return msg("As senhas não são iguais.", "err");
      try { await api("/api/senha", { nome: $("#sn").value, login: $("#sl").value, nova: $("#s1").value }); location.reload(); }
      catch (er) { msg(er.message, "err"); }
    };
  }

  /* ---------- casca com menu lateral ---------- */
  function shell(title, sub, inner, bar) {
    const items = MENU.filter((m) => !m[3] || m[3] === me.role);
    app.innerHTML = `<div class="layout">
      <aside class="side"><div class="side__brand">Grupo <span>Itasul</span><small>Administração</small></div>
        <nav>${items.map(([k, t, i]) => `<button data-t="${k}" class="${tab === k ? "on" : ""}"><i>${i}</i>${t}</button>`).join("")}</nav>
        <div class="side__foot"><span>${esc(me.nome)}</span><a href="/index.html" target="_blank">Ver o site ↗</a><button id="out">Sair</button></div></aside>
      <main class="main"><header class="pagehead"><h1>${title}</h1>${sub ? `<p class="sub">${sub}</p>` : ""}</header>${inner}</main></div>${bar || ""}`;
    $("#out").onclick = async () => { await api("/api/logout", {}); location.href = "/"; };
    $$("[data-t]").forEach((b) => (b.onclick = () => {
      if (dirty && !confirm("Há alterações não salvas. Sair desta tela mesmo assim?")) return;
      dirty = false; editing = null; tab = b.dataset.t; render();
    }));
  }

  /* ---------- Início ---------- */
  function inicioView() {
    const go = (t, ic, d) => `<button class="tile" data-go="${t}"><i>${ic}</i><b>${MENU.find((m) => m[0] === t)[1]}</b><span>${d}</span></button>`;
    shell(`Olá, ${esc(me.nome.split(" ")[0])}!`, "Tudo o que você muda aqui vai para o site em cerca de 1 minuto depois de salvar.", `<div class="tiles">
      ${go("aparencia", "🎨", "Cores do site e logotipos")}${go("banners", "🖼", "Banner do topo, com link e agenda")}${go("secoes", "☰", "Mostrar, esconder e reordenar seções")}
      ${go("guia", "📍", "Comércios de Itatiaiuçu e suas páginas")}${go("contatos", "☎", "WhatsApp, telefone, horário, redes")}${go("textos", "✎", "Editar qualquer texto ou imagem nas páginas")}
      ${me.role === "dono" ? go("acessos", "👥", "Criar acesso para os responsáveis") : ""}${go("senha", "🔑", "Trocar a sua senha")}</div>`);
    $$("[data-go]").forEach((b) => (b.onclick = () => { tab = b.dataset.go; render(); }));
  }

  /* ---------- Aparência ---------- */
  function aparenciaView() {
    site.theme = site.theme || {}; site.imgs = site.imgs || {};
    const cur = (k) => site.theme[k] || DEF[k];
    shell("Aparência", "Cores e logotipos de todo o site. A prévia ao lado mostra na hora.", `<div class="split">
      <div><div class="card"><h2>Cores</h2><div class="row">
        ${[["red", "Cor principal (Itasul, botões e destaques)"], ["green", "Cor da MAP Reciclagem"]].map(([k, t]) => `<label class="f">${t}<span class="colorf"><input type="color" data-c="${k}" value="${cur(k)}"><input data-h="${k}" value="${cur(k)}" maxlength="7"></span></label>`).join("")}</div>
        <button class="btn alt" id="rst">Voltar às cores originais</button></div>
      <div class="card"><h2>Logotipos</h2><p class="sub">Use PNG com fundo transparente.</p>${LOGOS.map(([k, t]) => `<div class="imgup"><div class="pv dark" id="pv-${btoa(k)}" style="background-image:url('/${esc(site.imgs[k] || k)}')"></div><div><b>${t}</b><input type="file" accept="image/*" data-logo="${k}">${site.imgs[k] ? `<button class="btn alt" data-lrm="${k}">Voltar ao original</button>` : ""}</div></div>`).join("")}</div></div>
      <div class="preview"><div class="pvbar">Prévia <a href="/index.html" target="_blank">abrir ↗</a></div><iframe id="pf" src="/index.html" title="Prévia do site"></iframe></div></div>`, saveBar("Salvar aparência"));
    const apply = () => { const d = $("#pf").contentWindow; if (d && d.ItasulApplyTheme) d.ItasulApplyTheme(site.theme); };
    $("#pf").onload = () => { apply(); try { $("#pf").contentWindow.document.querySelector(".hero").scrollIntoView(); } catch {} };
    const set = (k, v) => { if (!/^#[0-9a-fA-F]{6}$/.test(v)) return; site.theme[k] = v.toLowerCase(); $(`[data-c="${k}"]`).value = v; $(`[data-h="${k}"]`).value = v; apply(); markDirty(); };
    $$("[data-c]").forEach((i) => (i.oninput = () => set(i.dataset.c, i.value)));
    $$("[data-h]").forEach((i) => (i.onchange = () => set(i.dataset.h, i.value)));
    $("#rst").onclick = () => { site.theme = {}; markDirty(); aparenciaView(); dirty = true; $("#save").disabled = false; };
    $$("[data-logo]").forEach((i) => (i.onchange = async () => {
      const f = i.files[0]; if (!f) return;
      try { const r = await upload(f, "logo", 800, true); site.imgs[i.dataset.logo] = r.path; $("#pv-" + btoa(i.dataset.logo)).style.backgroundImage = `url('${r.preview}')`; markDirty(); msg("Logo enviado. Clique em Salvar aparência.", "ok"); } catch (e) { msg(e.message, "err"); }
    }));
    $$("[data-lrm]").forEach((b) => (b.onclick = () => { delete site.imgs[b.dataset.lrm]; markDirty(); aparenciaView(); dirty = true; $("#save").disabled = false; }));
    $("#save").onclick = () => saveSite(["theme", "imgs"]);
  }

  /* ---------- Banners ---------- */
  const BANNER_PADRAO = [{ img: "assets/img/banner-natal.jpg", imgMobile: "assets/img/banner-natal-mobile.jpg", alt: "Mês de Natal Itasul: descontos especiais durante todo o mês de Natal, com 10%, 30% e 50% de desconto em ferramentas selecionadas.", link: "", ativo: true, de: "", ate: "" }];
  const toLocal = (iso) => { if (!iso) return ""; const d = new Date(iso); return isNaN(d) ? "" : new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); };
  function bannersView() {
    if (!Array.isArray(site.banners)) site.banners = JSON.parse(JSON.stringify(BANNER_PADRAO));
    const L = site.banners;
    const one = (b, i) => `<div class="card bn" data-i="${i}">
      <div class="bn__top"><b>Banner ${i + 1}</b><span><button class="btn alt sm" data-mv="${i},-1" ${i === 0 ? "disabled" : ""}>↑</button> <button class="btn alt sm" data-mv="${i},1" ${i === L.length - 1 ? "disabled" : ""}>↓</button> <button class="btn dng sm" data-del="${i}">Excluir</button></span></div>
      <div class="bn__imgs"><div><div class="pv wide" id="bp-${i}" style="background-image:url('/${esc(b.img)}')"></div><label class="f">Imagem do computador (recomendado 2400 × 800)<input type="file" accept="image/*" data-bi="${i},img,2400"></label></div>
      <div><div class="pv tall" id="bm-${i}" style="background-image:url('/${esc(b.imgMobile || b.img)}')"></div><label class="f">Imagem do celular (opcional, ex.: 1000 × 800)<input type="file" accept="image/*" data-bi="${i},imgMobile,1100"></label></div></div>
      <label class="f">Texto alternativo (descreva a imagem, para leitores de tela e Google)<input data-bf="${i},alt" value="${esc(b.alt)}" maxlength="300"></label>
      <label class="f">Link ao clicar (opcional: /locacoes.html, #contato ou https://…)<input data-bf="${i},link" value="${esc(b.link)}"></label>
      <div class="row"><label class="f">Mostrar a partir de (opcional)<input type="datetime-local" data-bf="${i},de" value="${toLocal(b.de)}"></label><label class="f">Mostrar até (opcional)<input type="datetime-local" data-bf="${i},ate" value="${toLocal(b.ate)}"></label></div>
      <label class="chk"><input type="checkbox" data-bf="${i},ativo" ${b.ativo !== false ? "checked" : ""}> Banner ativo</label></div>`;
    shell("Banners", "Aparecem no topo da página inicial. Com mais de um, viram um carrossel que troca sozinho. Sem nenhum banner ativo, a faixa some.", `${L.map(one).join("")}${L.length < 12 ? '<button class="btn" id="addb">+ Adicionar banner</button>' : ""}`, saveBar("Salvar banners"));
    $("#addb") && ($("#addb").onclick = () => { L.push({ img: "", imgMobile: "", alt: "", link: "", ativo: true, de: "", ate: "" }); markDirty(); bannersView(); dirty = true; $("#save").disabled = false; });
    $$("[data-mv]").forEach((b) => (b.onclick = () => { const [i, d] = b.dataset.mv.split(",").map(Number); [L[i], L[i + d]] = [L[i + d], L[i]]; bannersView(); dirty = true; $("#save").disabled = false; }));
    $$("[data-del]").forEach((b) => (b.onclick = () => { if (!confirm("Excluir este banner?")) return; L.splice(+b.dataset.del, 1); bannersView(); dirty = true; $("#save").disabled = false; }));
    $$("[data-bf]").forEach((el) => (el.onchange = el.oninput = () => {
      const [i, k] = el.dataset.bf.split(","); const b = L[+i];
      b[k] = el.type === "checkbox" ? el.checked : el.type === "datetime-local" ? (el.value ? new Date(el.value).toISOString() : "") : el.value; markDirty();
    }));
    $$("[data-bi]").forEach((el) => (el.onchange = async () => {
      const [i, k, max] = el.dataset.bi.split(","); const f = el.files[0]; if (!f) return;
      try { const r = await upload(f, "banner", +max); L[+i][k] = r.path; $((k === "img" ? "#bp-" : "#bm-") + i).style.backgroundImage = `url('${r.preview}')`; markDirty(); msg("Imagem enviada. Clique em Salvar banners.", "ok"); } catch (e) { msg(e.message, "err"); }
    }));
    $("#save").onclick = () => { if (L.some((b) => !b.img)) return msg("Todo banner precisa de uma imagem do computador.", "err"); saveSite(["banners"]); };
  }

  /* ---------- Seções da página inicial ---------- */
  function secoesView() {
    site.secoes = site.secoes || {};
    let list = site.secoes["index.html"] || SECOES.map(([id]) => ({ id, on: true }));
    SECOES.forEach(([id]) => { if (!list.some((x) => x.id === id)) list.push({ id, on: true }); });
    list = list.filter((x) => SECOES.some(([id]) => id === x.id)); site.secoes["index.html"] = list;
    const label = (id) => SECOES.find(([i]) => i === id)[1];
    shell("Página inicial", "Mostre, esconda e mude a ordem das seções. O topo (banner e apresentação) fica sempre no início.", `<div class="list">${list.map((x, i) => `<div class="item"><label class="chk" style="margin:0"><input type="checkbox" data-on="${i}" ${x.on !== false ? "checked" : ""}> </label><div class="t"><b>${label(x.id)}</b><small>${x.on !== false ? "Visível" : "Escondida"}</small></div><button class="btn alt sm" data-mv="${i},-1" ${i === 0 ? "disabled" : ""}>↑</button><button class="btn alt sm" data-mv="${i},1" ${i === list.length - 1 ? "disabled" : ""}>↓</button></div>`).join("")}</div>`, saveBar("Salvar página inicial"));
    $$("[data-on]").forEach((c) => (c.onchange = () => { list[+c.dataset.on].on = c.checked; secoesView(); dirty = true; $("#save").disabled = false; }));
    $$("[data-mv]").forEach((b) => (b.onclick = () => { const [i, d] = b.dataset.mv.split(",").map(Number); [list[i], list[i + d]] = [list[i + d], list[i]]; secoesView(); dirty = true; $("#save").disabled = false; }));
    $("#save").onclick = () => saveSite(["secoes"]);
  }

  /* ---------- Guia da Cidade ---------- */
  const clean = (g) => ({ ...g, atualizado: new Date().toLocaleDateString("pt-BR", { month: "long", year: "numeric" }), itens: g.itens.map(({ novo, ...c }) => c) });
  function guiaView() {
    if (editing !== null) return editView();
    const by = {};
    guia.itens.forEach((c, i) => (by[c.cat] = by[c.cat] || []).push([c, i]));
    const cats = guia.categorias.filter((c) => by[c]);
    shell("Guia da Cidade", "Cada estabelecimento tem o seu cartão e a sua página no site.", `<div class="card"><button class="btn" id="add">+ Adicionar estabelecimento</button>
      ${cats.map((cat) => `<div class="catname">${esc(cat)}</div><div class="list">${by[cat].map(([c, i]) => `<div class="item"><div class="thumb" style="${c.fachada ? `background-image:url('/${esc(c.fachada)}')` : ""}"></div><div class="t"><b>${esc(c.nome)}</b><small>${esc(c.end || "sem endereço")}</small></div>${c.pendente ? '<span class="pend">DADOS PENDENTES</span>' : ""}<button class="btn alt" data-e="${i}">Editar</button></div>`).join("")}</div>`).join("")}</div>`, saveBar("Salvar guia"));
    $("#add").onclick = () => { guia.itens.push({ slug: "", nome: "", cat: guia.categorias[1], end: "", tel: "", whats: false, insta: "", site: "", horario: "", descricao: "", servicos: [], obs: "", fonte: "", fachada: "", logo: "", novo: true }); editing = guia.itens.length - 1; render(); };
    $$("[data-e]").forEach((b) => (b.onclick = () => { editing = +b.dataset.e; render(); }));
    $("#save").onclick = () => persist("data/guia.json", clean(guia));
  }
  function imgField(c, key, label, max) {
    return `<div class="imgup"><div class="pv" id="pv-${key}" style="${c[key] ? `background-image:url('/${esc(c[key])}')` : ""}"></div>
      <div><b>${label}</b><small>JPG, PNG ou WebP. É reduzida automaticamente.</small><input type="file" accept="image/*" data-up="${key}" data-max="${max}"> ${c[key] ? `<button type="button" class="btn alt" data-rm="${key}">Remover</button>` : ""}</div></div>`;
  }
  function editView() {
    const c = guia.itens[editing];
    shell(c.novo ? "Novo estabelecimento" : esc(c.nome), "Preencha o que você sabe; o que ficar em branco não aparece no site.", `<div class="card">
      <div class="row"><label class="f">Nome<input data-k="nome" value="${esc(c.nome)}"></label>
      <label class="f">Categoria<select data-k="cat">${guia.categorias.map((x) => `<option ${x === c.cat ? "selected" : ""}>${esc(x)}</option>`).join("")}</select></label></div>
      ${imgField(c, "fachada", "Foto da fachada", 1600)}${imgField(c, "logo", "Logo (quadrada)", 400)}
      <div class="row"><label class="f">Endereço<input data-k="end" value="${esc(c.end)}"></label><label class="f">Telefone<input data-k="tel" value="${esc(c.tel)}" placeholder="(31) 3572-0000"></label></div>
      <label class="chk"><input type="checkbox" data-k="whats" ${c.whats ? "checked" : ""}> Este número tem WhatsApp</label>
      <div class="row"><label class="f">Instagram (sem @)<input data-k="insta" value="${esc(c.insta)}"></label><label class="f">Site<input data-k="site" value="${esc(c.site)}" placeholder="https://"></label></div>
      <label class="f">Horário de funcionamento<input data-k="horario" value="${esc(c.horario)}" placeholder="Seg a sex, 8h às 18h"></label>
      <label class="f">Descrição (sobre o comércio)<textarea data-k="descricao">${esc(c.descricao)}</textarea></label>
      <label class="f">Serviços e produtos (um por linha)<textarea data-k="servicos">${esc((c.servicos || []).join("\n"))}</textarea></label>
      <label class="f">Observação<input data-k="obs" value="${esc(c.obs)}"></label>
      <label class="f">Fonte das informações (link)<input data-k="fonte" value="${esc(c.fonte)}" placeholder="https://"></label>
      <label class="f">Endereço da página (automático)<input data-k="slug" value="${esc(c.slug)}" ${c.novo ? "" : "readonly"}></label>
      <p><button class="btn" id="done">Concluir</button> <button class="btn alt" id="cancel">Voltar</button> <button class="btn dng" id="del">Excluir</button></p></div>`, saveBar("Salvar guia"));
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
      try { const r = await upload(f, c.slug || c.nome || "imagem", +inp.dataset.max, k === "logo"); c[k] = r.path; $("#pv-" + k).style.backgroundImage = `url('${r.preview}')`; markDirty(); msg("Imagem enviada. Clique em Salvar guia para publicar.", "ok"); } catch (e) { msg(e.message, "err"); }
    }));
    $$("[data-rm]").forEach((b) => (b.onclick = () => { c[b.dataset.rm] = ""; dirty = true; editView(); $("#save").disabled = false; }));
    $("#done").onclick = () => { if (!c.nome.trim() || !c.slug) return msg("Informe o nome.", "err"); delete c.novo; editing = null; render(); };
    $("#cancel").onclick = () => { if (c.novo) guia.itens.pop(); editing = null; render(); };
    $("#del").onclick = () => { if (!confirm("Excluir " + (c.nome || "este item") + "?")) return; guia.itens.splice(editing, 1); editing = null; dirty = true; render(); };
    $("#save").onclick = () => { if (!c.nome.trim() || !c.slug) return msg("Informe o nome.", "err"); persist("data/guia.json", clean(guia)); };
  }

  /* ---------- Contatos e redes ---------- */
  function contatosView() {
    site.contacts = site.contacts || {};
    const c = site.contacts;
    shell("Contatos e redes", "Vale para todas as páginas (menu, rodapé e botões de WhatsApp). Em branco = usa o valor atual do site.", `<div class="card"><div class="row">${CF.map(([k, t, ph]) => `<label class="f">${t}<input data-c="${k}" value="${esc(c[k] || "")}" placeholder="${esc(ph)}"></label>`).join("")}</div></div>`, saveBar("Salvar contatos"));
    $$("[data-c]").forEach((i) => (i.oninput = () => { c[i.dataset.c] = i.value.trim(); markDirty(); }));
    $("#save").onclick = () => saveSite(["contacts"]);
  }

  /* ---------- Textos e imagens ---------- */
  function textosView() {
    shell("Textos e imagens", "Edite qualquer texto ou foto direto na página, como ela aparece para o visitante.", `<div class="card"><ol class="steps"><li>Abra a página abaixo.</li><li>Na barra preta do rodapé, clique em <b>Ativar edição</b>.</li><li>Clique em qualquer texto para mudar. Clique numa foto para trocar.</li><li>Clique em <b>Salvar alterações</b>.</li></ol>
      <div class="pages">${PAGES.map(([f, t]) => `<a href="/${f}"><span>${t}</span><small>${f}</small></a>`).join("")}</div></div>`);
  }

  /* ---------- Acessos (só o dono) ---------- */
  async function acessosView() {
    let lista; try { lista = (await api("/api/usuarios")).usuarios; } catch (e) { return shell("Acessos", "", `<p class="msg err">${esc(e.message)}</p>`); }
    shell("Acessos", "Crie um acesso para cada responsável: cada pessoa tem o seu usuário e a sua senha, e você pode tirar o acesso de alguém sem afetar os outros. Editores mexem no site, mas não gerenciam acessos.", `<div class="card"><h2>Pessoas com acesso</h2><div class="list">${lista.map((u) => `<div class="item"><div class="t"><b>${esc(u.nome)}</b><small>usuário: ${esc(u.login)} · ${u.role === "dono" ? "dono" : "editor"}</small></div>${u.login === me.login ? "" : `<button class="btn alt sm" data-rp="${esc(u.login)}">Nova senha</button><button class="btn dng sm" data-rm="${esc(u.login)}">Remover</button>`}</div>`).join("")}</div></div>
      <div class="card"><h2>Novo acesso de editor</h2><div class="row"><label class="f">Nome<input id="un"></label><label class="f">Usuário<input id="ul" autocapitalize="none" placeholder="ex.: maria"></label></div>
      <label class="f">Senha (mínimo 10 caracteres — passe para a pessoa e peça para trocar em “Minha senha”)<input id="up" type="text" autocomplete="off"></label><button class="btn" id="uc">Criar acesso</button> <span class="msg" id="msg"></span></div>`);
    const act = async (body, ok) => { try { await api("/api/usuarios", body); msg(ok, "ok"); setTimeout(acessosView, 600); } catch (e) { msg(e.message, "err"); } };
    $("#uc").onclick = () => act({ acao: "criar", nome: $("#un").value, login: $("#ul").value, senha: $("#up").value }, "Acesso criado.");
    $$("[data-rp]").forEach((b) => (b.onclick = () => { const s = prompt("Nova senha para " + b.dataset.rp + " (mínimo 10 caracteres):"); if (s) act({ acao: "senha", login: b.dataset.rp, senha: s }, "Senha trocada."); }));
    $$("[data-rm]").forEach((b) => (b.onclick = () => { if (confirm("Remover o acesso de " + b.dataset.rm + "?")) act({ acao: "remover", login: b.dataset.rm }, "Acesso removido."); }));
  }

  /* ---------- Minha senha ---------- */
  function senhaView() {
    shell("Minha senha", "Troque a sua senha quando quiser. Mínimo de 10 caracteres.", `<form class="card" id="pf" style="max-width:420px"><label class="f">Senha atual<input type="password" id="p0" required autocomplete="current-password"></label>
      <label class="f">Nova senha<input type="password" id="p1" required minlength="10" autocomplete="new-password"></label><label class="f">Repita a nova senha<input type="password" id="p2" required minlength="10" autocomplete="new-password"></label>
      <button class="btn">Trocar senha</button> <span class="msg" id="msg"></span></form>`);
    $("#pf").onsubmit = async (e) => {
      e.preventDefault();
      if ($("#p1").value !== $("#p2").value) return msg("As senhas novas não são iguais.", "err");
      try { await api("/api/senha", { atual: $("#p0").value, nova: $("#p1").value }); $("#pf").reset(); msg("Senha trocada.", "ok"); } catch (er) { msg(er.message, "err"); }
    };
  }

  function render() { ({ inicio: inicioView, aparencia: aparenciaView, banners: bannersView, secoes: secoesView, guia: guiaView, contatos: contatosView, textos: textosView, acessos: acessosView, senha: senhaView })[tab](); }

  (async () => {
    let info;
    try { info = await (await fetch("/api/me")).json(); } catch { app.innerHTML = '<p class="adm__load">Não foi possível falar com o servidor.</p>'; return; }
    if (!info.logado) return loginView(info);
    me = info.usuario;
    if (me.inicial) return setupView();
    try { [guia, site] = await Promise.all([api("/api/data?file=data/guia.json"), api("/api/data?file=data/site.json")]); }
    catch (e) { app.innerHTML = `<p class="adm__load">${esc(e.message)}</p>`; return; }
    guia.categorias = guia.categorias || []; guia.itens = guia.itens || [];
    window.addEventListener("beforeunload", (e) => { if (dirty) { e.preventDefault(); e.returnValue = ""; } });
    render();
  })();
})();
