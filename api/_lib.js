/* Funções compartilhadas do painel de administração (Vercel Functions, Node.js, sem dependências).
   Variáveis de ambiente (configuradas no painel da Vercel, NUNCA no código):
     ADMIN_PASSWORD  senha INICIAL do painel (vale só até o dono criar a própria senha)
     GITHUB_TOKEN    token com permissão de escrita em "Contents" do repositório (obrigatório)
     ADMIN_SECRET    texto longo e aleatório que assina o login (opcional; se faltar, usa a senha)
     GITHUB_REPO     dono/repositório           (padrão: MxTxDEV/iTASUL)
     GITHUB_BRANCH   branch publicada           (padrão: a branch do deploy atual) */
const crypto = require("crypto");

const REPO = process.env.GITHUB_REPO || "MxTxDEV/iTASUL";
const BRANCH = process.env.GITHUB_BRANCH || process.env.VERCEL_GIT_COMMIT_REF || "claude/grupo-itacu-website-xerp86";
const API = process.env.GITHUB_API_URL || "https://api.github.com";
const SESSION_HOURS = 12;
const FILES = ["data/guia.json", "data/site.json", "data/catalogo.json", "data/paginas.json"];
// Papéis: dono (tudo), editor (site e catálogo), operador (só a disponibilidade dos equipamentos)
const ROLES = ["dono", "editor", "operador"];

const secret = () => crypto.createHash("sha256").update("itasul-admin|" + (process.env.ADMIN_SECRET || process.env.ADMIN_PASSWORD || "")).digest();
const b64u = (b) => Buffer.from(b).toString("base64url");
const sign = (payload) => crypto.createHmac("sha256", secret()).update(payload).digest("base64url");

function safeEqual(a, b) {
  const ha = crypto.createHash("sha256").update(String(a)).digest();
  const hb = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

/* ---------- Usuários (private/usuarios.json no GitHub; a pasta private/ NÃO vai para o site: ver .vercelignore) ---------- */
const USERS_FILE = "private/usuarios.json";
let usersCache = null; // { at, users }

function hashPw(pw, salt) {
  salt = salt || crypto.randomBytes(16).toString("base64");
  return { salt, hash: crypto.scryptSync(String(pw), salt, 64).toString("base64") };
}
function checkPw(pw, u) {
  const h = crypto.scryptSync(String(pw), u.salt, 64);
  const b = Buffer.from(u.hash, "base64");
  return b.length === h.length && crypto.timingSafeEqual(h, b);
}
// O arquivo de usuários é guardado CIFRADO (AES-256-GCM, chave derivada de ADMIN_SECRET): mesmo que alguém o baixe, não lê nada.
const ukey = () => crypto.createHash("sha256").update("itasul-users|" + (process.env.ADMIN_SECRET || process.env.ADMIN_PASSWORD || "")).digest();
function seal(obj) {
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv("aes-256-gcm", ukey(), iv);
  const data = Buffer.concat([c.update(JSON.stringify(obj), "utf8"), c.final()]);
  return JSON.stringify({ v: 1, iv: iv.toString("base64"), tag: c.getAuthTag().toString("base64"), data: data.toString("base64") }, null, 2) + "\n";
}
function unseal(text) {
  const j = JSON.parse(text);
  const d = crypto.createDecipheriv("aes-256-gcm", ukey(), Buffer.from(j.iv, "base64"));
  d.setAuthTag(Buffer.from(j.tag, "base64"));
  return JSON.parse(Buffer.concat([d.update(Buffer.from(j.data, "base64")), d.final()]).toString("utf8"));
}
async function getUsers(force) {
  if (!force && usersCache && Date.now() - usersCache.at < 20e3) return usersCache.users;
  let users = [];
  if (process.env.GITHUB_TOKEN) {
    const f = await readFile(USERS_FILE);
    if (f) users = unseal(f.text).usuarios || []; // se não decifrar (segredo trocado), falha em vez de liberar o acesso inicial
  }
  usersCache = { at: Date.now(), users };
  return users;
}
async function saveUsers(users) {
  // "[skip ci]": trocar senha não precisa publicar o site de novo
  await writeFile(USERS_FILE, Buffer.from(seal({ usuarios: users })), "Painel: atualiza usuários [skip ci] [vercel skip]");
  usersCache = { at: Date.now(), users };
}
const pub = (u) => ({ nome: u.nome, login: u.login, role: u.role, criado: u.criado, ativo: u.ativo !== false });

function makeToken(u) {
  const payload = b64u(JSON.stringify({ exp: Date.now() + SESSION_HOURS * 3600e3, u: u.login, r: u.role, v: (u.hash || "init").slice(0, 10) }));
  return payload + "." + sign(payload);
}

function cookies(req) {
  const out = {};
  String(req.headers.cookie || "").split(/;\s*/).forEach((c) => {
    const i = c.indexOf("=");
    if (i > 0) out[c.slice(0, i)] = c.slice(i + 1);
  });
  return out;
}

/* Devolve o usuário logado ({login, nome, role, inicial}) ou null. */
async function currentUser(req) {
  if (!process.env.ADMIN_PASSWORD) return null;
  const t = cookies(req).itasul_admin;
  if (!t) return null;
  const [payload, mac] = t.split(".");
  if (!payload || !mac || !safeEqual(sign(payload), mac)) return null;
  let d; try { d = JSON.parse(Buffer.from(payload, "base64url").toString()); } catch { return null; }
  if (!(d.exp > Date.now())) return null;
  const users = await getUsers();
  if (d.v === "init") return users.length === 0 ? { login: "inicial", nome: "Acesso inicial", role: "dono", inicial: true } : null;
  const u = users.find((x) => x.login === d.u);
  if (!u || u.hash.slice(0, 10) !== d.v) return null; // senha trocada ou usuário removido: sessão antiga cai
  if (u.ativo === false) return null; // acesso desativado pelo dono
  return { login: u.login, nome: u.nome, role: u.role };
}

function sessionCookies(user) {
  const base = "Path=/; Secure; SameSite=Strict";
  if (!user) return [`itasul_admin=; ${base}; HttpOnly; Max-Age=0`, `itasul_adm=; ${base}; Max-Age=0`];
  const age = SESSION_HOURS * 3600;
  return [`itasul_admin=${makeToken(user)}; ${base}; HttpOnly; Max-Age=${age}`, `itasul_adm=1; ${base}; Max-Age=${age}`];
}

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

/* Exige método, login (e papel, se pedido) e cabeçalho anti-CSRF. Devolve o usuário, ou null (a resposta de erro já foi enviada). */
async function guard(req, res, method, role) {
  if (req.method !== method) { send(res, 405, { erro: "Método não permitido." }); return null; }
  let user;
  try { user = await currentUser(req); } catch (e) { send(res, 502, { erro: e.message }); return null; }
  if (!user) { send(res, 401, { erro: "Sessão expirada. Entre novamente." }); return null; }
  if (method !== "GET" && req.headers["x-requested-with"] !== "itasul") { send(res, 403, { erro: "Pedido recusado." }); return null; }
  if (role && user.role !== role) { send(res, 403, { erro: "Só o dono pode fazer isso." }); return null; }
  return user;
}

async function gh(path, opts = {}) {
  if (!process.env.GITHUB_TOKEN) throw Object.assign(new Error("GITHUB_TOKEN não configurado na Vercel."), { status: 500 });
  const r = await fetch(`${API}/repos/${REPO}/${path}`, {
    ...opts,
    headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, Accept: "application/vnd.github+json", "User-Agent": "itasul-admin", "Content-Type": "application/json", ...(opts.headers || {}) },
  });
  const text = await r.text();
  let json = null; try { json = JSON.parse(text); } catch {}
  if (!r.ok && r.status !== 404) throw Object.assign(new Error("GitHub recusou o pedido (" + r.status + "). Verifique o GITHUB_TOKEN."), { status: 502 });
  return { status: r.status, json };
}

async function readFile(path) {
  const r = await gh(`contents/${path}?ref=${encodeURIComponent(BRANCH)}`);
  if (r.status === 404) return null;
  return { sha: r.json.sha, text: Buffer.from(r.json.content, "base64").toString("utf8") };
}

async function writeFile(path, buffer, message) {
  message = message || `Painel: atualiza ${path}`;
  const cur = await gh(`contents/${path}?ref=${encodeURIComponent(BRANCH)}`);
  const body = { message, content: buffer.toString("base64"), branch: BRANCH };
  if (cur.status === 200) body.sha = cur.json.sha;
  const r = await gh(`contents/${path}`, { method: "PUT", body: JSON.stringify(body) });
  if (r.status >= 300) throw Object.assign(new Error("Não foi possível salvar (" + r.status + ")."), { status: 502 });
  return r.json;
}

async function readBody(req) {
  if (req.body && typeof req.body === "object" && !Buffer.isBuffer(req.body)) return req.body;
  if (typeof req.body === "string") return JSON.parse(req.body || "{}");
  const chunks = [];
  for await (const c of req) chunks.push(c);
  return JSON.parse(Buffer.concat(chunks).toString() || "{}");
}

module.exports = { FILES, ROLES, gh, REPO, BRANCH, safeEqual, sessionCookies, currentUser, guard, send, readFile, writeFile, readBody, getUsers, saveUsers, hashPw, checkPw, pub };
