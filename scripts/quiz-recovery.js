const form = document.querySelector("#quiz-lost-recovery-form");
const input = document.querySelector("#quiz-lost-code");
const status = document.querySelector("#quiz-lost-status");
const button = document.querySelector("#quiz-lost-redeem");
let pending = false;
form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (pending || !input || !button || !status) return;
  const code = input.value;
  if (!/^[A-Za-z0-9_-]{43}$/.test(code)) {
    status.textContent = "Format kode tidak sesuai.";
    return;
  }
  pending = true;
  button.disabled = true;
  status.textContent = "Memeriksa kode pemulihan...";
  const controller = new AbortController();
  const deadline = window.setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch("/api/quiz/v1/recover-access", {
      method: "POST",
      credentials: "same-origin",
      cache: "no-store",
      redirect: "error",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ code }),
      signal: controller.signal,
    });
    input.value = "";
    if (!response.ok) throw new Error("unavailable");
    const body = await response.json();
    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body) ||
      Object.keys(body).length !== 1 ||
      body.ok !== true
    )
      throw new Error("unavailable");
    status.textContent = "Kode diterima. Memuat kembali kasus Quiz...";
    document.querySelector("#quiz-resume-button")?.click();
  } catch {
    input.value = "";
    status.textContent =
      "Pemulihan tidak berhasil atau respons tidak pasti. Coba tombol Lanjutkan sesi. Jika gagal, hubungi dosen untuk kode baru; jangan ulangi kode lama.";
  } finally {
    window.clearTimeout(deadline);
    pending = false;
    button.disabled = false;
  }
});
