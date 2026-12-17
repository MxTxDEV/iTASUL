/* Salva data/guia.json ou data/site.json (commit no GitHub → a Vercel publica sozinha em ~1 minuto). */
const { FILES, guard, send, writeFile, readFile, readBody } = require("./_lib");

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
const okLink = (v) => v === "" || (typeof v === "string" && v.length < 300 && /^(\/|#|https:\/\/|https?:\/\/wa\.me|tel:|mailto:|[\w-]+\.html)/.test(v));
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
  if (d.aviso) {
    if (typeof d.aviso.texto !== "string" || d.aviso.texto.length > 160 || !okLink(d.aviso.link || "")) return "Barra de aviso inválida.";
  }
  if (d.rodape && (typeof d.rodape.texto !== "string" || d.rodape.texto.length > 400)) return "Texto do rodapé inválido.";
  if (d.carrossel && !(Number(d.carrossel.intervalo) >= 2 && Number(d.carrossel.intervalo) <= 30)) return "Tempo do carrossel entre 2 e 30 segundos.";
  for (const b of d.banners || []) for (const k of ["titulo", "subtitulo", "botao"]) if (b[k] !== undefined && (typeof b[k] !== "string" || b[k].length > 120)) return "Texto de banner inválido.";
  const c = d.contacts || {};
  for (const k of ["instagram", "facebook"]) if (c[k] && !/^https:\/\//.test(c[k])) return "Link de rede social inválido (use https://…).";
  return null;
}

const ID = /^[a-z0-9-]{1,60}$/;
const int = (v) => Number.isInteger(v) && v >= 0 && v <= 9999;
function checkCatalogo(d) {
  if (!d || !Array.isArray(d.itens) || !Array.isArray(d.categorias)) return "Formato do catálogo inválido.";
  if (d.itens.length > 300 || d.categorias.length > 40) return "Catálogo grande demais.";
  const cats = new Set();
  for (const c of d.categorias) { if (!ID.test(c.id || "") || !c.nome || cats.has(c.id)) return "Categoria inválida ou repetida."; cats.add(c.id); }
  const ids = new Set();
  for (const it of d.itens) {
    if (!ID.test(it.id || "") || ids.has(it.id)) return "Cada equipamento precisa de um código único.";
    ids.add(it.id);
    if (!it.nome || typeof it.nome !== "string" || it.nome.length > 80) return "Equipamento sem nome.";
    if (!cats.has(it.cat)) return "Categoria inexistente em " + it.nome;
    if (!okPath(it.img || "")) return "Foto inválida em " + it.nome;
    if (!Array.isArray(it.usos || []) || (it.usos || []).some((u) => typeof u !== "string" || u.length > 160)) return "Usos inválidos em " + it.nome;
    if (![it.unidades, it.alugadas, it.manutencao].every((v) => v === undefined || int(v))) return "Quantidades inválidas em " + it.nome;
  }
  const promos = d.promocoes || [];
  if (!Array.isArray(promos) || promos.length > 50) return "Promoções inválidas.";
  for (const p of promos) {
    if (!ID.test(p.id || "") || typeof p.titulo !== "string" || p.titulo.length > 80) return "Cada promoção precisa de um título.";
    if (!(Number(p.desconto) >= 1 && Number(p.desconto) <= 90)) return "Desconto da promoção entre 1% e 90%.";
    if (!okDate(p.de) || !okDate(p.ate)) return "Data inválida na promoção " + p.titulo;
    if (!Array.isArray(p.itens || []) || (p.itens || []).some((x) => !ids.has(x))) return "Equipamento inexistente na promoção " + p.titulo;
  }
  return null;
}
function checkPaginas(d) {
  if (!d || !Array.isArray(d.itens) || d.itens.length > 50) return "Formato das páginas inválido.";
  const slugs = new Set();
  for (const p of d.itens) {
    if (!/^[a-z0-9-]{2,60}$/.test(p.slug || "") || slugs.has(p.slug)) return "Cada página precisa de um endereço único.";
    slugs.add(p.slug);
    if (!p.titulo || typeof p.titulo !== "string" || p.titulo.length > 100) return "Página sem título.";
    if (typeof (p.texto || "") !== "string" || (p.texto || "").length > 30000) return "Texto da página grande demais.";
  }
  return null;
}
// Operador só pode mudar a disponibilidade (unidades, alugadas, em manutenção) de equipamentos que já existem.
async function soDisponibilidade(content) {
  const f = await readFile("data/catalogo.json");
  const atual = f ? JSON.parse(f.text) : null;
  if (!atual || !Array.isArray(atual.itens)) throw Object.assign(new Error("Catálogo ainda não criado."), { status: 400 });
  const novos = new Map((content && Array.isArray(content.itens) ? content.itens : []).map((it) => [it.id, it]));
  atual.itens = atual.itens.map((it) => {
    const n = novos.get(it.id); if (!n) return it;
    const out = { ...it };
    for (const k of ["unidades", "alugadas", "manutencao"]) if (int(n[k])) out[k] = n[k];
    return out;
  });
  return atual;
}

module.exports = async (req, res) => {
  const me = await guard(req, res, "POST");
  if (!me) return;
  try {
    let { file, content } = await readBody(req);
    if (!FILES.includes(file)) return send(res, 400, { erro: "Arquivo não permitido." });
    if (me.role === "operador") {
      if (file !== "data/catalogo.json") return send(res, 403, { erro: "Seu acesso só permite atualizar a disponibilidade dos equipamentos." });
      content = await soDisponibilidade(content);
    }
    const erro = { "data/guia.json": checkGuia, "data/catalogo.json": checkCatalogo, "data/paginas.json": checkPaginas }[file]?.(content) ?? checkSite(content);
    if (erro) return send(res, 400, { erro });
    const buf = Buffer.from(JSON.stringify(content, null, 2) + "\n");
    if (buf.length > MAX) return send(res, 413, { erro: "Dados grandes demais." });
    await writeFile(file, buf, `Painel: atualiza ${file} (${me.login})`);
    send(res, 200, { ok: true });
  } catch (e) { send(res, e.status || 400, { erro: e.message || "Erro ao salvar." }); }
};
