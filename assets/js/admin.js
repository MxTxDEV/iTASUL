/* Painel de administração (/admin): guia da cidade, contatos e atalhos para editar as páginas. */
(function () {
  "use strict";
  const app = document.getElementById("app");
  const H = { "Content-Type": "application/json", "X-Requested-With": "itasul" };
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const api = async (url, body) => {
    const r = await fetch(url, body === undefined ? { headers: H } : { method: "POST", headers: H, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (r.status === 401 && url !== "/api/login") { location.reload(); }
    if (!r.ok) throw new Error(j.erro || "Erro " + r.status);
    return j;
  };
  const slugify = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\(.*?\)/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const PAGES = [["index.html", "Página inicial"], ["locacoes.html", "Itasul Locações"], ["ferramentas.html", "Ferramentas"], ["cacambas.html", "Caçambas"], ["munck.html", "Caminhão Munck"], ["map.html", "MAP Reciclagem"], ["mudas.html", "Mudas"], ["cuidados-mudas.html", "Mapa de cuidados"], ["portfolio.html", "Portfólio"], ["contatos.html", "Guia da Cidade"]];

  let guia, site, tab = "guia", editing = null, dirty = false, status = null;

  function resize(file, max, keepPng) {
    return new Promise((ok, fail) => {
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        const png = keepPng && file.type === "image/png";
        const url = c.toDataURL(png ? "image/png" : "image/jpeg", 0.85);
        ok({ url, b64: url.split(",")[1] });
      };
      img.onerror = () => fail(new Error("Não consegui abrir essa imagem."));
      img.src = URL.createObjectURL(file);
    });
  }

  function msg(text, kind) { status = text ? { text, kind } : null; const m = document.getElementById("msg"); if (m) { m.textContent = text || ""; m.className = "msg " + (kind || ""); } }

  /* ---------- login ---------- */
  function loginView(pronto) {
    app.innerHTML = `<form class="card login" id="lf">
      <h1>Grupo <span>Itasul</span> · Administração</h1><p class="sub">Entre com a senha de administrador.</p>
      ${pronto ? "" : '<div class="warn">O painel ainda não foi ativado na Vercel (faltam as variáveis ADMIN_PASSWORD e GITHUB_TOKEN). Veja o passo a passo no README.</div>'}
      <label class="f">Senha<input type="password" id="pw" autocomplete="current-password" autofocus required></label>
      <button class="btn" style="width:100%">Entrar</button><p class="msg err" id="msg"></p></form>`;
    document.getElementById("lf").onsubmit = async (e) => {
      e.preventDefault();
      try { await api("/api/login", { senha: document.getElementById("pw").value }); location.reload(); }
      catch (er) { msg(er.message, "err"); }
    };
  }

  /* ---------- painel ---------- */
  function shell(inner) {
    app.innerHTML = `<div class="adm__top"><b>Grupo <span>Itasul</span> · Administração</b><span><a href="/index.html" target="_blank">Ver site</a> <button id="out">Sair</button></span></div>
      <div class="adm__wrap"><div class="adm__tabs">${[["guia", "Guia da Cidade"], ["contatos", "Contatos do site"], ["paginas", "Editar páginas"]].map(([k, t]) => `<button data-t="${k}" class="${tab === k ? "on" : ""}">${t}</button>`).join("")}</div>${inner}</div>`;
    document.getElementById("out").onclick = async () => { await api("/api/logout", {}); location.href = "/"; };
    app.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => { if (dirty && !confirm("Há alterações não salvas. Sair desta aba mesmo assim?")) return; dirty = false; editing = null; tab = b.dataset.t; render(); }));
  }
  const saveBar = (label) => `<div class="savebar"><span class="msg" id="msg"></span><span><button class="btn" id="save">${label}</button></span></div>`;

  async function persist(file, content) {
    const b = document.getElementById("save"); b.disabled = true; msg("Salvando…");
    try { await api("/api/save", { file, content }); dirty = false; msg("Salvo! As mudanças aparecem no site em cerca de 1 minuto.", "ok"); }
    catch (e) { msg(e.message, "err"); } finally { b.disabled = false; }
  }

  function guiaView() {
    if (editing !== null) return editView();
    const by = {};
    guia.itens.forEach((c, i) => (by[c.cat] = by[c.cat] || []).push([c, i]));
    const cats = guia.categorias.filter((c) => by[c]);
    shell(`<div class="card"><h2>Guia da Cidade</h2><p class="sub">Clique em um estabelecimento para editar. Cada um tem a sua página no site.</p>
      <button class="btn" id="add">+ Adicionar estabelecimento</button>
      ${cats.map((cat) => `<div class="catname">${esc(cat)}</div><div class="list">${by[cat].map(([c, i]) => `<div class="item"><div class="thumb" style="${c.fachada ? `background-image:url('/${esc(c.fachada)}')` : ""}"></div><div class="t"><b>${esc(c.nome)}</b><small>${esc(c.end || "sem endereço")}</small></div>${c.pendente ? '<span class="pend">DADOS PENDENTES</span>' : ""}<button class="btn alt" data-e="${i}">Editar</button></div>`).join("")}</div>`).join("")}</div>${dirty ? saveBar("Salvar guia") : ""}`);
    document.getElementById("add").onclick = () => { guia.itens.push({ slug: "", nome: "", cat: guia.categorias[1], end: "", tel: "", whats: false, insta: "", site: "", horario: "", descricao: "", servicos: [], obs: "", fonte: "", fachada: "", logo: "", novo: true }); editing = guia.itens.length - 1; render(); };
    app.querySelectorAll("[data-e]").forEach((b) => (b.onclick = () => { editing = +b.dataset.e; render(); }));
    const s = document.getElementById("save"); if (s) s.onclick = () => persist("data/guia.json", clean(guia));
  }
  const clean = (g) => ({ ...g, atualizado: new Date().toLocaleDateString("pt-BR", { month: "long", year: "numeric" }), itens: g.itens.map(({ novo, ...c }) => c) });

  function imgField(c, key, label, max, round) {
    return `<div class="imgup"><div class="pv ${round ? "round" : ""}" id="pv-${key}" style="${c[key] ? `background-image:url('/${esc(c[key])}')` : ""}"></div>
      <div><b>${label}</b><small>JPG, PNG ou WebP. É reduzida automaticamente.</small><input type="file" accept="image/*" data-up="${key}" data-max="${max}"> ${c[key] ? `<button type="button" class="btn alt" data-rm="${key}">Remover</button>` : ""}</div></div>`;
  }

  function editView() {
    const c = guia.itens[editing];
    shell(`<div class="card"><h2>${c.novo ? "Novo estabelecimento" : esc(c.nome)}</h2><p class="sub">Preencha o que você sabe; o que ficar em branco não aparece no site.</p>
      <div class="row"><label class="f">Nome<input data-k="nome" value="${esc(c.nome)}"></label>
      <label class="f">Categoria<select data-k="cat">${guia.categorias.map((x) => `<option ${x === c.cat ? "selected" : ""}>${esc(x)}</option>`).join("")}</select></label></div>
      ${imgField(c, "fachada", "Foto da fachada", 1600)}${imgField(c, "logo", "Logo (quadrada)", 400, false)}
      <div class="row"><label class="f">Endereço<input data-k="end" value="${esc(c.end)}"></label><label class="f">Telefone<input data-k="tel" value="${esc(c.tel)}" placeholder="(31) 3572-0000"></label></div>
      <label class="chk"><input type="checkbox" data-k="whats" ${c.whats ? "checked" : ""}> Este número tem WhatsApp</label>
      <div class="row"><label class="f">Instagram (sem @)<input data-k="insta" value="${esc(c.insta)}"></label><label class="f">Site<input data-k="site" value="${esc(c.site)}" placeholder="https://"></label></div>
      <label class="f">Horário de funcionamento<input data-k="horario" value="${esc(c.horario)}" placeholder="Seg a sex, 8h às 18h"></label>
      <label class="f">Descrição (sobre o comércio)<textarea data-k="descricao">${esc(c.descricao)}</textarea></label>
      <label class="f">Serviços e produtos (um por linha)<textarea data-k="servicos">${esc((c.servicos || []).join("\n"))}</textarea></label>
      <label class="f">Observação<input data-k="obs" value="${esc(c.obs)}"></label>
      <label class="f">Fonte das informações (link)<input data-k="fonte" value="${esc(c.fonte)}" placeholder="https://"></label>
      <label class="f">Endereço da página (automático)<input data-k="slug" value="${esc(c.slug)}" ${c.novo ? "" : "readonly"}></label>
      <p><button class="btn" id="done">Concluir</button> <button class="btn alt" id="cancel">Voltar</button> <button class="btn dng" id="del">Excluir</button></p></div>${saveBar("Salvar guia")}`);
    app.querySelectorAll("[data-k]").forEach((el) => {
      el.oninput = el.onchange = () => {
        const k = el.dataset.k;
        c[k] = el.type === "checkbox" ? el.checked : k === "servicos" ? el.value.split("\n").map((x) => x.trim()).filter(Boolean) : el.value;
        if (c.pendente && ["end", "tel"].includes(k) && el.value) delete c.pendente;
        if (k === "nome" && c.novo) { c.slug = slugify(c.nome); app.querySelector('[data-k="slug"]').value = c.slug; }
        dirty = true;
      };
    });
    app.querySelectorAll("[data-up]").forEach((inp) => (inp.onchange = async () => {
      const f = inp.files[0]; if (!f) return; const k = inp.dataset.up;
      try {
        msg("Enviando imagem…");
        const r = await resize(f, +inp.dataset.max, k === "logo");
        document.getElementById("pv-" + k).style.backgroundImage = `url('${r.url}')`;
        const j = await api("/api/upload", { nome: c.slug || c.nome || "imagem", dados: r.b64 });
        c[k] = j.path; dirty = true; msg("Imagem enviada. Clique em Salvar guia para publicar.", "ok");
      } catch (e) { msg(e.message, "err"); }
    }));
    app.querySelectorAll("[data-rm]").forEach((b) => (b.onclick = () => { c[b.dataset.rm] = ""; dirty = true; editView(); }));
    document.getElementById("done").onclick = () => { if (!c.nome.trim() || !c.slug) return msg("Informe o nome.", "err"); delete c.novo; editing = null; render(); };
    document.getElementById("cancel").onclick = () => { if (c.novo) guia.itens.pop(); editing = null; render(); };
    document.getElementById("del").onclick = () => { if (!confirm("Excluir " + (c.nome || "este item") + "?")) return; guia.itens.splice(editing, 1); editing = null; dirty = true; render(); };
    document.getElementById("save").onclick = () => { if (!c.nome.trim() || !c.slug) return msg("Informe o nome.", "err"); persist("data/guia.json", clean(guia)); };
  }

  const CF = [["whatsapp", "WhatsApp do Grupo/Itasul (só números, com 55 e DDD)", "5531971078138"], ["whatsappDisplay", "WhatsApp como aparece escrito", "(31) 97107-8138"], ["mapWhatsapp", "WhatsApp da MAP Reciclagem (só números)", "5531990135873"], ["mapWhatsappDisplay", "WhatsApp da MAP como aparece escrito", "(31) 99013-5873"], ["phone", "Telefone fixo (só números, com 55 e DDD)", "553135721440"], ["phoneDisplay", "Telefone fixo como aparece escrito", "(31) 3572-1440"], ["hours", "Horário de atendimento", "7h às 17h"], ["email", "E-mail (aparece no site quando preenchido)", "contato@grupoitasul.com.br"]];
  function contatosView() {
    const c = site.contacts || {};
    shell(`<div class="card"><h2>Contatos do site</h2><p class="sub">Vale para todas as páginas (menu, rodapé, botões de WhatsApp). Em branco = usa o valor atual do site.</p>
      <div class="row">${CF.map(([k, t, ph]) => `<label class="f">${t}<input data-c="${k}" value="${esc(c[k] || "")}" placeholder="${esc(ph)}"></label>`).join("")}</div></div>${saveBar("Salvar contatos")}`);
    app.querySelectorAll("[data-c]").forEach((i) => (i.oninput = () => { site.contacts = site.contacts || {}; site.contacts[i.dataset.c] = i.value.trim(); }));
    document.getElementById("save").onclick = () => persist("data/site.json", site);
  }
  function paginasView() {
    shell(`<div class="card"><h2>Editar páginas</h2><p class="sub">Abra a página e use a barra preta no rodapé dela: <b>Ativar edição</b>, clique no texto para mudar, clique numa imagem para trocar, depois <b>Salvar alterações</b>.</p>
      <div class="pages">${PAGES.map(([f, t]) => `<a href="/${f}"><span>${t}</span><small>${f}</small></a>`).join("")}</div></div>`);
  }
  function render() { ({ guia: guiaView, contatos: contatosView, paginas: paginasView })[tab](); }

  (async () => {
    let me;
    try { me = await (await fetch("/api/me")).json(); } catch { app.innerHTML = '<p class="adm__load">Não foi possível falar com o servidor.</p>'; return; }
    if (!me.logado) return loginView(me.pronto);
    try { [guia, site] = await Promise.all([api("/api/data?file=data/guia.json"), api("/api/data?file=data/site.json")]); }
    catch (e) { app.innerHTML = `<p class="adm__load">${esc(e.message)}</p>`; return; }
    guia.categorias = guia.categorias || []; guia.itens = guia.itens || [];
    window.addEventListener("beforeunload", (e) => { if (dirty) { e.preventDefault(); e.returnValue = ""; } });
    render();
  })();
})();
