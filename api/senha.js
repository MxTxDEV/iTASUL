/* Troca de senha do próprio usuário. No acesso inicial, cria o dono (login + senha definitiva). */
const { guard, send, readBody, getUsers, saveUsers, hashPw, checkPw, sessionCookies } = require("./_lib");

const LOGIN = /^[a-z0-9._-]{3,30}$/;
const okSenha = (s) => typeof s === "string" && s.length >= 10 && s.length <= 100;

module.exports = async (req, res) => {
  const me = await guard(req, res, "POST");
  if (!me) return;
  try {
    const b = await readBody(req);
    if (!okSenha(b.nova)) return send(res, 400, { erro: "A nova senha precisa ter pelo menos 10 caracteres." });
    const users = await getUsers(true);
    if (me.inicial) {
      const login = String(b.login || "").trim().toLowerCase();
      if (!LOGIN.test(login)) return send(res, 400, { erro: "Usuário: 3 a 30 letras minúsculas, números, ponto, hífen ou _." });
      if (users.length) return send(res, 409, { erro: "O dono já foi criado." });
      const u = { nome: String(b.nome || "Dono").trim().slice(0, 60) || "Dono", login, role: "dono", criado: new Date().toISOString(), ...hashPw(b.nova) };
      await saveUsers([u]);
      res.setHeader("Set-Cookie", sessionCookies(u));
      return send(res, 200, { ok: true });
    }
    const i = users.findIndex((x) => x.login === me.login);
    if (i < 0) return send(res, 401, { erro: "Usuário não encontrado." });
    if (!checkPw(String(b.atual || ""), users[i])) return send(res, 403, { erro: "A senha atual está incorreta." });
    users[i] = { ...users[i], ...hashPw(b.nova) };
    await saveUsers(users);
    res.setHeader("Set-Cookie", sessionCookies(users[i]));
    send(res, 200, { ok: true });
  } catch (e) { send(res, e.status || 400, { erro: e.message || "Erro ao trocar a senha." }); }
};
