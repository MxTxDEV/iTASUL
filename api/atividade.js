/* Atividade recente do painel: as últimas alterações salvas (commits nos dados e imagens), para a Visão geral. */
const { guard, send, gh, BRANCH } = require("./_lib");

const NOMES = { "data/site.json": "Site (aparência, banners, seções, contatos ou textos)", "data/guia.json": "Guia da Cidade", "data/catalogo.json": "Catálogo de equipamentos", "data/paginas.json": "Páginas" };

module.exports = async (req, res) => {
  if (!(await guard(req, res, "GET"))) return;
  try {
    const listas = await Promise.all(["data", "assets/img/uploads"].map((path) =>
      gh(`commits?sha=${encodeURIComponent(BRANCH)}&path=${encodeURIComponent(path)}&per_page=15`).then((r) => (Array.isArray(r.json) ? r.json : []))));
    const vistos = new Set();
    const itens = listas.flat().filter((c) => !vistos.has(c.sha) && vistos.add(c.sha)).map((c) => {
      const msg = String((c.commit && c.commit.message) || "").split("\n")[0];
      const m = msg.match(/^Painel: (atualiza|envia imagem) (\S+)(?: \(([a-z0-9._-]+)\))?/);
      return {
        quando: c.commit && c.commit.author && c.commit.author.date,
        quem: m ? m[3] || "" : "",
        oque: m ? (m[1] === "envia imagem" ? "Imagem enviada" : NOMES[m[2]] || m[2]) : msg.replace(/\s*\[.*?\]/g, "").slice(0, 120),
        painel: !!m,
      };
    }).sort((a, b) => Date.parse(b.quando) - Date.parse(a.quando)).slice(0, 15);
    send(res, 200, { itens });
  } catch (e) { send(res, e.status || 500, { erro: e.message }); }
};
