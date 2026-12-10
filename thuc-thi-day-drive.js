// Tên file: thuc-thi-day-drive.js
// Chức năng duy nhất: Thực thi đẩy dữ liệu lên Google Drive ngay khi được gọi và cập nhật % tiến trình.

(function () {
  let dangDay = false;
  let coYeuCauCho = false;
  let boDemTienTrinh = null;

  function layHamDayDrive() {
    const danhSach = [
      window.pushToGoogleDrive,
      window.uploadToGoogleDrive,
      window.syncToGoogleDrive,
      window.saveToGoogleDrive,
      window.dayLenDrive
    ];
    return danhSach.find((fn) => typeof fn === "function") || null;
  }

  async function dayLenDriveNgay() {
    const ui = window.GiaoDienTrangThaiDrive;
    if (dangDay) {
      coYeuCauCho = true;
      return;
    }

    dangDay = true;
    coYeuCauCho = false;

    let pct = 15;
    ui?.capNhatTienTrinh(pct, "Đang chuẩn bị sync Drive...", "#3b82f6", "#93c5fd");

    clearInterval(boDemTienTrinh);
    boDemTienTrinh = setInterval(() => {
      if (pct < 85) {
        pct += 15;
        ui?.capNhatTienTrinh(pct, "Đang đẩy dữ liệu lên Drive...", "#3b82f6", "#93c5fd");
      }
    }, 100);

    try {
      ui?.capNhatTienTrinh(35, "Đang gửi gói dữ liệu...", "#3b82f6", "#93c5fd");
      const hamDay = layHamDayDrive();
      if (!hamDay) {
        throw new Error("Không tìm thấy hàm đẩy Google Drive của trang");
      }

      await hamDay({ silent: true, source: "instant-change" });

      clearInterval(boDemTienTrinh);
      ui?.capNhatTienTrinh(100, "Đã sync thành công", "#10b981", "#34d399");
      ui?.capNhatLanDongBoGanNhat(new Date());
      window.TheoDoiThayDoiDuLieu?.khoiTaoAnhChup();
    } catch (loi) {
      clearInterval(boDemTienTrinh);
      ui?.capNhatTienTrinh(100, "Sync Drive lỗi", "#ef4444", "#f87171");
      console.error("[ThucThiDayDrive]", loi);
    } finally {
      dangDay = false;
      if (coYeuCauCho) {
        coYeuCauCho = false;
        dayLenDriveNgay();
      }
    }
  }

  window.ThucThiDayDrive = {
    dayLenDriveNgay
  };
})();
