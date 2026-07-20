require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const bcrypt = require("bcryptjs");

const { store } = require("./data/store");
const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/user");
const adminRoutes = require("./routes/admin");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

// Serve frontend statis
app.use(express.static(path.join(__dirname, "..", "public")));

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/admin", adminRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.json({ ok: true, message: "CuanGmail API berjalan normal." });
});

// Fallback root ke landing page
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "public", "index.html"));
});

// 404 handler untuk API
app.use("/api", (req, res) => {
  res.status(404).json({ ok: false, message: "Endpoint tidak ditemukan." });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ ok: false, message: "Terjadi kesalahan pada server." });
});

async function seedAdmin() {
  const admin = store.users.find((u) => u.role === "admin");
  if (admin && !admin.password) {
    admin.password = await bcrypt.hash("admin123", 10);
    console.log("Admin default dibuat -> email: admin@cuangmail.id | password: admin123");
  }
}

seedAdmin().then(() => {
  app.listen(PORT, () => {
    console.log(`CuanGmail server berjalan di http://localhost:${PORT}`);
  });
});
