/* Páginas criadas no painel (/p/endereco): lê data/paginas.json e mostra a página pelo endereço. */
(function () {
  "use strict";
  const box = document.getElementById("pagina");
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // Formatação simples: linha em branco separa parágrafos, "## " vira subtítulo, "- " vira lista e **texto** vira negrito.
  const inline = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  function format(text) {
    return String(text || "").split(/\n\s*\n/).map((bloco) => {
      const linhas = bloco.split("\n").map((l) => l.trim()).filter(Boolean);
      if (!linhas.length) return "";
      if (linhas.every((l) => l.startsWith("- "))) return "<ul>" + linhas.map((l) => `<li>${inline(l.slice(2))}</li>`).join("") + "</ul>";
      if (linhas.length === 1 && linhas[0].startsWith("## ")) return `<h2>${inline(linhas[0].slice(3))}</h2>`;
      return `<p>${linhas.map(inline).join("<br>")}</p>`;
    }).join("");
  }
  window.ItasulFormatPagina = format;
  const slug = location.pathname.replace(/\/+$/, "").split("/").pop();
  const notFound = () => { box.innerHTML = '<h1>Página não encontrada</h1><p class="pagina__texto">Essa página não existe ou foi retirada do ar. <a href="index.html">Voltar ao início</a>.</p>'; };
  fetch("/data/paginas.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : null)).then((d) => {
    const p = d && Array.isArray(d.itens) && d.itens.find((x) => x.slug === slug && x.ativo !== false);
    if (!p) return notFound();
    document.title = p.titulo + " | Grupo Itasul";
    if (p.descricao) document.querySelector('meta[name="description"]').setAttribute("content", p.descricao);
    box.innerHTML = `<h1>${esc(p.titulo)}</h1><div class="pagina__texto">${format(p.texto)}</div>`;
  }).catch(notFound);
})();
