const { sessionCookies, send } = require("./_lib");
module.exports = (req, res) => {
  res.setHeader("Set-Cookie", sessionCookies(false));
  send(res, 200, { ok: true });
};
