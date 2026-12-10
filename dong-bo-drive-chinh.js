// Tên file: dong-bo-drive-chinh.js
// Chức năng duy nhất: File mẹ điều phối và nạp các module đồng bộ Drive ngay khi có thay đổi.

(function () {
  const THU_MUC_FILE = (function () {
    const currentScript = document.currentScript;
    if (!currentScript || !currentScript.src) return "";
    return currentScript.src.slice(0, currentScript.src.lastIndexOf("/") + 1);
  })();

  const CAC_FILE_CON = [
    "giao-dien-trang-thai-drive.js",
    "theo-doi-thay-doi-du-lieu.js",
    "thuc-thi-day-drive.js"
  ];

  function ketNoiCacModule() {
    window.GiaoDienTrangThaiDrive?.taoKhungTrangThai();
    window.TheoDoiThayDoiDuLieu?.khoiTaoAnhChup();
    window.TheoDoiThayDoiDuLieu?.dangKyKhiCoThayDoi(() => {
      window.ThucThiDayDrive?.dayLenDriveNgay();
    });
  }

  function napTuanTu(danhSach, index = 0) {
    if (index >= danhSach.length) {
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", ketNoiCacModule, { once: true });
      } else {
        ketNoiCacModule();
      }
      return;
    }

    const tenFile = danhSach[index];
    const daCoSan =
      (tenFile === "giao-dien-trang-thai-drive.js" && window.GiaoDienTrangThaiDrive) ||
      (tenFile === "theo-doi-thay-doi-du-lieu.js" && window.TheoDoiThayDoiDuLieu) ||
      (tenFile === "thuc-thi-day-drive.js" && window.ThucThiDayDrive);

    if (daCoSan) {
      napTuanTu(danhSach, index + 1);
      return;
    }

    const tag = document.createElement("script");
    tag.src = THU_MUC_FILE + tenFile;
    tag.async = false;
    tag.onload = () => napTuanTu(danhSach, index + 1);
    tag.onerror = () => {
      console.error("[DongBoDriveMe] Không tải được file:", tenFile);
      napTuanTu(danhSach, index + 1);
    };
    document.head.appendChild(tag);
  }

  napTuanTu(CAC_FILE_CON);

  window.DongBoDrive = {
    baoThayDoi: () => window.TheoDoiThayDoiDuLieu?.baoCoThayDoiNgay(),
    syncNgay: () => window.ThucThiDayDrive?.dayLenDriveNgay(),
    dangNapTuXa: (flag) => window.TheoDoiThayDoiDuLieu?.datTrangThaiNapTuXa(flag)
  };

  // Giữ tương thích tên gọi cũ nếu code khác có dùng
  window.DriveRealtimeSync = {
    triggerChange: () => window.DongBoDrive.baoThayDoi(),
    syncNow: () => window.DongBoDrive.syncNgay(),
    setRemoteLoading: (flag) => window.DongBoDrive.dangNapTuXa(flag)
  };
})();
