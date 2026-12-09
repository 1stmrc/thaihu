// Tên file: cum-nut-an-hien-popup.js
// Chức năng: Tạo và đồng bộ trạng thái giao diện cụm nút liền khối [Ẩn/Hiện Popup | ⚙️] trên thanh Header.
// Con của file: index.html

function buildPopupSplitControlButtonHTML() {
    let isHidden = (typeof isMasterPopupsHiddenState === 'function') ? isMasterPopupsHiddenState() : false;

    let mainBtnStyle = isHidden
        ? "bg-amber-600 hover:bg-amber-500 text-white border-amber-400/70"
        : "bg-gray-700/90 hover:bg-gray-600 text-amber-300 border-gray-600/70";

    let gearBtnStyle = isHidden
        ? "bg-amber-700 hover:bg-amber-600 text-amber-100 border-amber-400/70"
        : "bg-gray-800 hover:bg-gray-600 text-gray-300 hover:text-amber-300 border-gray-600/70";

    return `
        <div id="master-popup-split-control-group" class="inline-flex items-stretch rounded overflow-hidden shadow-sm select-none" onclick="event.stopPropagation()">
            <!-- NỬA TRÁI: NÚT ẨN / HIỆN POPUP -->
            <button type="button" id="btn-master-toggle-popups" onclick="toggleMasterFloatingPopups()" class="${mainBtnStyle} px-2 py-0.5 text-[11px] font-bold flex items-center gap-1 transition border border-r-0 rounded-l cursor-pointer" title="Ẩn toàn bộ popup hoặc hiện các popup được phép ở Tab này">
                <i id="master-toggle-popups-icon" class="fa-solid ${isHidden ? 'fa-eye' : 'fa-eye-slash'}"></i>
                <span id="master-toggle-popups-text">${isHidden ? 'Hiện Popup' : 'Ẩn Popup'}</span>
            </button>
            <!-- NỬA PHẢI DÍNH LIỀN: NÚT BÁNH RĂNG CÀI ĐẶT ẨN HIỆN POPUP -->
            <button type="button" id="btn-master-popup-settings" onclick="openPopupVisibilitySettingsModal()" class="${gearBtnStyle} px-1.5 py-0.5 text-[11px] font-bold flex items-center justify-center transition border rounded-r cursor-pointer" title="Cài đặt chọn Popup được phép hiện theo từng Tab">
                <i class="fa-solid fa-gear"></i>
            </button>
        </div>
    `;
}

function mountOrSyncPopupSplitControlButton() {
    let existingGroup = document.getElementById('master-popup-split-control-group');
    if (existingGroup) {
        let isHidden = (typeof isMasterPopupsHiddenState === 'function') ? isMasterPopupsHiddenState() : false;
        let mainBtn = document.getElementById('btn-master-toggle-popups');
        let gearBtn = document.getElementById('btn-master-popup-settings');
        let icon = document.getElementById('master-toggle-popups-icon');
        let text = document.getElementById('master-toggle-popups-text');

        if (mainBtn && gearBtn && icon && text) {
            if (isHidden) {
                mainBtn.className = "bg-amber-600 hover:bg-amber-500 text-white border-amber-400/70 px-2 py-0.5 text-[11px] font-bold flex items-center gap-1 transition border border-r-0 rounded-l cursor-pointer";
                gearBtn.className = "bg-amber-700 hover:bg-amber-600 text-amber-100 border-amber-400/70 px-1.5 py-0.5 text-[11px] font-bold flex items-center justify-center transition border rounded-r cursor-pointer";
                icon.className = "fa-solid fa-eye";
                text.textContent = "Hiện Popup";
            } else {
                mainBtn.className = "bg-gray-700/90 hover:bg-gray-600 text-amber-300 border-gray-600/70 px-2 py-0.5 text-[11px] font-bold flex items-center gap-1 transition border border-r-0 rounded-l cursor-pointer";
                gearBtn.className = "bg-gray-800 hover:bg-gray-600 text-gray-300 hover:text-amber-300 border-gray-600/70 px-1.5 py-0.5 text-[11px] font-bold flex items-center justify-center transition border rounded-r cursor-pointer";
                icon.className = "fa-solid fa-eye-slash";
                text.textContent = "Ẩn Popup";
            }
        }
        return;
    }

    let legacyBtn = document.getElementById('btn-toggle-all-popups');
    if (legacyBtn && legacyBtn.parentElement) {
        let wrapper = document.createElement('div');
        wrapper.innerHTML = buildPopupSplitControlButtonHTML().trim();
        legacyBtn.parentElement.replaceChild(wrapper.firstChild, legacyBtn);
    }
}

window.buildPopupSplitControlButtonHTML = buildPopupSplitControlButtonHTML;
window.mountOrSyncPopupSplitControlButton = mountOrSyncPopupSplitControlButton;
