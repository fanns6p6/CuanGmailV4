const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { store, nextUserId, nextReferralCode } = require("../data/store");

function signToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES || "7d" }
  );
}

function publicUser(user) {
  const { password, ...rest } = user;
  return rest;
}

async function register(req, res) {
  try {
    const { username, email, password, phone } = req.body;

    if (!username || !email || !password || !phone) {
      return res.status(400).json({ ok: false, message: "Semua field wajib diisi." });
    }

    const existing = store.users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase()
    );
    if (existing) {
      return res.status(409).json({ ok: false, message: "Email sudah terdaftar." });
    }

    const hashed = await bcrypt.hash(password, 10);

    const newUser = {
      id: nextUserId(),
      username,
      email,
      password: hashed,
      phone,
      role: "user",
      status: "active",
      bank: "",
      accountNumber: "",
      referralCode: nextReferralCode(),
      balance: 0,
      createdAt: Date.now(),
    };

    store.users.push(newUser);

    const token = signToken(newUser);

    return res.status(201).json({
      ok: true,
      message: "Registrasi berhasil.",
      token,
      user: publicUser(newUser),
    });
  } catch (err) {
    return res.status(500).json({ ok: false, message: "Gagal melakukan registrasi." });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ ok: false, message: "Email dan password wajib diisi." });
    }

    const user = store.users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase()
    );

    if (!user) {
      return res.status(401).json({ ok: false, message: "Email atau password salah." });
    }

    if (user.status === "suspended") {
      return res.status(403).json({ ok: false, message: "Akun Anda telah disuspend." });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ ok: false, message: "Email atau password salah." });
    }

    const token = signToken(user);

    return res.json({
      ok: true,
      message: "Login berhasil.",
      token,
      user: publicUser(user),
    });
  } catch (err) {
    return res.status(500).json({ ok: false, message: "Gagal melakukan login." });
  }
}

async function verify(req, res) {
  // req.user sudah di-set oleh authMiddleware sebelum route ini dipanggil
  return res.json({ ok: true, user: publicUser(req.user) });
}

async function logout(req, res) {
  // JWT bersifat stateless; logout cukup dihandle di client dengan menghapus token
  return res.json({ ok: true, message: "Logout berhasil." });
}

module.exports = { register, login, verify, logout, publicUser };
