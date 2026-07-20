// ========================================
// CuanGmail - Shared Frontend Helper
// ========================================

const API_BASE = "/api";

// ---- Token helpers ----
function getToken() {
  return localStorage.getItem("cg_token");
}
function setToken(token) {
  localStorage.setItem("cg_token", token);
}
function clearToken() {
  localStorage.removeItem("cg_token");
  localStorage.removeItem("cg_user");
}
function getUser() {
  try {
    return JSON.parse(localStorage.getItem("cg_user") || "null");
  } catch (e) {
    return null;
  }
}
function setUser(user) {
  localStorage.setItem("cg_user", JSON.stringify(user));
}

// ---- Fetch wrapper ----
async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  let data;
  try {
    data = await res.json();
  } catch (e) {
    data = { ok: false, message: "Respon server tidak valid." };
  }

  if (res.status === 401) {
    clearToken();
    if (!location.pathname.includes("login.html")) {
      window.location.href = "/login.html";
    }
  }

  return data;
}

// ---- Toast notification ----
function showToast(message, type = "info") {
  let container = document.getElementById("cg-toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "cg-toast-container";
    container.className = "fixed top-4 right-4 z-[9999] flex flex-col gap-2";
    document.body.appendChild(container);
  }

  const colors = {
    success: "bg-emerald-500",
    error: "bg-rose-500",
    info: "bg-indigo-500",
    warning: "bg-amber-500",
  };

  const toast = document.createElement("div");
  toast.className = `${colors[type] || colors.info} text-white px-4 py-3 rounded-xl shadow-lg text-sm font-medium animate-[fadeIn_0.2s_ease-out] max-w-xs`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transition = "opacity 0.3s";
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// ---- Loading spinner helper ----
function setButtonLoading(btn, isLoading, loadingText = "Memproses...") {
  if (!btn) return;
  if (isLoading) {
    btn.dataset.originalText = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = `<span class="inline-flex items-center gap-2"><i class="fa-solid fa-circle-notch fa-spin"></i> ${loadingText}</span>`;
  } else {
    btn.disabled = false;
    btn.innerHTML = btn.dataset.originalText || btn.innerHTML;
  }
}

// ---- Auth guard untuk halaman private ----
async function requireAuth({ adminOnly = false } = {}) {
  const token = getToken();
  if (!token) {
    window.location.href = "/login.html";
    return null;
  }

  const result = await apiFetch("/auth/verify");
  if (!result.ok) {
    clearToken();
    window.location.href = "/login.html";
    return null;
  }

  setUser(result.user);

  if (adminOnly && result.user.role !== "admin") {
    showToast("Akses ditolak. Halaman ini khusus admin.", "error");
    setTimeout(() => (window.location.href = "/dashboard/index.html"), 1200);
    return null;
  }

  return result.user;
}

// ---- Redirect ke dashboard jika sudah login (untuk landing/login/register) ----
async function redirectIfLoggedIn() {
  const token = getToken();
  if (!token) return;

  const result = await apiFetch("/auth/verify");
  if (result.ok) {
    setUser(result.user);
    window.location.href =
      result.user.role === "admin" ? "/admin/index.html" : "/dashboard/index.html";
  } else {
    clearToken();
  }
}

// ---- Format Rupiah ----
function formatRupiah(num) {
  const n = Number(num) || 0;
  return "Rp " + n.toLocaleString("id-ID");
}

// ---- Format tanggal ----
function formatDate(ts) {
  if (!ts) return "-";
  const d = new Date(ts);
  return d.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ---- Logout ----
async function doLogout() {
  await apiFetch("/auth/logout", { method: "POST" });
  clearToken();
  window.location.href = "/login.html";
}

// ---- Copy to clipboard ----
function copyToClipboard(text) {
  navigator.clipboard
    .writeText(text)
    .then(() => showToast("Berhasil disalin ke clipboard.", "success"))
    .catch(() => showToast("Gagal menyalin.", "error"));
}

// ---- Sidebar toggle (mobile) ----
function initSidebarToggle() {
  const btn = document.getElementById("sidebar-toggle");
  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("sidebar-overlay");
  if (!btn || !sidebar) return;

  btn.addEventListener("click", () => {
    sidebar.classList.toggle("-translate-x-full");
    overlay?.classList.toggle("hidden");
  });
  overlay?.addEventListener("click", () => {
    sidebar.classList.add("-translate-x-full");
    overlay.classList.add("hidden");
  });
}

// ---- Status badge helper ----
function statusBadge(status) {
  const map = {
    pending: `<span class="px-2 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700">Pending</span>`,
    accepted: `<span class="px-2 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">Diterima</span>`,
    rejected: `<span class="px-2 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-700">Ditolak</span>`,
    paid: `<span class="px-2 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">Dibayar</span>`,
    active: `<span class="px-2 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">Aktif</span>`,
    suspended: `<span class="px-2 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-700">Suspended</span>`,
  };
  return map[status] || `<span class="px-2 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">${status}</span>`;
}
