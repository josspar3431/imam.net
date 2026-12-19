const form = document.getElementById("lookup-form");
const input = document.getElementById("ip-input");
const statusEl = document.getElementById("status");
const resultEl = document.getElementById("result");

async function lookupIP(target = "") {
  const cleaned = target.trim();
  statusEl.textContent = cleaned
    ? `Mengambil data jaringan untuk ${cleaned}...`
    : "Mendeteksi informasi jaringan kamu...";
  resultEl.classList.add("hidden");

  try {
    const endpoint = cleaned
      ? `https://ipwho.is/${encodeURIComponent(cleaned)}`
      : "https://ipwho.is/";

    const res = await fetch(endpoint);
    if (!res.ok) {
      throw new Error("Gagal terhubung ke API jaringan.");
    }

    const data = await res.json();
    if (!data.success) {
      throw new Error(data.message || "Alamat IP tidak valid atau tidak ditemukan.");
    }

    document.getElementById("ip-address").textContent = data.ip;
    document.getElementById("ip-type").textContent = `Tipe: ${data.type ?? "IPv4"} · Kode Negara: ${data.country_code ?? "-"}`;
    document.getElementById("flag").textContent = data.flag?.emoji ?? "🌐";
    document.getElementById("isp").textContent = data.connection?.isp || "-";
    document.getElementById("asn").textContent = data.connection?.asn
      ? `AS${data.connection.asn} · ${data.connection.org || data.connection.isp || ""}`
      : "-";
    document.getElementById("location").textContent = [
      data.city,
      data.region,
      data.country,
    ]
      .filter(Boolean)
      .join(", ");
    document.getElementById("timezone").textContent = data.timezone?.id
      ? `${data.timezone.id} (UTC${data.timezone.utc ?? ""})`
      : "-";
    document.getElementById("coords").textContent =
      data.latitude && data.longitude
        ? `${data.latitude.toFixed(4)}, ${data.longitude.toFixed(4)}`
        : "-";

    statusEl.textContent = `Diperbarui: ${new Date().toLocaleTimeString("id-ID")}`;
    resultEl.classList.remove("hidden");
  } catch (err) {
    statusEl.textContent = err.message || "Terjadi kesalahan saat mengambil data.";
  }
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  lookupIP(input.value);
});

document.querySelectorAll(".preset").forEach((btn) => {
  btn.addEventListener("click", () => {
    const ip = btn.dataset.ip;
    input.value = ip;
    lookupIP(ip);
  });
});

// Otomatis cek IP pengunjung saat halaman dibuka
lookupIP();