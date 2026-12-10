// Tên file: giao-dien-trang-thai-drive.js
// Chức năng duy nhất: Hiển thị trạng thái sync Drive gọn ngay tại nút Auto-Save cũ
// và mở bảng chi tiết khi rê chuột vào nút đó.

(function () {
  const TOOLTIP_ID = "drive-sync-hover-panel";
  let trangThaiHienTai = {
    nhan: "Drive: Sẵn sàng",
    phanTram: 0,
    lanDongBoCuoi: "Chưa có",
    chiTiet: "Đang chờ thay đổi dữ liệu hoặc cấu hình."
  };

  function layNutAutoSave() {
    return document.getElementById("btn-auto-save-link");
  }

  function taoBangChiTiet() {
    let panel = document.getElementById(TOOLTIP_ID);
    if (panel) return panel;

    panel = document.createElement("div");
    panel.id = TOOLTIP_ID;
    panel.style.cssText = [
      "position:fixed",
      "display:none",
      "z-index:99999",
      "background:#111827",
      "color:#f9fafb",
      "border:1px solid #4b5563",
      "border-radius:8px",
      "padding:10px 12px",
      "font-size:12px",
      "font-family:system-ui,-apple-system,sans-serif",
      "box-shadow:0 8px 24px rgba(0,0,0,0.45)",
      "min-width:260px",
      "max-width:340px",
      "line-height:1.45",
      "pointer-events:none"
    ].join(";");

    panel.innerHTML = `
      <div style="font-weight:700;color:#fbbf24;margin-bottom:4px;">Chi tiết đồng bộ Google Drive</div>
      <div id="gd-panel-status" style="color:#93c5fd;margin-bottom:4px;"></div>
      <div id="gd-panel-progress" style="color:#e5e7eb;margin-bottom:4px;"></div>
      <div id="gd-panel-last" style="color:#34d399;margin-bottom:4px;"></div>
      <div id="gd-panel-note" style="font-size:11px;color:#9ca3af;border-top:1px solid #1f2937;padding-top:4px;"></div>
    `;

    document.body.appendChild(panel);
    return panel;
  }

  function datViTriBangChiTiet() {
    const btn = layNutAutoSave();
    const panel = taoBangChiTiet();
    if (!btn || !panel) return;

    const rect = btn.getBoundingClientRect();
    const panelWidth = panel.offsetWidth || 270;
    let left = rect.left;
    if (left + panelWidth > window.innerWidth - 10) {
      left = Math.max(10, window.innerWidth - panelWidth - 10);
    }
    const top = rect.bottom + 6;

    panel.style.left = `${left}px`;
    panel.style.top = `${top}px`;
  }

  function renderNoiDungBangChiTiet() {
    const panel = taoBangChiTiet();
    const stEl = document.getElementById("gd-panel-status");
    const prEl = document.getElementById("gd-panel-progress");
    const lsEl = document.getElementById("gd-panel-last");
    const ntEl = document.getElementById("gd-panel-note");

    if (stEl) stEl.textContent = `Trạng thái: ${trangThaiHienTai.nhan}`;
    if (prEl) prEl.textContent = `Tiến trình: ${trangThaiHienTai.phanTram}%`;
    if (lsEl) lsEl.textContent = `Đồng bộ lần gần nhất: ${trangThaiHienTai.lanDongBoCuoi}`;
    if (ntEl) ntEl.textContent = trangThaiHienTai.chiTiet;

    if (panel && panel.style.display === "block") {
      datViTriBangChiTiet();
    }
  }

  function ganSuKienHover(btn) {
    const panel = taoBangChiTiet();
    if (!btn || btn.dataset.gdHoverBound === "1") return;

    btn.dataset.gdHoverBound = "1";
    btn.addEventListener("mouseenter", () => {
      renderNoiDungBangChiTiet();
      panel.style.display = "block";
      datViTriBangChiTiet();
    });
    btn.addEventListener("mousemove", () => {
      if (panel.style.display === "block") datViTriBangChiTiet();
    });
    btn.addEventListener("mouseleave", () => {
      panel.style.display = "none";
    });
  }

  function formatNhanNut() {
    if (trangThaiHienTai.phanTram === 100 && trangThaiHienTai.nhan.includes("100%")) {
      return trangThaiHienTai.nhan;
    }
    return `${trangThaiHienTai.nhan} (${trangThaiHienTai.phanTram}%)`;
  }

  function taoKhungTrangThai() {
    taoBangChiTiet();
    const btn = layNutAutoSave();
    if (!btn) return null;

    ganSuKienHover(btn);
    btn.onclick = (e) => e.preventDefault();
    btn.className =
      "bg-slate-800 hover:bg-slate-700 text-sky-300 border border-sky-500/60 px-2.5 py-1 rounded text-[11px] font-bold flex items-center gap-1.5 cursor-pointer";
    btn.innerHTML = `<i class="fa-solid fa-cloud text-sky-400"></i><span id="drive-btn-text">${formatNhanNut()}</span>`;
    return btn;
  }

  function capNhatTienTrinh(phanTram, trangThai, _mauThanh, mauChu) {
    const pct = Math.max(0, Math.min(100, Math.round(phanTram)));
    trangThaiHienTai.phanTram = pct;
    trangThaiHienTai.nhan = trangThai;
    trangThaiHienTai.chiTiet =
      pct === 100 && trangThai.toLowerCase().includes("đã sync")
        ? "Dữ liệu và cấu hình đã cập nhật lên Google Drive."
        : pct === 100 && trangThai.toLowerCase().includes("lỗi")
        ? "Gặp lỗi khi gửi lên Google Drive. Kiểm tra Console (F12) hoặc link Apps Script."
        : "Đang gửi gói dữ liệu lên Google Drive...";

    taoKhungTrangThai();
    const textEl = document.getElementById("drive-btn-text");
    if (textEl) {
      textEl.textContent = formatNhanNut();
      if (mauChu) textEl.style.color = mauChu;
    }
    renderNoiDungBangChiTiet();
  }

  function capNhatLanDongBoGanNhat(thoiDiem = new Date()) {
    const gio = thoiDiem.toLocaleTimeString("vi-VN", { hour12: false });
    const ngay = thoiDiem.toLocaleDateString("vi-VN");
    trangThaiHienTai.lanDongBoCuoi = `${gio} (${ngay})`;
    taoKhungTrangThai();
    renderNoiDungBangChiTiet();
  }

  // Theo dõi khi nút #btn-auto-save-link xuất hiện/được render lại trên DOM lúc F5
  const observer = new MutationObserver(() => {
    const btn = layNutAutoSave();
    if (btn && !btn.dataset.gdReplaced) {
      btn.dataset.gdReplaced = "1";
      taoKhungTrangThai();
    }
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", taoKhungTrangThai, { once: true });
  } else {
    taoKhungTrangThai();
  }

  window.GiaoDienTrangThaiDrive = {
    taoKhungTrangThai,
    capNhatTienTrinh,
    capNhatLanDongBoGanNhat
  };
})();
