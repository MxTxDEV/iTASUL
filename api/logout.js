const { sessionCookies, send } = require("./_lib");
module.exports = (req, res) => {
  res.setHeader("Set-Cookie", sessionCookies(null));
  send(res, 200, { ok: true });
};
