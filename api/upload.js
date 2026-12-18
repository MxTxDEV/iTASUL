/* Recebe uma imagem (já reduzida pelo navegador) e a grava em assets/img/uploads/ no GitHub. */
const { guard, send, writeFile, readBody } = require("./_lib");

const MAX = 3 * 1024 * 1024;
function tipo(b) {
  if (b.length > 12 && b[0] === 0xff && b[1] === 0xd8) return "jpg";
  if (b.length > 12 && b.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (b.length > 12 && b.slice(0, 4).toString() === "RIFF" && b.slice(8, 12).toString() === "WEBP") return "webp";
  return null;
}

module.exports = async (req, res) => {
  const me = await guard(req, res, "POST");
  if (!me) return;
  if (me.role === "operador") return send(res, 403, { erro: "Seu acesso não permite enviar imagens." });
  try {
    const { nome, dados } = await readBody(req);
    const buf = Buffer.from(String(dados || ""), "base64");
    if (!buf.length || buf.length > MAX) return send(res, 413, { erro: "Imagem vazia ou grande demais (máx. 3 MB)." });
    const ext = tipo(buf);
    if (!ext) return send(res, 400, { erro: "Use imagem JPG, PNG ou WebP." });
    const base = String(nome || "imagem").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\.[a-z0-9]+$/, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "imagem";
    const path = `assets/img/uploads/${Date.now().toString(36)}-${base}.${ext}`;
    await writeFile(path, buf, `Painel: envia imagem ${path} (${me.login})`);
    send(res, 200, { ok: true, path });
  } catch (e) { send(res, e.status || 400, { erro: e.message || "Erro ao enviar." }); }
};
