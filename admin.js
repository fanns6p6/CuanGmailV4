function adminMiddleware(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ ok: false, message: "Akses ditolak. Khusus admin." });
  }
  next();
}

module.exports = adminMiddleware;
