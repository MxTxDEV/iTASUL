/* Lê a versão MAIS RECENTE de um arquivo de dados direto do GitHub (o site publicado pode estar 1 minuto atrasado). */
const { FILES, guard, send, readFile } = require("./_lib");
module.exports = async (req, res) => {
  if (!(await guard(req, res, "GET"))) return;
  const file = String((req.query && req.query.file) || new URL(req.url, "http://x").searchParams.get("file") || "");
  if (!FILES.includes(file)) return send(res, 400, { erro: "Arquivo não permitido." });
  try {
    const f = await readFile(file);
    send(res, 200, f ? JSON.parse(f.text) : {});
  } catch (e) { send(res, e.status || 500, { erro: e.message }); }
};
