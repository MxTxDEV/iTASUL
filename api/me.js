const { currentUser, send, REPO, BRANCH, getUsers } = require("./_lib");
module.exports = async (req, res) => {
  let user = null, primeiro = false;
  try { user = await currentUser(req); if (!user && process.env.GITHUB_TOKEN) primeiro = (await getUsers()).length === 0; } catch {}
  send(res, 200, { logado: !!user, usuario: user, primeiroAcesso: primeiro, pronto: !!(process.env.ADMIN_PASSWORD && process.env.GITHUB_TOKEN), repo: REPO, branch: BRANCH });
};
