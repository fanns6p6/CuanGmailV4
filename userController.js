const { store, getRateForCount } = require("../data/store");
const apiService = require("../services/apiService");
const { publicUser } = require("./authController");

function buildWorker(user) {
  return {
    source: "web",
    id: user.id,
    name: user.username,
  };
}

async function dashboard(req, res) {
  try {
    const user = req.user;
    const worker = buildWorker(user);

    let balanceData = { balance: 0, pendingWithdrawals: 0, totalPaidOut: 0 };
    let deposits = [];

    try {
      const balanceResp = await apiService.getWorkerBalance(worker);
      balanceData = balanceResp.worker || balanceData;
    } catch (e) {
      // Jika gagal, tetap tampilkan dashboard dengan data default
    }

    try {
      const depositsResp = await apiService.getWorkerDeposits(worker);
      deposits = depositsResp.deposits || [];
    } catch (e) {
      // ignore
    }

    const totalEmail = deposits.length;
    const totalAccepted = deposits.filter((d) => d.status === "accepted").length;
    const totalRejected = deposits.filter((d) => d.status === "rejected").length;
    const totalPending = deposits.filter((d) => d.status === "pending").length;

    return res.json({
      ok: true,
      user: publicUser(user),
      balance: balanceData,
      stats: {
        totalEmail,
        totalAccepted,
        totalRejected,
        totalPending,
      },
      roomDefaultPassword: process.env.ROOM_DEFAULT_PASSWORD,
    });
  } catch (err) {
    return res.status(500).json({ ok: false, message: "Gagal memuat dashboard." });
  }
}

async function generateEmails(req, res) {
  try {
    const { count } = req.body;
    const n = parseInt(count, 10);

    if (!n || n < 1 || n > 50) {
      return res.status(400).json({ ok: false, message: "Jumlah email harus antara 1-50." });
    }

    const worker = buildWorker(req.user);
    const result = await apiService.generateEmails(n, worker);

    if (result.emails) {
      const now = Date.now();
      result.emails.forEach((e) => {
        store.generatedEmails.push({
          userId: req.user.id,
          email: e.email,
          password: e.password,
          createdAt: now,
        });
      });
    }

    return res.json(result);
  } catch (err) {
    return res.status(err.status || 500).json({ ok: false, message: err.message });
  }
}

async function generatedEmails(req, res) {
  try {
    const list = store.generatedEmails
      .filter((e) => e.userId === req.user.id)
      .sort((a, b) => b.createdAt - a.createdAt);
    return res.json({ ok: true, emails: list });
  } catch (err) {
    return res.status(500).json({ ok: false, message: "Gagal memuat riwayat email." });
  }
}

async function rooms(req, res) {
  try {
    const result = await apiService.getRooms();
    return res.json(result);
  } catch (err) {
    return res.status(err.status || 500).json({ ok: false, message: err.message });
  }
}

async function deposit(req, res) {
  try {
    const { roomId, listText, withdrawalBank, withdrawalAccount } = req.body;

    if (!roomId || !listText || !withdrawalBank || !withdrawalAccount) {
      return res.status(400).json({ ok: false, message: "Semua field setoran wajib diisi." });
    }

    const emailCount = listText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean).length;

    if (emailCount < 1) {
      return res.status(400).json({ ok: false, message: "Daftar email tidak boleh kosong." });
    }

    const workerRatePerEmail = getRateForCount(emailCount);
    const worker = buildWorker(req.user);

    const result = await apiService.deposit({
      roomId,
      listText,
      withdrawalBank,
      withdrawalAccount,
      worker,
      workerRatePerEmail,
    });

    if (result.jobId) {
      store.depositLogs.push({
        userId: req.user.id,
        jobId: result.jobId,
        roomId,
        emailCount,
        createdAt: Date.now(),
      });
    }

    return res.json(result);
  } catch (err) {
    return res.status(err.status || 500).json({ ok: false, message: err.message });
  }
}

async function depositJob(req, res) {
  try {
    const { jobId } = req.params;
    const result = await apiService.getDepositJob(jobId);
    return res.json(result);
  } catch (err) {
    return res.status(err.status || 500).json({ ok: false, message: err.message });
  }
}

async function balance(req, res) {
  try {
    const worker = buildWorker(req.user);
    const result = await apiService.getWorkerBalance(worker);
    return res.json(result);
  } catch (err) {
    return res.status(err.status || 500).json({ ok: false, message: err.message });
  }
}

async function deposits(req, res) {
  try {
    const worker = buildWorker(req.user);
    const result = await apiService.getWorkerDeposits(worker);
    return res.json(result);
  } catch (err) {
    return res.status(err.status || 500).json({ ok: false, message: err.message });
  }
}

async function paymentReports(req, res) {
  try {
    const worker = buildWorker(req.user);
    const result = await apiService.getWorkerPaymentReports(worker);
    return res.json(result);
  } catch (err) {
    return res.status(err.status || 500).json({ ok: false, message: err.message });
  }
}

async function withdraw(req, res) {
  try {
    const { amount, bank, account } = req.body;

    if (!amount || !bank || !account) {
      return res.status(400).json({ ok: false, message: "Semua field penarikan wajib diisi." });
    }

    const worker = buildWorker(req.user);
    const result = await apiService.requestWithdrawal({
      amount: parseInt(amount, 10),
      bank,
      account,
      worker,
    });

    return res.json(result);
  } catch (err) {
    return res.status(err.status || 500).json({ ok: false, message: err.message });
  }
}

async function snapshot(req, res) {
  try {
    const worker = buildWorker(req.user);
    const result = await apiService.getWorkerSnapshot(worker);
    return res.json(result);
  } catch (err) {
    return res.status(err.status || 500).json({ ok: false, message: err.message });
  }
}

async function updateProfile(req, res) {
  try {
    const { username, phone, bank, accountNumber } = req.body;
    const user = req.user;

    if (username) user.username = username;
    if (phone) user.phone = phone;
    if (bank) user.bank = bank;
    if (accountNumber) user.accountNumber = accountNumber;

    return res.json({ ok: true, message: "Profil berhasil diperbarui.", user: publicUser(user) });
  } catch (err) {
    return res.status(500).json({ ok: false, message: "Gagal memperbarui profil." });
  }
}

module.exports = {
  dashboard,
  generateEmails,
  generatedEmails,
  rooms,
  deposit,
  depositJob,
  balance,
  deposits,
  paymentReports,
  withdraw,
  snapshot,
  updateProfile,
};
