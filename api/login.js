const { safeEqual, sessionCookies, send, readBody, getUsers, checkPw } = require("./_lib");

const falhas = new Map(); // limite simples de tentativas por IP (por instância)

module.exports = async (req, res) => {
  if (req.method !== "POST") return send(res, 405, { erro: "Método não permitido." });
  if (!process.env.ADMIN_PASSWORD) return send(res, 503, { erro: "Painel ainda não configurado: falta a variável ADMIN_PASSWORD na Vercel." });
  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "?";
  const f = falhas.get(ip) || { n: 0, ate: 0 };
  if (f.ate > Date.now()) return send(res, 429, { erro: "Muitas tentativas. Aguarde alguns minutos." });
  let body;
  try { body = await readBody(req); } catch { return send(res, 400, { erro: "Pedido inválido." }); }
  let user = null;
  try {
    const users = await getUsers(true);
    const login = String(body.login || "").trim().toLowerCase();
    const senha = String(body.senha || "");
    if (users.length === 0) {
      // Ainda não existe nenhum usuário: vale a senha inicial da Vercel (só para criar a senha do dono)
      if (safeEqual(senha, process.env.ADMIN_PASSWORD)) user = { login: "inicial", nome: "Acesso inicial", role: "dono", hash: "init" };
    } else {
      const u = users.find((x) => x.login === login);
      if (u && checkPw(senha, u) && u.ativo !== false) user = u; else if (!u) checkPw(senha, { salt: "x", hash: Buffer.alloc(64).toString("base64") }); // tempo parecido
    }
  } catch (e) { return send(res, 502, { erro: e.message }); }
  if (!user) {
    f.n += 1;
    if (f.n >= 5) { f.ate = Date.now() + 10 * 60e3; f.n = 0; }
    falhas.set(ip, f);
    await new Promise((r) => setTimeout(r, 700));
    return send(res, 401, { erro: "Usuário ou senha incorretos." });
  }
  falhas.delete(ip);
  res.setHeader("Set-Cookie", sessionCookies(user));
  send(res, 200, { ok: true });
};
