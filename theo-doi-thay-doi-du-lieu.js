// Tên file: theo-doi-thay-doi-du-lieu.js
// Chức năng duy nhất: Phát hiện thay đổi dữ liệu/cấu hình/UI thật (thêm team, đổi tk sang team, nạp dữ liệu),
// bỏ qua thao tác bấm chuyển tab thuần túy và báo ngay lập tức (không trễ 5s).

(function () {
  let anhChupHienTai = "";
  let dangNapDuLieuTuXa = false;
  let langNgheCallback = null;

  function layAnhChupDuLieu() {
    try {
      const dbStr = typeof systemDatabase !== "undefined" ? JSON.stringify(systemDatabase) : "";
      const keys = Object.keys(localStorage)
        .filter((k) => !/tab|activetab|currenttab|ui_tab|view/i.test(k))
        .sort();
      const lsStr = keys.map((k) => `${k}:${localStorage.getItem(k)}`).join("|");
      return `${dbStr}##${lsStr}`;
    } catch (_) {
      return String(Date.now());
    }
  }

  function dongBoAnhChup() {
    anhChupHienTai = layAnhChupDuLieu();
  }

  function kiemTraVaBaoThayDoi() {
    if (dangNapDuLieuTuXa) return;
    const anhChupMoi = layAnhChupDuLieu();
    if (anhChupMoi !== anhChupHienTai) {
      anhChupHienTai = anhChupMoi;
      if (typeof langNgheCallback === "function") {
        langNgheCallback();
      }
    }
  }

  document.addEventListener(
    "change",
    (e) => {
      if (e.target && e.target.matches("input, select, textarea")) {
        kiemTraVaBaoThayDoi();
      }
    },
    true
  );

  document.addEventListener(
    "click",
    (e) => {
      const el = e.target.closest("button, [role='tab'], .tab-btn, [data-tab]");
      if (!el) return;

      const nhan = (el.innerText || el.textContent || "").trim().toLowerCase();
      const chiChuyenTab =
        el.matches("[role='tab'], .tab-btn, [data-tab]") ||
        /^(tab\s|mốc lượt|môn phái|màu đội hình|sự kiện|cài đặt ai|google drive)/i.test(nhan);

      if (chiChuyenTab) {
        setTimeout(dongBoAnhChup, 50);
        return;
      }

      if (/thêm|xóa|sửa|đổi|chuyển|nạp|import|lưu|áp dụng|reset|tạo/i.test(nhan)) {
        setTimeout(kiemTraVaBaoThoiDoi, 20);
      }
    },
    true
  );

  window.TheoDoiThayDoiDuLieu = {
    dangKyKhiCoThayDoi(fn) {
      langNgheCallback = fn;
    },
    khoiTaoAnhChup: dongBoAnhChup,
    baoCoThayDoiNgay: kiemTraVaBaoThoiDoi,
    datTrangThaiNapTuXa(flag) {
      dangNapDuLieuTuXa = Boolean(flag);
      if (!dangNapDuLieuTuXa) {
        dongBoAnhChup();
      }
    }
  };
})();
