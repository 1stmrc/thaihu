// Tên file: giao-dien-trang-thai-drive.js
// Chức năng duy nhất: Tạo và cập nhật giao diện hiển thị % tiến trình, trạng thái và lần sync gần nhất.

(function () {
  const WIDGET_ID = "drive-realtime-status-widget";

  function taoKhungTrangThai() {
    let box = document.getElementById(WIDGET_ID);
    if (box) return box;

    box = document.createElement("div");
    box.id = WIDGET_ID;
    box.style.cssText = [
      "position:fixed",
      "right:14px",
      "bottom:14px",
      "z-index:99999",
      "background:#111827",
      "color:#f9fafb",
      "border:1px solid #374151",
      "border-radius:8px",
      "padding:8px 12px",
      "font-size:12px",
      "font-family:system-ui,-apple-system,sans-serif",
      "box-shadow:0 6px 18px rgba(0,0,0,0.35)",
      "min-width:255px",
      "line-height:1.4"
    ].join(";");

    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <span id="drive-sync-label" style="font-weight:600;color:#93c5fd;">Drive: Sẵn sàng</span>
        <span id="drive-sync-percent" style="font-weight:700;color:#fbbf24;">0%</span>
      </div>
      <div style="width:100%;height:5px;background:#1f2937;border-radius:999px;overflow:hidden;margin:6px 0;">
        <div id="drive-sync-bar" style="width:0%;height:100%;background:#3b82f6;transition:width 0.12s ease;"></div>
      </div>
      <div id="drive-sync-last" style="font-size:11px;color:#9ca3af;">Đã đồng bộ lần gần nhất là: Chưa có</div>
    `;

    document.body.appendChild(box);
    return box;
  }

  function capNhatTienTrinh(phanTram, trangThai, mauThanh = "#3b82f6", mauChu = "#93c5fd") {
    taoKhungTrangThai();
    const pct = Math.max(0, Math.min(100, Math.round(phanTram)));
    const labelEl = document.getElementById("drive-sync-label");
    const pctEl = document.getElementById("drive-sync-percent");
    const barEl = document.getElementById("drive-sync-bar");

    if (labelEl) {
      labelEl.textContent = trangThai;
      labelEl.style.color = mauChu;
    }
    if (pctEl) pctEl.textContent = `${pct}%`;
    if (barEl) {
      barEl.style.width = `${pct}%`;
      barEl.style.background = mauThanh;
    }
  }

  function capNhatLanDongBoGanNhat(thoiDiem = new Date()) {
    taoKhungTrangThai();
    const lastEl = document.getElementById("drive-sync-last");
    const gio = thoiDiem.toLocaleTimeString("vi-VN", { hour12: false });
    const ngay = thoiDiem.toLocaleDateString("vi-VN");
    if (lastEl) {
      lastEl.textContent = `Đã đồng bộ lần gần nhất là: ${gio} (${ngay})`;
    }
  }

  window.GiaoDienTrangThaiDrive = {
    taoKhungTrangThai,
    capNhatTienTrinh,
    capNhatLanDongBoGanNhat
  };
})();
