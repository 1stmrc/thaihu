// Tên file: kho-luu-tru.js
// Chức năng: File tổng điều phối hệ thống lưu trữ - Gọi và kiểm tra sẵn sàng 4 module con:
//   1. bo-nho-snapshot-ngay.js (Lưu Runtime, Snapshot GMT+7 & chống tràn Quota 5MB)
//   2. bo-nho-khoi-tao-he-thong.js (Khởi tạo DB, nạp gốc & lưu mẫu cố định)
//   3. bo-nho-reset-ngay-toan-dien.js (Reset 3 phân hệ & chống đá văng tab)
//   4. bo-nho-xuat-nhap-json.js (Xuất & nhập file cấu hình .JSON)
// Con của file: index.html

(function verifyStorageModulesLoaded() {
    const requiredModules = [
        'saveStateToMemoryCache',
        'initSystemEngine',
        'resetDailyRunsOnly',
        'exportFullConfigurationState'
    ];
    requiredModules.forEach(fnName => {
        if (typeof window[fnName] !== 'function') {
            console.warn('[Kho Lưu Trữ] Thiếu hàm từ module con:', fnName);
        }
    });
})();
