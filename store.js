// ========================================
// IN-MEMORY DATABASE (SIMULASI)
// Ganti dengan database asli (MongoDB/MySQL) untuk production
// ========================================

const store = {
  // Daftar user terdaftar
  users: [
    // Admin default (password: admin123, di-hash saat server start)
    {
      id: "admin_001",
      username: "admin",
      email: "admin@cuangmail.id",
      password: null, // di-set oleh seed di server.js
      phone: "081234567890",
      role: "admin",
      status: "active",
      bank: "",
      accountNumber: "",
      referralCode: "ADMIN001",
      balance: 0,
      createdAt: Date.now(),
    },
  ],

  // Rate per email berdasarkan tier
  rates: {
    tier1: { min: 1, max: 25, price: 3800 },
    tier2: { min: 26, max: 50, price: 4200 },
    tier3: { min: 51, max: Infinity, price: 4200 },
  },

  // Cache email yang sudah di-generate per user (opsional, untuk histori tampilan)
  generatedEmails: [], // { userId, email, password, createdAt }

  // Log setoran lokal (opsional, karena status asli ada di API eksternal)
  depositLogs: [], // { userId, jobId, roomId, emailCount, createdAt }
};

let userIdCounter = 1000;
function nextUserId() {
  userIdCounter += 1;
  return `user_${userIdCounter}`;
}

let referralCounter = 1000;
function nextReferralCode() {
  referralCounter += 1;
  return `CG${referralCounter}`;
}

function getRateForCount(count) {
  const { rates } = store;
  if (count >= rates.tier3.min) return rates.tier3.price;
  if (count >= rates.tier2.min) return rates.tier2.price;
  return rates.tier1.price;
}

module.exports = {
  store,
  nextUserId,
  nextReferralCode,
  getRateForCount,
};
