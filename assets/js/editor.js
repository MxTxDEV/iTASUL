/* Modo de edição do site: só carrega para quem entrou em /admin (cookie itasul_adm).
   Texto: clique e digite. Imagem: clique para trocar. Depois "Salvar alterações". */
(function () {
  "use strict";
  if (document.getElementById("adminBar") || window.self !== window.top) return;
  const H = { "Content-Type": "application/json", "X-Requested-With": "itasul" };
  const css = document.createElement("style");
  css.textContent = `#adminBar{position:fixed;left:0;right:0;bottom:0;z-index:99999;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;padding:10px 16px;background:#0d0d0d;color:#fff;font:600 14px/1.3 Inter,system-ui,sans-serif;box-shadow:0 -4px 20px rgba(0,0,0,.35)}
#adminBar button,#adminBar a{padding:9px 16px;border:0;border-radius:8px;background:#c8102e;color:#fff;font:700 14px Inter,system-ui,sans-serif;cursor:pointer;text-decoration:none}
#adminBar button.alt,#adminBar a.alt{background:#333}#adminBar button:disabled{opacity:.5}
#adminBar .m{flex:1;min-width:180px}#adminBar .ok{color:#6be08f}#adminBar .er{color:#ff8a8a}
body.is-editing [data-ek]{outline:2px dashed rgba(200,16,46,.7);outline-offset:2px;cursor:text;min-width:10px}
body.is-editing [data-ek]:focus{outline:2px solid #c8102e;background:rgba(255,235,238,.4)}
body.is-editing [data-ik]{outline:3px dashed #1f6fe0;outline-offset:-3px;cursor:copy}
body{padding-bottom:64px}`;
  document.head.appendChild(css);

  const bar = document.createElement("div");
  bar.id = "adminBar";
  bar.innerHTML = `<span class="m" id="adminMsg">Modo administrador. Ative a edição para mudar textos e imagens desta página.</span>
    <span style="display:flex;gap:8px;flex-wrap:wrap"><button id="adminToggle">Ativar edição</button><button id="adminSave" disabled>Salvar alterações</button><a class="alt" href="/admin">Painel</a></span>`;
  document.body.appendChild(bar);
  const $ = (id) => document.getElementById(id);
  const say = (t, k) => { const m = $("adminMsg"); m.textContent = t; m.className = "m " + (k || ""); };

  const texts = {}; // chave -> html novo
  const imgs = {};  // src original -> caminho novo
  let on = false;
  const els = () => [...document.querySelectorAll("[data-ek]")];
  const touch = () => ($("adminSave").disabled = !Object.keys(texts).length && !Object.keys(imgs).length);

  function resize(file, max) {
    return new Promise((ok, fail) => {
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        const png = file.type === "image/png" && file.size < 900e3;
        const url = c.toDataURL(png ? "image/png" : "image/jpeg", 0.85);
        ok({ url, b64: url.split(",")[1] });
      };
      img.onerror = () => fail(new Error("Não consegui abrir essa imagem."));
      img.src = URL.createObjectURL(file);
    });
  }

  const blockNav = (e) => { if (on && e.target.closest("[data-ek],[data-ik]")) { const a = e.target.closest("a,button"); if (a && !a.closest("#adminBar")) e.preventDefault(); } };
  function onInput(e) { const el = e.target.closest("[data-ek]"); if (!el) return; texts[el.dataset.ek] = el; touch(); }
  function onKey(e) { if (on && e.key === "Enter" && e.target.closest("[data-ek]")) e.preventDefault(); }
  function onPaste(e) { if (!on || !e.target.closest("[data-ek]")) return; e.preventDefault(); document.execCommand("insertText", false, (e.clipboardData || window.clipboardData).getData("text/plain")); }
  const picker = document.createElement("input"); picker.type = "file"; picker.accept = "image/*";
  let target = null;
  function onImgClick(e) {
    if (!on) return;
    const el = e.target.closest("[data-ik]");
    if (!el || e.target.closest("[data-ek]")) return;
    e.preventDefault(); e.stopPropagation(); target = el; picker.value = ""; picker.click();
  }
  picker.onchange = async () => {
    const f = picker.files[0]; if (!f || !target) return;
    try {
      say("Enviando imagem…");
      const r = await resize(f, 1800);
      const j = await (await fetch("/api/upload", { method: "POST", headers: H, body: JSON.stringify({ nome: f.name, dados: r.b64 }) })).json();
      if (!j.path) throw new Error(j.erro || "Falha no envio.");
      const key = target.dataset.ik;
      if (target.tagName === "IMG") { target.removeAttribute("srcset"); target.src = r.url; } else { target.style.backgroundImage = `url('${r.url}')`; target.classList.add("is-loaded"); }
      imgs[key] = j.path; touch(); say("Imagem enviada. Clique em Salvar alterações.", "ok");
    } catch (e) { say(e.message, "er"); }
  };

  $("adminToggle").onclick = () => {
    on = !on;
    document.body.classList.toggle("is-editing", on);
    els().forEach((el) => { if (on) el.setAttribute("contenteditable", "true"); else el.removeAttribute("contenteditable"); });
    $("adminToggle").textContent = on ? "Parar edição" : "Ativar edição";
    say(on ? "Clique em um texto para editar. Clique em uma imagem para trocar." : "Edição desligada.");
  };
  document.addEventListener("input", onInput, true);
  document.addEventListener("keydown", onKey, true);
  document.addEventListener("paste", onPaste, true);
  document.addEventListener("click", blockNav, true);
  document.addEventListener("click", onImgClick, true);

  $("adminSave").onclick = async () => {
    const b = $("adminSave"); b.disabled = true; say("Salvando…");
    try {
      const r = await fetch("/api/data?file=data/site.json", { headers: H });
      if (r.status === 401) throw new Error("Sessão expirada. Entre de novo em /admin.");
      const site = await r.json(); site.texts = site.texts || {}; site.imgs = site.imgs || {}; site.contacts = site.contacts || {};
      Object.entries(texts).forEach(([k, el]) => {
        const html = window.ItasulCleanHtml(el.innerHTML);
        if (html === window.ItasulCleanHtml(window.ItasulOrig.get(el) || "")) delete site.texts[k]; else site.texts[k] = html;
      });
      Object.entries(imgs).forEach(([k, v]) => (site.imgs[k] = v));
      const s = await fetch("/api/save", { method: "POST", headers: H, body: JSON.stringify({ file: "data/site.json", content: site }) });
      const j = await s.json();
      if (!s.ok) throw new Error(j.erro || "Erro ao salvar.");
      Object.keys(texts).forEach((k) => delete texts[k]); Object.keys(imgs).forEach((k) => delete imgs[k]);
      say("Salvo! Aparece para todos em cerca de 1 minuto.", "ok");
    } catch (e) { say(e.message, "er"); b.disabled = false; }
  };
  window.addEventListener("beforeunload", (e) => { if (Object.keys(texts).length || Object.keys(imgs).length) { e.preventDefault(); e.returnValue = ""; } });
})();
