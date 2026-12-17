/* =========================================================
   GUIA DE CONTATOS — lista com busca/filtro (contatos.html) e página de cada estabelecimento
   Os dados vêm de data/guia.json (editável pelo painel /admin).
   ========================================================= */
(function () {
  "use strict";
  const ICON = {
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>',
    wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.5A8.4 8.4 0 1 1 21 11.5z"/></svg>',
    insta: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/></svg>',
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    globe: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  };
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const digits = (t) => String(t || "").replace(/\D/g, "");
  const norm = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const safeImg = (p) => (/^(assets|data)\/[\w\-./]+$/.test(p || "") ? "/" + p : "");
  const initials = (n) => n.replace(/\(.*?\)/g, "").split(/\s+/).filter((w) => w.length > 2 || /^[A-Z]/.test(w)).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "?";
  const mapUrl = (c) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${c.nome}, ${c.end || ""}, Itatiaiuçu - MG`)}`;
  const catIndex = (data, cat) => Math.max(0, data.categorias.indexOf(cat)) % 9;
  const slugUrl = (c) => `/guia/${c.slug}`;

  function logo(c, big) {
    const src = safeImg(c.logo);
    return `<span class="glogo${big ? " glogo--big" : ""}">${src ? `<img src="${esc(src)}" alt="Logo ${esc(c.nome)}" loading="lazy">` : `<b>${esc(initials(c.nome))}</b>`}</span>`;
  }

  function card(c, data) {
    const src = safeImg(c.fachada);
    return `<a class="hcard" href="${slugUrl(c)}">
      <div class="hcard__img hcard__img--c${catIndex(data, c.cat)}"${src ? ` style="background-image:url('${esc(src)}')"` : ""}>
        <span class="hcard__cat">${esc(c.cat)}</span>
      </div>
      ${logo(c)}
      <div class="hcard__body">
        <h3>${esc(c.nome)}</h3>
        ${c.end ? `<p class="hcard__end">${ICON.pin}${esc(c.end)}</p>` : `<p class="hcard__end hcard__end--pending">Dados em atualização</p>`}
        <span class="hcard__more">Ver detalhes ${ICON.arrow}</span>
      </div>
    </a>`;
  }

  function lista(data) {
    const list = document.getElementById("guiaLista");
    const search = document.getElementById("guiaBusca");
    const chipsBox = document.getElementById("guiaCategorias");
    const count = document.getElementById("guiaTotal");
    const empty = document.getElementById("guiaVazio");
    document.querySelectorAll("[data-guia-atualizado]").forEach((el) => (el.textContent = data.atualizado));
    const cats = data.categorias.filter((c) => data.itens.some((i) => i.cat === c));
    let active = "Todos";
    chipsBox.innerHTML = ["Todos", ...cats].map((c) => `<button class="filter${c === active ? " active" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
    chipsBox.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      active = b.dataset.cat;
      chipsBox.querySelectorAll("button").forEach((x) => x.classList.toggle("active", x === b));
      render();
    });
    search.addEventListener("input", render);
    function render() {
      const q = norm(search.value.trim());
      const items = data.itens.filter((c) => (active === "Todos" || c.cat === active) && (!q || norm(`${c.nome} ${c.cat} ${c.end}`).includes(q)));
      list.innerHTML = items.map((c) => card(c, data)).join("");
      count.textContent = `${items.length} ${items.length === 1 ? "contato" : "contatos"}`;
      empty.hidden = items.length > 0;
    }
    render();
  }

  function detalhe(data) {
    const root = document.getElementById("estab");
    const slug = (location.pathname.match(/\/guia\/([a-z0-9-]+)/) || new URLSearchParams(location.search).get("s") && [0, new URLSearchParams(location.search).get("s")] || [])[1];
    const c = data.itens.find((i) => i.slug === slug);
    if (!c) {
      root.innerHTML = `<div class="container estab__nf"><h1>Estabelecimento não encontrado</h1><p>Esta página não existe mais ou o endereço está errado.</p><a class="btn btn--primary" href="/contatos.html">Voltar ao Guia da Cidade</a></div>`;
      return;
    }
    document.title = `${c.nome} em Itatiaiuçu | Guia da Cidade | Grupo Itasul`;
    const crumb = document.getElementById("estabCrumb");
    if (crumb) crumb.textContent = c.nome;
    const d = digits(c.tel);
    const mobile = d.length === 11 && d[2] === "9";
    const acts = [];
    if (c.tel) acts.push(`<a class="btn btn--primary" href="tel:+55${d}">${ICON.phone}Ligar ${esc(c.tel)}</a>`);
    if (c.tel && (c.whats || mobile)) acts.push(`<a class="btn btn--wa" href="https://wa.me/55${d}" target="_blank" rel="noopener">${ICON.wa}WhatsApp</a>`);
    if (c.insta) acts.push(`<a class="btn btn--ghost-dark" href="https://www.instagram.com/${esc(c.insta)}/" target="_blank" rel="noopener">${ICON.insta}@${esc(c.insta)}</a>`);
    if (c.site && /^https?:\/\//.test(c.site)) acts.push(`<a class="btn btn--ghost-dark" href="${esc(c.site)}" target="_blank" rel="noopener">${ICON.globe}Site</a>`);
    const info = [
      c.end && `<li>${ICON.pin}<div><b>Endereço</b>${esc(c.end)}</div></li>`,
      c.tel && `<li>${ICON.phone}<div><b>Telefone</b>${esc(c.tel)}</div></li>`,
      c.horario && `<li>${ICON.clock}<div><b>Horário</b>${esc(c.horario)}</div></li>`,
    ].filter(Boolean).join("");
    const serv = (c.servicos || []).filter(Boolean);
    const src = safeImg(c.fachada);
    root.innerHTML = `
      <section class="estab__hero estab__hero--c${catIndex(data, c.cat)}"${src ? ` style="background-image:linear-gradient(180deg,rgba(0,0,0,.15),rgba(0,0,0,.55)),url('${esc(src)}')"` : ""}>
        <div class="container"><nav class="breadcrumb" aria-label="Você está em"><a href="/index.html">Grupo Itasul</a>/<a href="/contatos.html">Guia da Cidade</a>/<span>${esc(c.nome)}</span></nav></div>
      </section>
      <section class="estab__main">
        <div class="container estab__grid">
          <div class="estab__head">
            ${logo(c, true)}
            <span class="estab__cat">${esc(c.cat)}</span>
            <h1>${esc(c.nome)}</h1>
            <p class="estab__city">Itatiaiuçu – MG</p>
          </div>
          <div class="estab__col">
            ${c.descricao ? `<h2>Sobre</h2><p class="estab__desc">${esc(c.descricao).replace(/\n/g, "<br>")}</p>` : ""}
            ${serv.length ? `<h2>Serviços e produtos</h2><ul class="estab__tags">${serv.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>` : ""}
            ${c.obs ? `<p class="estab__obs">${esc(c.obs)}</p>` : ""}
            ${!c.descricao && !serv.length ? `<p class="estab__desc estab__desc--pending">Os detalhes deste estabelecimento estão sendo atualizados. Para corrigir ou completar, fale com a gente.</p>` : ""}
          </div>
          <aside class="estab__side">
            <h2>Contato</h2>
            ${info ? `<ul class="estab__info">${info}</ul>` : `<p class="estab__desc--pending">Endereço e telefone em atualização.</p>`}
            <div class="estab__acts">${acts.join("")}</div>
            <a class="estab__map" href="${mapUrl(c)}" target="_blank" rel="noopener">${ICON.pin}Ver no Google Maps</a>
            <div class="estab__foot">
              ${c.fonte ? `<a href="${esc(c.fonte)}" target="_blank" rel="noopener nofollow">Fonte das informações</a>` : ""}
              <a href="#" data-wa="Quero corrigir/atualizar os dados de ${esc(c.nome)} no Guia da Cidade.">Corrigir dados</a>
            </div>
          </aside>
        </div>
        <div class="container estab__back"><a href="/contatos.html">← Voltar ao Guia da Cidade</a></div>
      </section>`;
    // botões com data-wa criados depois do main.js: monta o link do WhatsApp do grupo
    document.querySelectorAll("#estab [data-wa]").forEach((a) => {
      a.href = `https://wa.me/${window.__waNumber || "5531971078138"}?text=${encodeURIComponent("Olá, Grupo Itasul! " + a.dataset.wa)}`;
      a.target = "_blank"; a.rel = "noopener";
    });
  }

  const isList = !!document.getElementById("guiaLista");
  const isDetail = !!document.getElementById("estab");
  if (!isList && !isDetail) return;
  fetch("/data/guia.json", { cache: "no-cache" })
    .then((r) => r.json())
    .then((data) => (isList ? lista(data) : detalhe(data)))
    .catch(() => {
      const box = document.getElementById(isList ? "guiaLista" : "estab");
      box.innerHTML = '<p class="guia-empty">Não foi possível carregar o guia agora. Tente novamente em instantes.</p>';
    });
})();
