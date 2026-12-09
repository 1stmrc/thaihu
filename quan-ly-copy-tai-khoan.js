// Tên file: quan-ly-copy-tai-khoan.js
// Chức năng: Trung tâm xử lý Copy tên tài khoản dùng chung toàn hệ thống - Đánh dấu đèn Cam / Vàng Nhạt theo giờ thực tế, đồng bộ toàn bộ team trong cùng 1 tab chính và độc lập giữa các tab chính.

(function initGlobalCopyTrackerEngine() {
    const STORAGE_KEY = 'GLOBAL_TAB_COPY_TRACKER_V1';

    // 1. Nạp CSS hiệu ứng đèn báo Cam & Vàng Nhạt
    if (!document.getElementById('global-copy-tracker-style')) {
        let styleEl = document.createElement('style');
        styleEl.id = 'global-copy-tracker-style';
        styleEl.innerHTML =
            '.copy-btn-cam {' +
                'background-color: #ea580c !important;' +
                'border-color: #fb923c !important;' +
                'color: #ffffff !important;' +
                'box-shadow: 0 0 10px rgba(249, 115, 22, 0.75) !important;' +
            '}' +
            '.copy-btn-vang-nhat {' +
                'background-color: rgba(250, 204, 21, 0.25) !important;' +
                'border-color: #fde047 !important;' +
                'color: #fef08a !important;' +
                'box-shadow: 0 0 6px rgba(250, 204, 21, 0.4) !important;' +
            '}';
        document.head.appendChild(styleEl);
    }

    // 2. Lấy nhãn giờ thực tế hiện tại (VD: "2026-12-10_14")
    function getCurrentHourKey() {
        let now = new Date();
        let y = now.getFullYear();
        let m = String(now.getMonth() + 1).padStart(2, '0');
        let d = String(now.getDate()).padStart(2, '0');
        let h = String(now.getHours()).padStart(2, '0');
        return y + '-' + m + '-' + d + '_' + h;
    }

    // 3. Tự động xác định Tab chính đang mở nếu không truyền tham số tab
    function detectActiveMainTabKey() {
        if (typeof isMerchantTabActive !== 'undefined' && isMerchantTabActive) return 'merchant';
        let satThuTab = document.getElementById('tab-content-quan-ly-sat-thu');
        if (satThuTab && !satThuTab.classList.contains('hidden')) return 'satthu';
        let deoTab = document.getElementById('view-deo-management-panel');
        if (deoTab && !deoTab.classList.contains('hidden')) return 'deo';
        let optTab = document.getElementById('view-optimization-panel');
        if (optTab && !optTab.classList.contains('hidden')) return 'optimize';
        return 'thaihu';
    }

    // 4. Đọc & Ghi dữ liệu vĩnh viễn (Không bị ảnh hưởng bởi Reset Ngày)
    function loadTrackerStore() {
        try {
            let raw = localStorage.getItem(STORAGE_KEY);
            return raw ? JSON.parse(raw) : {};
        } catch (e) {
            return {};
        }
    }

    function saveTrackerStore(store) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
        } catch (e) {}
    }

    // 5. Đồng bộ trạng thái khi bước sang giờ mới (xh00)
    function normalizeTabCopyState(tabState) {
        if (!tabState) return { cam: null, vangNhat: null };
        let currentHour = getCurrentHourKey();

        // Nếu có nút Cam ở giờ cũ VÀ trước đó đã có nút Vàng Nhạt (tức đã bấm >= 2 acc trong giờ cũ)
        // Khi qua giờ mới: nút Cam cũ hạ xuống Vàng Nhạt, nút Vàng Nhạt cũ tắt đi.
        // Ngược lại, nếu chỉ có duy nhất 1 nút Cam (vangNhat === null): qua giờ mới VẪN GIỮ NGUYÊN CAM.
        if (tabState.cam && tabState.cam.hourKey !== currentHour) {
            if (tabState.vangNhat) {
                tabState.vangNhat = {
                    name: tabState.cam.name,
                    hourKey: tabState.cam.hourKey
                };
                tabState.cam = null;
            }
        }
        return tabState;
    }

    // 6. Ghi nhận thao tác Copy mới cho 1 Tab chính
    function recordAccountCopied(accountName, tabKey) {
        let scope = tabKey || detectActiveMainTabKey();
        let store = loadTrackerStore();
        let state = normalizeTabCopyState(store[scope]);
        let currentHour = getCurrentHourKey();

        if (state.cam && state.cam.name === accountName) {
            // Bấm lại chính nút đang Cam -> cập nhật lại giờ hiện tại, giữ nguyên Cam
            state.cam.hourKey = currentHour;
        } else {
            // Nếu đang có nút Cam khác -> đẩy nút đó xuống làm Vàng Nhạt (nút Vàng Nhạt cũ tự động bị thay thế/tắt)
            if (state.cam && state.cam.name !== accountName) {
                state.vangNhat = {
                    name: state.cam.name,
                    hourKey: state.cam.hourKey
                };
            } else if (state.vangNhat && state.vangNhat.name === accountName) {
                // Nếu bấm lại chính nút đang Vàng Nhạt -> nó lên Cam, xóa Vàng Nhạt
                state.vangNhat = null;
            }
            state.cam = {
                name: accountName,
                hourKey: currentHour
            };
        }

        store[scope] = state;
        saveTrackerStore(store);
        refreshAllCopyButtonsHighlight();
    }

    // 7. Trả về class màu sắc hiện tại của 1 tên tài khoản trong Tab
    function getCopyButtonHighlightClass(accountName, tabKey) {
        if (!accountName) return '';
        let cleanName = String(accountName).trim();
        let scope = tabKey || detectActiveMainTabKey();
        let store = loadTrackerStore();
        let state = normalizeTabCopyState(store[scope]);
        store[scope] = state;
        saveTrackerStore(store);

        if (state.cam && state.cam.name === cleanName) return 'copy-btn-cam';
        if (state.vangNhat && state.vangNhat.name === cleanName) return 'copy-btn-vang-nhat';
        return '';
    }

    // 8. Quét và cập nhật màu tất cả các nút Copy đang hiển thị trên màn hình
    function refreshAllCopyButtonsHighlight() {
        let buttons = document.querySelectorAll('[data-global-copy-name]');
        buttons.forEach(function(btn) {
            let accName = btn.getAttribute('data-global-copy-name');
            let tabScope = btn.getAttribute('data-copy-tab') || detectActiveMainTabKey();
            btn.classList.remove('copy-btn-cam', 'copy-btn-vang-nhat');
            let cls = getCopyButtonHighlightClass(accName, tabScope);
            if (cls) btn.classList.add(cls);
        });
    }

    // 9. Hàm Copy chính dùng chung cho toàn bộ nút bấm trên mọi tab
    function globalCopyAccountName(targetOrName, event, tabKey) {
        if (event) {
            event.stopPropagation();
            if (event.preventDefault) event.preventDefault();
        }

        let name = '';
        let resolvedTab = tabKey || '';

        if (typeof targetOrName === 'string') {
            name = targetOrName;
        } else if (targetOrName && targetOrName.getAttribute) {
            name = targetOrName.getAttribute('data-global-copy-name') || targetOrName.getAttribute('data-copy-name') || '';
            if (!resolvedTab) resolvedTab = targetOrName.getAttribute('data-copy-tab') || '';
        }

        name = String(name || '').trim();
        if (!name || name === '-- Chọn bot --' || name === '-- Trống --') return;

        let success = false;
        try {
            let tempInput = document.createElement('input');
            tempInput.setAttribute('value', name);
            tempInput.style.position = 'fixed';
            tempInput.style.left = '-9999px';
            tempInput.style.top = '0px';
            tempInput.style.opacity = '0';
            document.body.appendChild(tempInput);

            tempInput.focus();
            tempInput.select();
            tempInput.setSelectionRange(0, 99999);

            success = document.execCommand('copy');
            document.body.removeChild(tempInput);
        } catch (err) {
            success = false;
        }

        if (!success && navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(name).catch(function() {});
        }

        recordAccountCopied(name, resolvedTab || detectActiveMainTabKey());

        if (typeof logUserAction === 'function') {
            logUserAction('Đã Copy Tên TK: ' + name);
        }
    }

    // 10. Bộ theo dõi chuyển giờ thực tế (Tự động đổi màu đúng khoảnh khắc xh00 mà không cần F5)
    let lastCheckedHour = getCurrentHourKey();
    setInterval(function() {
        let nowHour = getCurrentHourKey();
        if (nowHour !== lastCheckedHour) {
            lastCheckedHour = nowHour;
            refreshAllCopyButtonsHighlight();
        }
    }, 5000);

    // Xuất các hàm ra toàn cục và ánh xạ tương thích với các tên hàm cũ
    window.globalCopyAccountName = globalCopyAccountName;
    window.copyLineupMemberName = function(name, event) { globalCopyAccountName(name, event, 'thaihu'); };
    window.getCopyButtonHighlightClass = getCopyButtonHighlightClass;
    window.refreshAllCopyButtonsHighlight = refreshAllCopyButtonsHighlight;
})();
