const { store } = require("../data/store");
const { publicUser } = require("./authController");

async function stats(req, res) {
  try {
    const totalUsers = store.users.filter((u) => u.role === "user").length;
    const totalDeposits = store.depositLogs.length;
    const totalEmailSubmitted = store.depositLogs.reduce(
      (sum, d) => sum + d.emailCount,
      0
    );

    return res.json({
      ok: true,
      stats: {
        totalUsers,
        totalDeposits,
        totalEmailSubmitted,
        rates: store.rates,
      },
    });
  } catch (err) {
    return res.status(500).json({ ok: false, message: "Gagal memuat statistik." });
  }
}

async function listUsers(req, res) {
  try {
    const users = store.users
      .filter((u) => u.role === "user")
      .map(publicUser);
    return res.json({ ok: true, users });
  } catch (err) {
    return res.status(500).json({ ok: false, message: "Gagal memuat daftar user." });
  }
}

async function toggleUserStatus(req, res) {
  try {
    const { id } = req.params;
    const user = store.users.find((u) => u.id === id);

    if (!user) {
      return res.status(404).json({ ok: false, message: "User tidak ditemukan." });
    }

    user.status = user.status === "active" ? "suspended" : "active";

    return res.json({
      ok: true,
      message: `Status user diubah menjadi ${user.status}.`,
      user: publicUser(user),
    });
  } catch (err) {
    return res.status(500).json({ ok: false, message: "Gagal mengubah status user." });
  }
}

async function listDeposits(req, res) {
  try {
    const { status, date } = req.query;
    let logs = [...store.depositLogs];

    if (status) {
      // Catatan: status asli ada di API eksternal, ini filter lokal berbasis log platform
      logs = logs.filter((d) => d.status === status);
    }
    if (date) {
      const targetDate = new Date(date).toDateString();
      logs = logs.filter(
        (d) => new Date(d.createdAt).toDateString() === targetDate
      );
    }

    return res.json({ ok: true, deposits: logs });
  } catch (err) {
    return res.status(500).json({ ok: false, message: "Gagal memuat data setoran." });
  }
}

async function updateDepositStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!["pending", "accepted", "rejected"].includes(status)) {
      return res.status(400).json({ ok: false, message: "Status tidak valid." });
    }

    const log = store.depositLogs.find((d) => d.jobId === id);
    if (!log) {
      return res.status(404).json({ ok: false, message: "Data setoran tidak ditemukan." });
    }

    log.status = status;

    return res.json({ ok: true, message: "Status setoran diperbarui.", deposit: log });
  } catch (err) {
    return res.status(500).json({ ok: false, message: "Gagal memperbarui status setoran." });
  }
}

async function getRates(req, res) {
  try {
    return res.json({ ok: true, rates: store.rates });
  } catch (err) {
    return res.status(500).json({ ok: false, message: "Gagal memuat rate." });
  }
}

async function updateRates(req, res) {
  try {
    const { tier1, tier2, tier3 } = req.body;

    if (tier1) store.rates.tier1.price = parseInt(tier1, 10);
    if (tier2) store.rates.tier2.price = parseInt(tier2, 10);
    if (tier3) store.rates.tier3.price = parseInt(tier3, 10);

    return res.json({ ok: true, message: "Rate berhasil diperbarui.", rates: store.rates });
  } catch (err) {
    return res.status(500).json({ ok: false, message: "Gagal memperbarui rate." });
  }
}

module.exports = {
  stats,
  listUsers,
  toggleUserStatus,
  listDeposits,
  updateDepositStatus,
  getRates,
  updateRates,
};
