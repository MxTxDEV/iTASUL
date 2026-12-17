const { isAuthed, send, REPO, BRANCH } = require("./_lib");
module.exports = (req, res) => send(res, 200, { logado: isAuthed(req), pronto: !!(process.env.ADMIN_PASSWORD && process.env.GITHUB_TOKEN), repo: REPO, branch: BRANCH });
