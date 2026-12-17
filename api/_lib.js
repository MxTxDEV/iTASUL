/* Funções compartilhadas do painel de administração (Vercel Functions, Node.js, sem dependências).
   Variáveis de ambiente (configuradas no painel da Vercel, NUNCA no código):
     ADMIN_PASSWORD  senha do painel            (obrigatória)
     GITHUB_TOKEN    token com permissão de escrita em "Contents" do repositório (obrigatório)
     ADMIN_SECRET    texto longo e aleatório que assina o login (opcional; se faltar, usa a senha)
     GITHUB_REPO     dono/repositório           (padrão: MxTxDEV/iTASUL)
     GITHUB_BRANCH   branch publicada           (padrão: a branch do deploy atual) */
const crypto = require("crypto");

const REPO = process.env.GITHUB_REPO || "MxTxDEV/iTASUL";
const BRANCH = process.env.GITHUB_BRANCH || process.env.VERCEL_GIT_COMMIT_REF || "claude/grupo-itacu-website-xerp86";
const API = process.env.GITHUB_API_URL || "https://api.github.com";
const SESSION_HOURS = 12;
const FILES = ["data/guia.json", "data/site.json"];

const secret = () => crypto.createHash("sha256").update("itasul-admin|" + (process.env.ADMIN_SECRET || process.env.ADMIN_PASSWORD || "")).digest();
const b64u = (b) => Buffer.from(b).toString("base64url");
const sign = (payload) => crypto.createHmac("sha256", secret()).update(payload).digest("base64url");

function safeEqual(a, b) {
  const ha = crypto.createHash("sha256").update(String(a)).digest();
  const hb = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

function makeToken() {
  const payload = b64u(JSON.stringify({ exp: Date.now() + SESSION_HOURS * 3600e3 }));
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

function isAuthed(req) {
  if (!process.env.ADMIN_PASSWORD) return false;
  const t = cookies(req).itasul_admin;
  if (!t) return false;
  const [payload, mac] = t.split(".");
  if (!payload || !mac || !safeEqual(sign(payload), mac)) return false;
  try { return JSON.parse(Buffer.from(payload, "base64url").toString()).exp > Date.now(); } catch { return false; }
}

function sessionCookies(on) {
  const base = "Path=/; Secure; SameSite=Strict";
  if (!on) return [`itasul_admin=; ${base}; HttpOnly; Max-Age=0`, `itasul_adm=; ${base}; Max-Age=0`];
  const age = SESSION_HOURS * 3600;
  return [`itasul_admin=${makeToken()}; ${base}; HttpOnly; Max-Age=${age}`, `itasul_adm=1; ${base}; Max-Age=${age}`];
}

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

/* Exige método, login e cabeçalho anti-CSRF. Devolve true se pode continuar. */
function guard(req, res, method) {
  if (req.method !== method) { send(res, 405, { erro: "Método não permitido." }); return false; }
  if (!isAuthed(req)) { send(res, 401, { erro: "Sessão expirada. Entre novamente." }); return false; }
  if (method !== "GET" && req.headers["x-requested-with"] !== "itasul") { send(res, 403, { erro: "Pedido recusado." }); return false; }
  return true;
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

module.exports = { FILES, REPO, BRANCH, safeEqual, sessionCookies, isAuthed, guard, send, readFile, writeFile, readBody };
