/* Gerência de acessos (só o dono): lista, cria editor, redefine senha, remove. */
const { guard, send, readBody, getUsers, saveUsers, hashPw, pub } = require("./_lib");
const PAPEIS = ["editor", "operador"]; // o dono é único e criado no primeiro acesso

const LOGIN = /^[a-z0-9._-]{3,30}$/;

module.exports = async (req, res) => {
  const method = req.method === "GET" ? "GET" : "POST";
  const me = await guard(req, res, method, "dono");
  if (!me) return;
  try {
    const users = await getUsers(true);
    if (method === "GET") return send(res, 200, { usuarios: users.map(pub) });
    const b = await readBody(req);
    const login = String(b.login || "").trim().toLowerCase();
    if (b.acao === "criar") {
      if (!LOGIN.test(login)) return send(res, 400, { erro: "Usuário: 3 a 30 letras minúsculas, números, ponto, hífen ou _." });
      if (String(b.senha || "").length < 10) return send(res, 400, { erro: "A senha precisa ter pelo menos 10 caracteres." });
      if (users.some((u) => u.login === login)) return send(res, 409, { erro: "Esse usuário já existe." });
      const role = PAPEIS.includes(b.papel) ? b.papel : "editor";
      users.push({ nome: String(b.nome || login).trim().slice(0, 60), login, role, criado: new Date().toISOString(), ...hashPw(b.senha) });
    } else if (b.acao === "papel") {
      const i = users.findIndex((u) => u.login === login);
      if (i < 0) return send(res, 404, { erro: "Usuário não encontrado." });
      if (users[i].role === "dono") return send(res, 400, { erro: "O papel do dono não muda." });
      if (!PAPEIS.includes(b.papel)) return send(res, 400, { erro: "Papel inválido." });
      users[i] = { ...users[i], role: b.papel };
    } else if (b.acao === "senha") {
      const i = users.findIndex((u) => u.login === login);
      if (i < 0) return send(res, 404, { erro: "Usuário não encontrado." });
      if (String(b.senha || "").length < 10) return send(res, 400, { erro: "A senha precisa ter pelo menos 10 caracteres." });
      users[i] = { ...users[i], ...hashPw(b.senha) };
    } else if (b.acao === "ativo") {
      const i = users.findIndex((u) => u.login === login);
      if (i < 0) return send(res, 404, { erro: "Usuário não encontrado." });
      if (login === me.login) return send(res, 400, { erro: "Você não pode desativar o próprio acesso." });
      users[i] = { ...users[i], ativo: !!b.ativo };
    } else if (b.acao === "remover") {
      if (login === me.login) return send(res, 400, { erro: "Você não pode remover o próprio acesso." });
      const n = users.filter((u) => u.login !== login);
      if (n.length === users.length) return send(res, 404, { erro: "Usuário não encontrado." });
      users.splice(0, users.length, ...n);
    } else return send(res, 400, { erro: "Ação inválida." });
    await saveUsers(users);
    send(res, 200, { ok: true, usuarios: users.map(pub) });
  } catch (e) { send(res, e.status || 400, { erro: e.message || "Erro." }); }
};
