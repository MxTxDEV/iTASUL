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

function checkSite(d) {
  if (!d || typeof d !== "object") return "Formato inválido.";
  for (const v of Object.values(d.imgs || {})) if (!okPath(v)) return "Caminho de imagem inválido.";
  for (const v of Object.values(d.texts || {})) if (typeof v !== "string") return "Texto inválido.";
  return null;
}

module.exports = async (req, res) => {
  if (!guard(req, res, "POST")) return;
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
