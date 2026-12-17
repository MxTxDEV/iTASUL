/* =========================================================
   GRUPO ITASUL — Scripts do site
   ========================================================= */

/* ▼▼▼ CONFIGURAÇÃO — troque pelo número real (DDI + DDD + número, só dígitos) ▼▼▼ */
let WHATSAPP_NUMBER = "5531971078138";           // WhatsApp do Grupo (DDI + DDD + número); cada botão abre com a mensagem do serviço
let WHATSAPP_DISPLAY = "(31) 97107-8138";        // WhatsApp como aparece escrito no site
let WHATSAPP_MAP_NUMBER = "5531990135873";       // WhatsApp da MAP Reciclagem (páginas verdes: MAP e mudas)
let WHATSAPP_MAP_DISPLAY = "(31) 99013-5873";
let WHATSAPP_LINK = "";                          // opcional: link curto (ex.: wa.link). Se preencher, ele substitui as mensagens prontas
let HOURS = "7h às 17h";                         // horário de atendimento
let PHONE_NUMBER = "553135721440";               // telefone fixo, para o link de ligar
let PHONE_DISPLAY = "(31) 3572-1440";            // telefone como aparece escrito no site
let EMAIL = "";                                  // e-mail ainda não informado: some do site enquanto estiver vazio
const WHATSAPP_MSG = "Olá, Grupo Itasul! Vim pelo site e gostaria de um orçamento.";
/* O telefone, o WhatsApp e o e-mail de TODAS as páginas (menu, rodapé, contato e portfólio)
   são preenchidos a partir das linhas acima: basta trocar aqui. */
/* ▲▲▲ ------------------------------------------------------------------- ▲▲▲ */

(function () {
  "use strict";
  document.documentElement.classList.remove("no-js");

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const isMap = document.body.classList.contains("theme-map");
  let waNumber, waDisplay;
  const waName = isMap ? "MAP Reciclagem" : "Grupo Itasul";
  const waLink = (msg) => (!isMap && WHATSAPP_LINK) || `https://wa.me/${waNumber}?text=${encodeURIComponent(msg)}`;

  /* ---------- Links do WhatsApp e contatos (reaplicado quando o painel altera os dados) ---------- */
  function applyContacts() {
  waNumber = isMap ? WHATSAPP_MAP_NUMBER : WHATSAPP_NUMBER;
  waDisplay = isMap ? WHATSAPP_MAP_DISPLAY : WHATSAPP_DISPLAY;
  window.__waNumber = waNumber;
  $$(".js-whatsapp").forEach((a) => (a.href = waLink(isMap ? `Olá, ${waName}! Vim pelo site e gostaria de falar com vocês.` : WHATSAPP_MSG)));
  // Botões com mensagem própria, ex.: data-wa="Quero alugar uma Betoneira"
  $$("[data-wa]").forEach((a) => {
    a.href = waLink(`Olá, ${waName}! Vim pelo site. ${a.dataset.wa}`);
    a.target = "_blank";
    a.rel = "noopener";
  });

  /* ---------- Contatos: preenchidos a partir da configuração do topo do arquivo ---------- */
  $$('[data-contact="phone"]').forEach((el) => {
    el.textContent = PHONE_DISPLAY;
    if (el.tagName === "A") el.href = `tel:+${PHONE_NUMBER}`;
  });
  $$('[data-contact="whatsapp"]').forEach((el) => {
    el.textContent = waDisplay;
    if (el.tagName === "A") { el.href = waLink(isMap ? `Olá, ${waName}! Vim pelo site e gostaria de falar com vocês.` : WHATSAPP_MSG); el.target = "_blank"; el.rel = "noopener"; }
  });
  // WhatsApp da MAP Reciclagem em páginas que não são verdes (ex.: portfólio)
  const mapLink = (msg) => `https://wa.me/${WHATSAPP_MAP_NUMBER}?text=${encodeURIComponent(msg)}`;
  $$("[data-wa-map]").forEach((a) => {
    a.href = mapLink(`Olá, MAP Reciclagem! Vim pelo site. ${a.dataset.waMap}`);
    a.target = "_blank";
    a.rel = "noopener";
  });
  $$('[data-contact="whatsapp-map"]').forEach((el) => {
    el.textContent = WHATSAPP_MAP_DISPLAY;
    if (el.tagName === "A") { el.href = mapLink("Olá, MAP Reciclagem! Vim pelo site e gostaria de falar com vocês."); el.target = "_blank"; el.rel = "noopener"; }
  });
  $$('[data-contact="hours"]').forEach((el) => (el.textContent = HOURS));
  document.documentElement.classList.toggle("email-pending", !EMAIL);
  $$('[data-contact="email"]').forEach((el) => {
    if (!EMAIL) return;
    el.textContent = EMAIL;
    if (el.tagName === "A") el.href = `mailto:${EMAIL}`;
  });
  // Enquanto o WhatsApp for o número de exemplo (55 + zeros), o portfólio esconde o telefone e os
  // botões de WhatsApp (.pf-needs-phone = telefone, .pf-needs-wa = WhatsApp), para nunca mostrar um contato falso a um cliente.
  document.documentElement.classList.toggle("phone-pending", /^\d{2}0{5,}/.test(PHONE_NUMBER));
  document.documentElement.classList.toggle("wa-pending", !WHATSAPP_LINK && /^\d{2}0{5,}/.test(WHATSAPP_NUMBER));
  }
  applyContacts();

  /* ---------- Imagens: carrega cada foto e só troca o fundo se ela existir ---------- */
  $$("[data-img]").forEach((el) => {
    const src = el.dataset.img;
    const img = new Image();
    img.onload = () => {
      el.style.backgroundImage = `url("${src}")`;
      el.classList.add("is-loaded");
    };
    img.src = src;
  });

  /* ---------- Cabeçalho ao rolar ---------- */
  const header = $("#header");
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 40);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Aviso "Role para baixo" no topo de cada página ---------- */
  // Mostra uma seta animada no fim da primeira tela para o visitante saber que há mais conteúdo.
  // Clicar leva à próxima seção; ao rolar a página, o aviso some.
  const heroEl = $(".hero, .page-hero, .pf-hero");
  if (heroEl) {
    const cue = document.createElement("a");
    cue.className = "scroll-cue";
    cue.href = "#";
    cue.setAttribute("aria-label", "Role para baixo para ver mais informações");
    cue.innerHTML =
      '<span class="scroll-cue__text">Role para baixo</span>' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
    cue.addEventListener("click", (e) => {
      e.preventDefault();
      const next = heroEl.nextElementSibling;
      const top = next ? next.getBoundingClientRect().top + window.scrollY - 40 : window.innerHeight;
      window.scrollTo({ top, behavior: "smooth" });
    });
    const facts = $(".pf-facts", heroEl);
    if (facts) {            // capa do portfólio: o aviso fica entre o texto e a faixa de dados
      cue.classList.add("scroll-cue--flow");
      heroEl.insertBefore(cue, facts);
    } else {
      heroEl.appendChild(cue);
    }
    const hideCue = () => cue.classList.toggle("is-hidden", window.scrollY > 80);
    hideCue();
    window.addEventListener("scroll", hideCue, { passive: true });
  }

  /* ---------- Menu mobile ---------- */
  const toggle = $("#navToggle");
  const setMenu = (open) => {
    document.body.classList.toggle("nav-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  };
  toggle.addEventListener("click", () => setMenu(!document.body.classList.contains("nav-open")));
  $$("#nav a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));

  /* ---------- Link ativo conforme a seção visível ---------- */
  // Links com #âncora acendem quando a seção correspondente está no meio da tela.
  // Quando nenhuma seção com link está visível, volta o link da própria página
  // (o que tem aria-current), se houver; na página inicial, mantém o último.
  const links = $$(".nav__link");
  const hashLinks = links.filter((l) => l.getAttribute("href").startsWith("#"));
  const pageLink = links.find((l) => l.getAttribute("aria-current") === "page");
  let current = null;
  const paint = () => {
    const target = hashLinks.find((l) => l.getAttribute("href") === `#${current}`) || pageLink;
    if (target) links.forEach((l) => l.classList.toggle("active", l === target));
  };
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) current = entry.target.id;
        else if (current === entry.target.id) current = null;
      });
      paint();
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  hashLinks.forEach((l) => {
    const section = $(l.getAttribute("href"));
    if (section) sectionObserver.observe(section);
  });

  /* ---------- Animação de entrada ---------- */
  const revealObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.12 }
  );
  $$(".reveal").forEach((el, i) => {
    el.style.transitionDelay = `${(i % 3) * 90}ms`;
    revealObserver.observe(el);
  });

  /* ---------- Contadores ---------- */
  const countObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = +el.dataset.count;
        const suffix = el.dataset.suffix || "";
        const duration = 1800;
        const start = performance.now();
        const tick = (now) => {
          const p = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * eased).toLocaleString("pt-BR") + suffix;
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        obs.unobserve(el);
      });
    },
    { threshold: 0.5 }
  );
  $$("[data-count]").forEach((el) => countObserver.observe(el));

  /* ---------- Galeria (lightbox) ---------- */
  const lightbox = $("#lightbox");
  const lightboxImg = lightbox && $("img", lightbox);
  if (lightbox) {
    const closeLightbox = () => (lightbox.hidden = true);
    $$(".gallery__item, [data-zoom]").forEach((item) =>
      item.addEventListener("click", () => {
        if (!item.classList.contains("is-loaded")) return;
        lightboxImg.src = item.dataset.img;
        lightbox.hidden = false;
      })
    );
    // fotos do portfólio (<img> comum, que também imprimem no PDF)
    $$("img[data-zoom]").forEach((img) => {
      img.tabIndex = 0;
      const open = () => {
        lightboxImg.src = img.currentSrc || img.src;
        lightboxImg.alt = img.alt;
        lightbox.hidden = false;
      };
      img.addEventListener("click", open);
      img.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); }
      });
    });
    lightbox.addEventListener("click", (e) => e.target !== lightboxImg && closeLightbox());
    document.addEventListener("keydown", (e) => e.key === "Escape" && closeLightbox());
  }

  /* ---------- Portfólio: compartilhar e copiar o link ---------- */
  const shareBtn = $("#pfShare");
  const copyBtn = $("#pfCopy");
  const toast = $("#pfToast");
  const say = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("is-on");
    clearTimeout(say.t);
    say.t = setTimeout(() => toast.classList.remove("is-on"), 2600);
  };
  const pageUrl = () => location.href.split("#")[0];
  if (shareBtn) {
    shareBtn.addEventListener("click", async () => {
      const data = { title: "Portfólio | Grupo Itasul", text: "Conheça o portfólio do Grupo Itasul:", url: pageUrl() };
      if (navigator.share) {
        try { await navigator.share(data); } catch (e) { /* a pessoa cancelou */ }
      } else {
        window.open(`https://wa.me/?text=${encodeURIComponent(`${data.text} ${data.url}`)}`, "_blank", "noopener");
      }
    });
  }
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(pageUrl());
        say("Link copiado!");
      } catch (e) {
        window.prompt("Copie o link:", pageUrl());
      }
    });
  }

  /* ---------- Filtro do catálogo de ferramentas ---------- */
  const filters = $$(".filter");
  filters.forEach((btn) =>
    btn.addEventListener("click", () => {
      const cat = btn.dataset.filter;
      filters.forEach((b) => b.classList.toggle("active", b === btn));
      $$(".tool").forEach((tool) => {
        tool.hidden = cat !== "todos" && !tool.dataset.cat.split(" ").includes(cat);
      });
    })
  );

  /* ---------- "Solicitar orçamento" do serviço já preenche o formulário ---------- */
  const serviceSelect = $("#serviceSelect");
  if (serviceSelect) {
    $$("[data-service]").forEach((a) =>
      a.addEventListener("click", () => (serviceSelect.value = a.dataset.service))
    );
  }

  /* ---------- Formulário → WhatsApp ---------- */
  const form = $("#contactForm");
  const feedback = $("#formFeedback");
  if (form) form.addEventListener("submit", (e) => {
    e.preventDefault();
    let valid = true;
    $$("[required]", form).forEach((field) => {
      const ok = field.value.trim() !== "";
      field.classList.toggle("is-invalid", !ok);
      if (!ok) valid = false;
    });
    if (!valid) {
      feedback.textContent = "Preencha os campos obrigatórios: nome, telefone e serviço.";
      return;
    }
    const d = Object.fromEntries(new FormData(form));
    const msg = [
      "Olá, Grupo Itasul! Gostaria de um orçamento.",
      "",
      `*Nome:* ${d.nome}`,
      `*Telefone:* ${d.telefone}`,
      `*Serviço:* ${d.servico}`,
      d.endereco && `*Endereço da obra:* ${d.endereco}`,
      d.mensagem && `*Mensagem:* ${d.mensagem}`,
    ].filter(Boolean).join("\n");
    feedback.textContent = "Abrindo o WhatsApp…";
    window.open(waLink(msg), "_blank", "noopener");
    form.reset();
  });
  if (form) $$("input, select, textarea", form).forEach((f) =>
    f.addEventListener("input", () => f.classList.remove("is-invalid"))
  );


  /* ---------- Edições feitas no painel de administração (data/site.json) ---------- */
  // Textos e imagens são identificados pelo conteúdo original, então continuam valendo
  // mesmo que a ordem da página mude. Tudo é lido de data/site.json; se não existir, nada muda.
  const TEXT_SEL = "h1,h2,h3,h4,h5,h6,p,li,span,a,strong,em,small,label,button,figcaption,td,th,dt,dd,blockquote";
  const INLINE = new Set(["STRONG", "EM", "B", "I", "BR", "SMALL", "U"]);
  const hash = (str) => { let h = 5381; for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
  const pageName = location.pathname.startsWith("/guia/") ? "estabelecimento.html" : (location.pathname.split("/").pop() || "index.html").replace(/^admin$/, "admin.html");
  function cleanHtml(html) {
    const box = document.createElement("div");
    box.innerHTML = html;
    (function walk(node) {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) return;
        if (n.nodeType !== 1) return n.remove();
        if (!INLINE.has(n.tagName)) { while (n.firstChild) node.insertBefore(n.firstChild, n); n.remove(); return; }
        [...n.attributes].forEach((a) => n.removeAttribute(a.name));
        walk(n);
      });
    })(box);
    return box.innerHTML.trim();
  }
  window.ItasulCleanHtml = cleanHtml;
  // Marca cada bloco de texto editável com uma chave (conteúdo original + posição entre iguais)
  const textTargets = [];
  window.ItasulOrig = new Map();
  const seenKeys = {};
  $$(TEXT_SEL).forEach((el) => {
    if (el.closest("script,style,svg,[data-contact],[data-no-edit],.scroll-cue,#adminBar")) return;
    if ([...el.children].some((c) => !INLINE.has(c.tagName))) return;   // só blocos "folha"
    const html = el.innerHTML.trim();
    if (!html || !/[A-Za-zÀ-ú0-9]/.test(el.textContent)) return;
    const scope = el.closest(".header,.footer") ? "*" : pageName;
    const base = scope + "|" + hash(html);
    const n = (seenKeys[base] = (seenKeys[base] || 0) + 1) - 1;
    el.dataset.ek = base + "|" + n;
    window.ItasulOrig.set(el, html);
    textTargets.push(el);
  });
  $$("img[src]").forEach((el) => { if (!el.closest("#adminBar")) el.dataset.ik = el.getAttribute("src"); });
  $$("[data-img]").forEach((el) => { el.dataset.ik = el.dataset.img; });
  window.ItasulKeys = { pageName };

  function applySite(data) {
    window.ItasulSite = data || {};
    if (!data) return;
    const c = data.contacts || {};
    const set = (v, cur) => (typeof v === "string" && v.trim() ? v.trim() : cur);
    WHATSAPP_NUMBER = set(c.whatsapp, WHATSAPP_NUMBER).replace(/\D/g, "");
    WHATSAPP_DISPLAY = set(c.whatsappDisplay, WHATSAPP_DISPLAY);
    WHATSAPP_MAP_NUMBER = set(c.mapWhatsapp, WHATSAPP_MAP_NUMBER).replace(/\D/g, "");
    WHATSAPP_MAP_DISPLAY = set(c.mapWhatsappDisplay, WHATSAPP_MAP_DISPLAY);
    HOURS = set(c.hours, HOURS);
    PHONE_NUMBER = set(c.phone, PHONE_NUMBER).replace(/\D/g, "");
    PHONE_DISPLAY = set(c.phoneDisplay, PHONE_DISPLAY);
    EMAIL = set(c.email, EMAIL);
    applyContacts();
    const texts = data.texts || {};
    textTargets.forEach((el) => {
      const t = texts[el.dataset.ek];
      if (typeof t === "string") el.innerHTML = cleanHtml(t);
    });
    applyTheme(data.theme);
    applySections(data.secoes);
    applyBanners(data.banners, data.carrossel);
    applySocial(c);
    applyAviso(data.aviso);
    applyRodape(data.rodape);
    const imgs = data.imgs || {};
    $$("[data-ik]").forEach((el) => {
      const v = imgs[el.dataset.ik];
      if (!v || !/^(assets|data)\/[\w\-./]+$/.test(v)) return;
      if (el.tagName === "IMG") { el.removeAttribute("srcset"); el.src = v; }
      else { el.dataset.img = v; el.style.backgroundImage = `url("${v}")`; el.classList.add("is-loaded"); }
    });
  }

  /* ---- tema (cores), banners, seções da página inicial e redes sociais ---- */
  const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const shade = (h, k) => "#" + hexRgb(h).map((v) => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))).toString(16).padStart(2, "0")).join("");
  function applyTheme(t) {
    if (!t) return;
    const set = (el, red, dark, light) => { el.style.setProperty("--red", red); el.style.setProperty("--red-dark", dark); el.style.setProperty("--red-light", light); el.style.setProperty("--red-rgb", hexRgb(red).join(", ")); };
    const root = document.documentElement;
    if (t.red) set(root, t.red, shade(t.red, -0.22), shade(t.red, 0.25));
    if (t.green) {
      root.style.setProperty("--green", t.green); root.style.setProperty("--green-dark", shade(t.green, -0.22));
      if (isMap) set(document.body, t.green, shade(t.green, -0.22), shade(t.green, 0.3));
    }
  }
  window.ItasulApplyTheme = applyTheme;
  function applySections(all) {
    const list = all && all[pageName];
    if (!list || !list.length) return;
    const main = document.getElementById("conteudo"); if (!main) return;
    const key = (el) => el.id || el.classList[0];
    const els = {}; [...main.children].filter((e) => e.tagName === "SECTION").forEach((e) => (els[key(e)] = e));
    let anchor = main.querySelector(".hero, .page-hero") || null;
    list.forEach((x) => {
      const el = els[x.id]; if (!el) return;
      el.hidden = x.on === false;
      if (anchor) { anchor.after(el); anchor = el; }
    });
  }
  function applySocial(c) {
    [["Instagram", c.instagram], ["Facebook", c.facebook]].forEach(([n, url]) => $$(`.social a[aria-label="${n}"]`).forEach((a) => {
      if (url) { a.href = url; a.target = "_blank"; a.rel = "noopener"; a.hidden = false; } else if (c.instagram !== undefined || c.facebook !== undefined) a.hidden = true;
    }));
  }
  let bannerTimer = null;
  function applyBanners(list, cfg) {
    cfg = cfg || {};
    const every = Math.min(30, Math.max(2, Number(cfg.intervalo) || 6)) * 1000;
    if (!Array.isArray(list)) return; // sem configuração: fica o banner que já está no HTML
    const now = Date.now();
    const on = list.filter((b) => b.ativo !== false && (!b.de || Date.parse(b.de) <= now) && (!b.ate || Date.parse(b.ate) >= now));
    let sec = document.getElementById("promocao");
    if (!on.length) { if (sec) sec.remove(); return; }
    if (!sec) {
      const hero = $(".hero"); if (!hero) return;
      sec = document.createElement("section"); sec.className = "promo-banner"; sec.id = "promocao"; hero.before(sec);
    }
    sec.setAttribute("aria-label", "Destaques");
    const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    sec.innerHTML = '<div class="promo-banner__track">' + on.map((b, i) => {
      const img = `<picture>${b.imgMobile ? `<source media="(max-width: 700px)" srcset="${esc(b.imgMobile)}">` : ""}<img src="${esc(b.img)}" alt="${esc(b.alt)}"${i ? ' loading="lazy"' : ""}></picture>`;
      const ext = /^https?:/.test(b.link || "") ? ' target="_blank" rel="noopener"' : "";
      // Título, subtítulo e botão por cima da imagem (opcionais, como no painel da plataforma de lojas)
      const over = b.titulo || b.subtitulo ? `<div class="promo-banner__text"><div class="container">${b.titulo ? `<strong>${esc(b.titulo)}</strong>` : ""}${b.subtitulo ? `<span>${esc(b.subtitulo)}</span>` : ""}${b.botao && b.link ? `<a class="btn btn--primary" href="${esc(b.link)}"${ext}>${esc(b.botao)}</a>` : ""}</div></div>` : "";
      const body = b.link && !(over && b.botao) ? `<a href="${esc(b.link)}"${ext}>${img}</a>` : img;
      return `<div class="promo-banner__slide${i ? "" : " is-on"}">${body}${over}</div>`;
    }).join("") + "</div>" + (on.length > 1 ? '<div class="promo-banner__dots">' + on.map((_, i) => `<button type="button" aria-label="Banner ${i + 1}"${i ? "" : ' class="is-on"'}></button>`).join("") + "</div>" : "");
    clearInterval(bannerTimer);
    if (on.length > 1) {
      const slides = $$(".promo-banner__slide", sec), dots = $$(".promo-banner__dots button", sec);
      let cur = 0;
      const go = (n) => { cur = (n + slides.length) % slides.length; slides.forEach((s, i) => s.classList.toggle("is-on", i === cur)); dots.forEach((d, i) => d.classList.toggle("is-on", i === cur)); };
      dots.forEach((d, i) => d.addEventListener("click", () => { go(i); }));
      bannerTimer = setInterval(() => { if (!sec.matches(":hover") && !document.body.classList.contains("is-editing")) go(cur + 1); }, every);
    }
  }
  /* ---- barra de aviso no topo (liga/desliga, texto e link) ---- */
  function applyAviso(a) {
    let bar = document.getElementById("avisoBar");
    const head = $("#header");
    if (!a || !a.on || !a.texto || !head) {
      if (bar) bar.remove();
      document.documentElement.style.removeProperty("--aviso-h");
      return;
    }
    if (!bar) { bar = document.createElement("div"); bar.id = "avisoBar"; bar.className = "aviso-bar"; head.prepend(bar); }
    const esc = (t) => String(t || "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
    const okLink = typeof a.link === "string" && /^(\/|#|https:\/\/|[\w-]+\.html)/.test(a.link);
    const ext = /^https?:/.test(a.link || "") ? ' target="_blank" rel="noopener"' : "";
    bar.innerHTML = okLink ? `<a href="${esc(a.link)}"${ext}>${esc(a.texto)}</a>` : `<span>${esc(a.texto)}</span>`;
    document.documentElement.style.setProperty("--aviso-h", "34px");
  }
  /* ---- texto do rodapé (frase de apresentação abaixo do logotipo) ---- */
  function applyRodape(r) {
    const p = $(".footer__brand > p");
    if (!p) return;
    if (!p.dataset.orig) p.dataset.orig = p.textContent;
    p.textContent = r && typeof r.texto === "string" && r.texto.trim() ? r.texto.trim() : p.dataset.orig;
  }

  /* ---------- Catálogo de equipamentos (data/catalogo.json, editado no painel) ---------- */
  const escH = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const okImg = (v) => typeof v === "string" && /^(assets|data)\/[\w\-./]+$/.test(v) && !v.includes("..");
  function promoAtiva(p, now) {
    return p && p.ativo !== false && Number(p.desconto) > 0 && (!p.de || Date.parse(p.de) <= now) && (!p.ate || Date.parse(p.ate) >= now);
  }
  function disponibilidade(it) {
    const total = Number(it.unidades) || 0;
    if (!total) return null; // estoque não controlado: não mostra nada
    const livres = total - (Number(it.alugadas) || 0) - (Number(it.manutencao) || 0);
    if (livres <= 0) return { cls: "off", txt: "Indisponível no momento" };
    if (livres === 1) return { cls: "low", txt: "Última unidade disponível" };
    return { cls: "on", txt: livres + " disponíveis" };
  }
  function applyCatalog(data) {
    const grid = $(".catalog");
    if (!grid || !data || !Array.isArray(data.itens)) return;
    const now = Date.now();
    const cats = Array.isArray(data.categorias) ? data.categorias : [];
    const promos = (data.promocoes || []).filter((p) => promoAtiva(p, now));
    const promoDe = (id) => promos.filter((p) => !p.itens || !p.itens.length || p.itens.includes(id)).sort((a, b) => b.desconto - a.desconto)[0];
    const itens = data.itens.filter((it) => it.ativo !== false && it.nome)
      .map((it, i) => ({ it, i })).sort((a, b) => (b.it.destaque ? 1 : 0) - (a.it.destaque ? 1 : 0) || a.i - b.i).map((x) => x.it);
    const catName = (id) => (cats.find((c) => c.id === id) || {}).nome || "";
    // filtros: só categorias que têm equipamento no site
    const filters = $(".filters");
    if (filters) {
      const usadas = cats.filter((c) => itens.some((it) => it.cat === c.id));
      filters.innerHTML = `<button class="filter active" data-filter="todos">Todos</button>` + usadas.map((c) => `<button class="filter" data-filter="${escH(c.id)}">${escH(c.nome)}</button>`).join("");
      $$(".filter", filters).forEach((btn) => btn.addEventListener("click", () => {
        $$(".filter", filters).forEach((b) => b.classList.toggle("active", b === btn));
        $$(".tool", grid).forEach((t) => { t.hidden = btn.dataset.filter !== "todos" && t.dataset.cat !== btn.dataset.filter; });
      }));
    }
    // faixa com as promoções ativas, logo acima do catálogo
    let strip = document.getElementById("promoStrip");
    if (promos.length) {
      if (!strip) { strip = document.createElement("div"); strip.id = "promoStrip"; strip.className = "promo-strip"; (filters || grid).before(strip); }
      strip.innerHTML = promos.map((p) => `<div class="promo-strip__item"><b>${escH(p.desconto)}% OFF</b><span>${escH(p.titulo || "Promoção")}${p.ate ? ` · até ${new Date(p.ate).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}` : ""}</span></div>`).join("");
    } else if (strip) strip.remove();
    grid.innerHTML = itens.map((it) => {
      const promo = promoDe(it.id), disp = disponibilidade(it);
      const img = okImg(it.img) ? it.img : "";
      const usos = (it.usos || []).filter(Boolean).map((u) => `<li>${escH(u)}</li>`).join("");
      return `<article class="tool is-visible${it.destaque ? " tool--destaque" : ""}" data-cat="${escH(it.cat)}">
        <div class="img-slot tool__img" data-img="${escH(img)}" role="img" aria-label="${escH(it.nome)}">
          <span class="tool__tag">${escH(catName(it.cat) || "Equipamento")}</span>
          ${promo ? `<span class="tool__promo">-${escH(promo.desconto)}%</span>` : it.destaque ? '<span class="tool__promo tool__promo--star">Destaque</span>' : ""}
        </div>
        <div class="tool__body">
          <h3>${escH(it.nome)}</h3>
          ${disp ? `<span class="tool__disp tool__disp--${disp.cls}">${escH(disp.txt)}</span>` : ""}
          ${it.desc ? `<p>${escH(it.desc)}</p>` : ""}
          ${usos ? `<ul class="tool__uses">${usos}</ul>` : ""}
          <a href="#" data-wa="${escH((disp && disp.cls === "off" ? "Gostaria de saber quando terei disponível: " : "Gostaria de alugar: ") + it.nome + "." + (promo ? " Vi a promoção de " + promo.desconto + "% no site." : ""))}" class="btn btn--dark">${disp && disp.cls === "off" ? "Consultar disponibilidade" : "Alugar agora"}</a>
        </div></article>`;
    }).join("") || '<p class="catalog__empty">Nenhum equipamento no catálogo agora. Fale com a gente pelo WhatsApp.</p>';
    $$("[data-img]", grid).forEach((el) => {
      const src = el.dataset.img; if (!src) return;
      el.dataset.ik = src;
      const im = new Image(); im.onload = () => { el.style.backgroundImage = `url("${src}")`; el.classList.add("is-loaded"); }; im.src = src;
    });
    applyContacts();
  }
  window.ItasulApplyCatalog = applyCatalog;
  window.ItasulApplyAviso = applyAviso;
  window.ItasulApplyRodape = applyRodape;
  if ($(".catalog")) fetch("data/catalogo.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : null)).then(applyCatalog).catch(() => {});

  /* ---------- Páginas criadas no painel: links no rodapé ---------- */
  fetch("data/paginas.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : null)).then((d) => {
    const list = d && Array.isArray(d.itens) ? d.itens.filter((p) => p.ativo !== false && p.rodape && /^[a-z0-9-]+$/.test(p.slug || "")) : [];
    const col = $$(".footer__grid > div ul")[0];
    if (!list.length || !col) return;
    list.forEach((p) => { const li = document.createElement("li"); li.innerHTML = `<a href="/p/${p.slug}">${escH(p.titulo)}</a>`; col.appendChild(li); });
  }).catch(() => {});

  window.ItasulApplySite = applySite;
  fetch("data/site.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : null)).then(applySite).catch(() => {});

  // Modo de edição: só carrega para quem entrou pelo painel (cookie sem dados sensíveis)
  // "?visitante=1" (botão "Ver como visitante" do painel) mostra o site sem a barra de edição
  if (/(^|; )itasul_adm=1/.test(document.cookie) && !/[?&]visitante=1/.test(location.search)) {
    const s = document.createElement("script");
    s.src = "assets/js/editor.js";
    document.body.appendChild(s);
  }

  /* ---------- Ano no rodapé ---------- */
  $("#year").textContent = new Date().getFullYear();
})();
