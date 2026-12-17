/* Salva data/guia.json ou data/site.json (commit no GitHub → a Vercel publica sozinha em ~1 minuto). */
const { FILES, guard, send, writeFile, readBody } = require("./_lib");

const MAX = 600 * 1024;
const okPath = (v) => v === "" || (typeof v === "string" && /^(assets|data)\/[\w\-./]+$/.test(v) && !v.includes(".."));

function checkGuia(d) {
  if (!d || !Array.isArray(d.itens) || !Array.isArray(d.categorias)) return "Formato do guia inválido.";
  const slugs = new Set();
  for (const c of d.itens) {
    if (!c.nome || !/^[a-z0-9-]+$/.test(c.slug || "")) return "Cada estabelecimento precisa de nome e endereço de página (slug) válido.";
    if (slugs.has(c.slug)) return "Dois estabelecimentos com a mesma página: " + c.slug;
    slugs.add(c.slug);
    if (!okPath(c.fachada || "") || !okPath(c.logo || "")) return "Caminho de imagem inválido em " + c.nome;
  }
  return null;
}

const HEX = /^#[0-9a-fA-F]{6}$/;
const okLink = (v) => v === "" || (typeof v === "string" && v.length < 300 && /^(\/|#|https:\/\/|https?:\/\/wa\.me|tel:|mailto:)/.test(v));
const okDate = (v) => v === "" || v == null || (typeof v === "string" && !isNaN(Date.parse(v)));

function checkSite(d) {
  if (!d || typeof d !== "object") return "Formato inválido.";
  for (const v of Object.values(d.imgs || {})) if (!okPath(v)) return "Caminho de imagem inválido.";
  for (const v of Object.values(d.texts || {})) if (typeof v !== "string") return "Texto inválido.";
  if (d.theme) for (const k of Object.keys(d.theme)) if (!["red", "green"].includes(k) || !HEX.test(d.theme[k])) return "Cor inválida.";
  if (d.banners !== undefined) {
    if (!Array.isArray(d.banners) || d.banners.length > 12) return "Banners inválidos (máximo 12).";
    for (const b of d.banners) {
      if (!okPath(b.img || "") || !okPath(b.imgMobile || "") || !b.img) return "Cada banner precisa de uma imagem válida.";
      if (!okLink(b.link || "") || !okDate(b.de) || !okDate(b.ate)) return "Link ou data inválida em um banner.";
      if (typeof b.alt !== "string" || b.alt.length > 300) return "Texto alternativo inválido.";
    }
  }
  if (d.secoes) {
    for (const [pg, list] of Object.entries(d.secoes)) {
      if (!/^[\w-]+\.html$/.test(pg) || !Array.isArray(list)) return "Seções inválidas.";
      for (const x of list) if (!/^[a-z0-9-]+$/.test(x.id || "")) return "Seção inválida.";
    }
  }
  const c = d.contacts || {};
  for (const k of ["instagram", "facebook"]) if (c[k] && !/^https:\/\//.test(c[k])) return "Link de rede social inválido (use https://…).";
  return null;
}

module.exports = async (req, res) => {
  if (!(await guard(req, res, "POST"))) return;
  try {
    const { file, content } = await readBody(req);
    if (!FILES.includes(file)) return send(res, 400, { erro: "Arquivo não permitido." });
    const erro = file === "data/guia.json" ? checkGuia(content) : checkSite(content);
    if (erro) return send(res, 400, { erro });
    const buf = Buffer.from(JSON.stringify(content, null, 2) + "\n");
    if (buf.length > MAX) return send(res, 413, { erro: "Dados grandes demais." });
    await writeFile(file, buf, `Painel: atualiza ${file}`);
    send(res, 200, { ok: true });
  } catch (e) { send(res, e.status || 400, { erro: e.message || "Erro ao salvar." }); }
};
