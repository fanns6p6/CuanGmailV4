const axios = require("axios");

const BASE_URL = process.env.EXTERNAL_API_BASE_URL;
const API_KEY = process.env.EXTERNAL_API_KEY;

const client = axios.create({
  baseURL: BASE_URL,
  timeout: 20000,
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${API_KEY}`,
    "X-API-Key": API_KEY,
  },
});

// Helper untuk membungkus error axios jadi pesan yang rapi
function handleError(err, label) {
  const message =
    err?.response?.data?.message ||
    err?.response?.data?.error ||
    err?.message ||
    "Terjadi kesalahan pada API eksternal";
  const status = err?.response?.status || 500;
  const wrapped = new Error(`[${label}] ${message}`);
  wrapped.status = status;
  return wrapped;
}

async function generateEmails(count, worker) {
  try {
    const { data } = await client.post("/api/external/generate-emails", {
      count,
      worker,
    });
    return data;
  } catch (err) {
    throw handleError(err, "generate-emails");
  }
}

async function getRooms() {
  try {
    const { data } = await client.get("/api/external/rooms");
    return data;
  } catch (err) {
    throw handleError(err, "rooms");
  }
}

async function deposit({
  roomId,
  listText,
  withdrawalBank,
  withdrawalAccount,
  worker,
  workerRatePerEmail,
}) {
  try {
    const { data } = await client.post("/api/external/deposit", {
      roomId,
      listText,
      withdrawalBank,
      withdrawalAccount,
      worker,
      workerRatePerEmail,
    });
    return data;
  } catch (err) {
    throw handleError(err, "deposit");
  }
}

async function getDepositJob(jobId) {
  try {
    const { data } = await client.get(`/api/external/deposit-job/${jobId}`);
    return data;
  } catch (err) {
    throw handleError(err, "deposit-job");
  }
}

async function getWorkerBalance(worker) {
  try {
    const { data } = await client.post("/api/external/worker/balance", {
      worker,
    });
    return data;
  } catch (err) {
    throw handleError(err, "worker-balance");
  }
}

async function getWorkerDeposits(worker) {
  try {
    const { data } = await client.get("/api/external/worker/deposits", {
      params: {
        workerSource: worker.source,
        workerId: worker.id,
        workerName: worker.name,
      },
    });
    return data;
  } catch (err) {
    throw handleError(err, "worker-deposits");
  }
}

async function getWorkerSnapshot(worker) {
  try {
    const { data } = await client.get("/api/external/worker/snapshot", {
      params: {
        workerSource: worker.source,
        workerId: worker.id,
        workerName: worker.name,
      },
    });
    return data;
  } catch (err) {
    throw handleError(err, "worker-snapshot");
  }
}

async function getWorkerPaymentReports(worker) {
  try {
    const { data } = await client.get(
      "/api/external/worker/payment-reports",
      {
        params: {
          workerSource: worker.source,
          workerId: worker.id,
          workerName: worker.name,
        },
      }
    );
    return data;
  } catch (err) {
    throw handleError(err, "payment-reports");
  }
}

async function requestWithdrawal({ amount, bank, account, worker }) {
  try {
    const { data } = await client.post("/api/external/worker/withdrawals", {
      amount,
      bank,
      account,
      worker,
    });
    return data;
  } catch (err) {
    throw handleError(err, "withdrawals");
  }
}

module.exports = {
  generateEmails,
  getRooms,
  deposit,
  getDepositJob,
  getWorkerBalance,
  getWorkerDeposits,
  getWorkerSnapshot,
  getWorkerPaymentReports,
  requestWithdrawal,
};
