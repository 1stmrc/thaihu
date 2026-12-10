// Tên file: trang-thai-sync-drive.js
// Chức năng: Hiển thị trạng thái sync Drive tức thì (% tiến trình, lần đồng bộ cuối)
// Chỉ chạy khi dữ liệu / cấu hình / UI state thực sự thay đổi, bỏ qua thao tác chuyển tab.

(function () {
  const WIDGET_ID = "drive-realtime-status-widget";
  let isSyncing = false;
  let hasQueuedSync = false;
  let lastDataSnapshot = "";
  let progressTimer = null;
  let isApplyingRemoteData = false;

  // 1. Tạo giao diện hiển thị trạng thái sync Drive
  function ensureStatusUI() {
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
      "min-width:250px",
      "line-height:1.4"
    ].join(";");

    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <span id="drive-sync-label" style="font-weight:600;color:#93c5fd;">Drive: Sẵn sàng</span>
        <span id="drive-sync-percent" style="font-weight:700;color:#fbbf24;">0%</span>
      </div>
      <div style="width:100%;height:5px;background:#1f2937;border-radius:999px;overflow:hidden;margin:6px 0;">
        <div id="drive-sync-bar" style="width:0%;height:100%;background:#3b82f6;transition:width 0.15s ease;"></div>
      </div>
      <div id="drive-sync-last" style="font-size:11px;color:#9ca3af;">Đã đồng bộ lần gần nhất là: Chưa có</div>
    `;

    document.body.appendChild(box);
    return box;
  }

  function setProgress(percent, labelText, color = "#3b82f6", labelColor = "#93c5fd") {
    ensureStatusUI();
    const pct = Math.max(0, Math.min(100, Math.round(percent)));
    const labelEl = document.getElementById("drive-sync-label");
    const pctEl = document.getElementById("drive-sync-percent");
    const barEl = document.getElementById("drive-sync-bar");

    if (labelEl) {
      labelEl.textContent = labelText;
      labelEl.style.color = labelColor;
    }
    if (pctEl) pctEl.textContent = `${pct}%`;
    if (barEl) {
      barEl.style.width = `${pct}%`;
      barEl.style.background = color;
    }
  }

  function setLastSyncedNow() {
    ensureStatusUI();
    const lastEl = document.getElementById("drive-sync-last");
    const now = new Date();
    const timeStr = now.toLocaleTimeString("vi-VN", { hour12: false });
    const dateStr = now.toLocaleDateString("vi-VN");
    if (lastEl) {
      lastEl.textContent = `Đã đồng bộ lần gần nhất là: ${timeStr} (${dateStr})`;
    }
  }

  // 2. Gom ảnh chụp dữ liệu để biết có thay đổi dữ liệu/cấu hình thật hay chỉ bấm xem tab
  function getCurrentDataSignature() {
    try {
      const dbPart = typeof systemDatabase !== "undefined" ? JSON.stringify(systemDatabase) : "";
      const lsKeys = Object.keys(localStorage)
        .filter((k) => !/tab|activeTab|currentTab|ui_tab|view/i.test(k))
        .sort();
      const lsPart = lsKeys.map((k) => `${k}:${localStorage.getItem(k)}`).join("|");
      return `${dbPart}##${lsPart}`;
    } catch (_) {
      return String(Date.now());
    }
  }

  // 3. Tìm hàm đẩy Drive có sẵn của trang (nếu có)
  function findExistingDrivePushFn() {
    const candidates = [
      window.pushToGoogleDrive,
      window.uploadToGoogleDrive,
      window.syncToGoogleDrive,
      window.saveToGoogleDrive,
      window.dayLenDrive
    ];
    return candidates.find((fn) => typeof fn === "function") || null;
  }

  // 4. Thực thi đẩy Drive và cập nhật % tiến trình
  async function runDriveSyncNow() {
    if (isApplyingRemoteData) return;

    if (isSyncing) {
      hasQueuedSync = true;
      return;
    }

    isSyncing = true;
    hasQueuedSync = false;

    let currentPct = 15;
    setProgress(currentPct, "Đang chuẩn bị sync Drive...", "#3b82f6", "#93c5fd");

    clearInterval(progressTimer);
    progressTimer = setInterval(() => {
      if (currentPct < 85) {
        currentPct += 15;
        setProgress(currentPct, "Đang đẩy dữ liệu lên Drive...", "#3b82f6", "#93c5fd");
      }
    }, 120);

    try {
      setProgress(35, "Đang gửi gói dữ liệu...", "#3b82f6", "#93c5fd");
      const pushFn = findExistingDrivePushFn();

      if (pushFn) {
        await pushFn({ silent: true, source: "realtime-change" });
      } else {
        throw new Error("Chưa nối hàm đẩy Drive của trang");
      }

      clearInterval(progressTimer);
      setProgress(100, "Đã sync thành công", "#10b981", "#34d399");
      setLastSyncedNow();
      lastDataSnapshot = getCurrentDataSignature();
    } catch (err) {
      clearInterval(progressTimer);
      setProgress(100, "Sync Drive lỗi", "#ef4444", "#f87171");
      console.error("[Drive Realtime Sync]", err);
    } finally {
      isSyncing = false;
      if (hasQueuedSync) {
        hasQueuedSync = false;
        runDriveSyncNow();
      }
    }
  }

  // 5. Gọi hàm này ngay khi có thay đổi dữ liệu / cấu hình / UI state
  function notifyDataChanged() {
    if (isApplyingRemoteData) return;
    const nextSig = getCurrentDataSignature();
    if (nextSig !== lastDataSnapshot) {
      runDriveSyncNow();
    }
  }

  // 6. Bắt thay đổi trên input/select/checkbox/textarea (bỏ qua click chuyển tab thuần túy)
  document.addEventListener(
    "change",
    (e) => {
      const target = e.target;
      if (!target) return;
      if (target.matches("input, select, textarea")) {
        notifyDataChanged();
      }
    },
    true
  );

  // Bắt khi có nút thao tác làm đổi dữ liệu (thêm/xóa/sửa/nạp/chuyển team/lưu cấu hình)
  // Bỏ qua các nút/tab chỉ chuyển góc nhìn
  document.addEventListener(
    "click",
    (e) => {
      const el = e.target.closest("button, [role='tab'], .tab-btn, [data-tab]");
      if (!el) return;
      const text = (el.innerText || el.textContent || "").trim().toLowerCase();
      const isTabSwitchOnly =
        el.matches("[role='tab'], .tab-btn, [data-tab]") ||
        /^(tab\s|mốc lượt|môn phái|màu đội hình|sự kiện|cài đặt ai|google drive)/i.test(text);

      if (isTabSwitchOnly) {
        // Cập nhật lại snapshot sau khi chuyển tab để lần sau sửa dữ liệu mới tính là đổi
        setTimeout(() => {
          lastDataSnapshot = getCurrentDataSignature();
        }, 50);
        return;
      }

      if (/thêm|xóa|sửa|đổi|chuyển|nạp|import|lưu|áp dụng|reset|tạo/i.test(text)) {
        setTimeout(notifyDataChanged, 30);
      }
    },
    true
  );

  // Khởi tạo khi trang tải xong
  window.addEventListener("DOMContentLoaded", () => {
    ensureStatusUI();
    lastDataSnapshot = getCurrentDataSignature();
  });

  // Expose API để gọi trực tiếp từ code nạp dữ liệu / đổi team / kéo từ Drive về
  window.DriveRealtimeSync = {
    triggerChange: notifyDataChanged,
    syncNow: runDriveSyncNow,
    setRemoteLoading: (flag) => {
      isApplyingRemoteData = Boolean(flag);
      if (!isApplyingRemoteData) {
        lastDataSnapshot = getCurrentDataSignature();
      }
    }
  };
})();
