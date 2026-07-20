const jwt = require("jsonwebtoken");
const { store } = require("../data/store");

function authMiddleware(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ ok: false, message: "Token tidak ditemukan. Silakan login kembali." });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = store.users.find((u) => u.id === decoded.id);

    if (!user) {
      return res.status(401).json({ ok: false, message: "User tidak ditemukan." });
    }

    if (user.status === "suspended") {
      return res.status(403).json({ ok: false, message: "Akun Anda telah disuspend. Hubungi admin." });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ ok: false, message: "Token tidak valid atau sudah kedaluwarsa." });
  }
}

module.exports = authMiddleware;
