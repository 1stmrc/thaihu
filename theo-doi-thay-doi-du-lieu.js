// Tên file: theo-doi-thay-doi-du-lieu.js
// Chức năng duy nhất: Bắt thay đổi thật thông qua hệ thống ghi nhật ký/lịch sử của web
// và báo ngay lập tức (không chờ 5s, không cần sửa rải rác từng module).

(function () {
  let dangNapDuLieuTuXa = false;
  let langNgheCallback = null;
  let soLuongDongLichSuCu = -1;

  // Bỏ qua các dòng lịch sử chỉ mang tính thông báo thuần túy nếu cần
  function laHanhDongCoThayDoi(noiDung) {
    const txt = String(noiDung || "").trim().toLowerCase();
    if (!txt) return false;
    if (/^(đã xem|mở tab|chuyển tab)/i.test(txt)) return false;
    return true;
  }

  function kichHoatNgay(noiDung) {
    if (dangNapDuLieuTuXa) return;
    if (noiDung && !laHanhDongCoThayDoi(noiDung)) return;
    if (typeof langNgheCallback === "function") {
      langNgheCallback(noiDung || "");
    }
  }

  // Móc trực tiếp vào logUserAction nếu hàm này tồn tại trên trang
  function ganHookNhatKy() {
    if (typeof window.logUserAction === "function" && !window.logUserAction._daGanHookDrive) {
      const hamGoc = window.logUserAction;
      const hamMoi = function (message, ...rest) {
        const kq = hamGoc.apply(this, [message, ...rest]);
        kichHoatNgay(message);
        return kq;
      };
      hamMoi._daGanHookDrive = true;
      window.logUserAction = hamMoi;
    }
  }

  // Dự phòng: theo dõi nếu bảng lịch sử có thêm dòng mới ở DOM
  function theoDoiBangLichSu() {
    const layCacDong = () => document.querySelectorAll("table tr, [class*='history'] tr, [id*='history'] tr");
    const hienTai = layCacDong().length;
    if (soLuongDongLichSuCu === -1) {
      soLuongDongLichSuCu = hienTai;
      return;
    }
    if (hienTai > soLuongDongLichSuCu) {
      soLuongDongLichSuCu = hienTai;
      kichHoatNgay("lich-su-moi");
    }
  }

  setInterval(() => {
    ganHookNhatKy();
    theoDoiBangLichSu();
  }, 400);

  window.addEventListener("DOMContentLoaded", () => {
    ganHookNhatKy();
    theoDoiBangLichSu();
  });

  window.TheoDoiThayDoiDuLieu = {
    dangKyKhiCoThayDoi(fn) {
      langNgheCallback = fn;
    },
    khoiTaoAnhChup() {
      const rows = document.querySelectorAll("table tr, [class*='history'] tr, [id*='history'] tr");
      soLuongDongLichSuCu = rows.length;
    },
    baoCoThayDoiNgay: kichHoatNgay,
    datTrangThaiNapTuXa(flag) {
      dangNapDuLieuTuXa = Boolean(flag);
      if (!dangNapDuLieuTuXa) {
        this.khoiTaoAnhChup();
      }
    }
  };
})();
