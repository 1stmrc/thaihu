// Tên file: cai-dat-mau-doi-hinh.js
// Chức năng duy nhất: Render bảng chọn màu đội hình, chống trùng màu và lưu cấu hình màu sắc.

const TEAM_COLOR_OPTIONS_LIST = [
    { value: "bg-emerald-500/15 border-emerald-500 text-emerald-300", label: "Xanh Lá Cây" },
    { value: "bg-blue-500/15 border-blue-500 text-blue-300", label: "Xanh Dương" },
    { value: "bg-amber-500/15 border-amber-500 text-amber-300", label: "Vàng Hổ Phách" },
    { value: "bg-purple-500/15 border-purple-500 text-purple-300", label: "Tím Thạch Anh" },
    { value: "bg-rose-500/15 border-rose-500 text-rose-300", label: "Đỏ Hoa Hồng" },
    { value: "bg-yellow-500/15 border-yellow-500 text-yellow-300", label: "Vàng Sáng" },
    { value: "bg-cyan-500/15 border-cyan-500 text-cyan-300", label: "Xanh Băng" },
    { value: "bg-orange-500/15 border-orange-500 text-orange-300", label: "Cam Lửa" },
    { value: "bg-pink-500/15 border-pink-500 text-pink-300", label: "Hồng Neon" },
    { value: "bg-teal-500/15 border-teal-500 text-teal-300", label: "Xanh Ngọc Lá" },
    { value: "bg-indigo-500/15 border-indigo-500 text-indigo-300", label: "Xanh Chàm" },
    { value: "bg-fuchsia-500/15 border-fuchsia-500 text-fuchsia-300", label: "Hồng Tím Điện Tử" },
    { value: "bg-lime-500/15 border-lime-500 text-lime-300", label: "Xanh Chanh Chói" },
    { value: "bg-sky-500/15 border-sky-500 text-sky-300", label: "Xanh Da Trời" },
    { value: "bg-red-500/15 border-red-500 text-red-400", label: "Đỏ Rực" },
    { value: "bg-violet-500/15 border-violet-500 text-violet-300", label: "Tím Huyền Ảo" },
    { value: "bg-stone-400/15 border-stone-400 text-stone-300", label: "Xám Đá Khói" },
    { value: "bg-emerald-600/25 border-emerald-400 text-emerald-200", label: "Xanh Lục Bảo Đậm" },
    { value: "bg-sky-600/25 border-sky-400 text-sky-200", label: "Xanh Hải Quân Đậm" },
    { value: "bg-amber-600/25 border-amber-400 text-amber-200", label: "Vàng Đồng Hoàng Kim" }
];

function renderModalTeamColorsConfig() {
    let container = document.getElementById('modal-team-colors-config-list'); 
    if (!container || typeof systemDatabase === 'undefined' || !systemDatabase.teams) return;
    
    container.innerHTML = "";
    let html = "";
    let dataTeams = systemDatabase.teams.filter(x => x.type === 'data');

    dataTeams.forEach(t => {
        let key = t.name.toLowerCase();
        let currentClass = (systemDatabase.customColors && systemDatabase.customColors[key]) 
            ? systemDatabase.customColors[key] 
            : ((typeof TEAM_COLOR_MAP !== 'undefined') ? (TEAM_COLOR_MAP[key] || TEAM_COLOR_OPTIONS_LIST[0].value) : TEAM_COLOR_OPTIONS_LIST[0].value);
        
        html += `
            <div class="flex items-center justify-between p-2 bg-gray-900 rounded-lg border border-gray-750 mt-1 gap-2">
                <span class="font-bold uppercase text-gray-300 truncate max-w-[120px]">${t.name}</span>
                <select data-team-key="${key}" onchange="handleModalColorChange(this, '${t.name}')" class="modal-team-color-picker-select rounded p-1 text-[11px] focus:outline-none font-bold border ${currentClass}">
                    ${TEAM_COLOR_OPTIONS_LIST.map(opt => `<option value="${opt.value}" class="bg-gray-900 text-white" ${currentClass === opt.value ? 'selected' : ''}>${opt.label}</option>`).join('')}
                </select>
            </div>`;
    });
    container.innerHTML = html;
    filterAvailableModalColors();
}

function handleModalColorChange(selectElement, teamName = '') {
    selectElement.className = "modal-team-color-picker-select rounded p-1 text-[11px] focus:outline-none font-bold border " + selectElement.value;
    filterAvailableModalColors();
}

function filterAvailableModalColors() {
    let selects = document.querySelectorAll('.modal-team-color-picker-select');
    let selectedColors = [];
    selects.forEach(select => { selectedColors.push(select.value); });

    selects.forEach(select => {
        let currentValue = select.value;
        let options = select.querySelectorAll('option');
        options.forEach(opt => {
            if (selectedColors.includes(opt.value) && opt.value !== currentValue) {
                opt.style.display = 'none';
            } else {
                opt.style.display = 'block';
            }
        });
    });
}

function saveModalTeamColorsConfiguration() {
    if (!systemDatabase.customColors) systemDatabase.customColors = {};
    document.querySelectorAll('.modal-team-color-picker-select').forEach(select => { 
        let teamKeyName = select.getAttribute('data-team-key');
        if (typeof TEAM_COLOR_MAP !== 'undefined') {
            TEAM_COLOR_MAP[teamKeyName] = select.value;
        }
        systemDatabase.customColors[teamKeyName] = select.value;
    }); 
    return "Đã lưu cấu hình Màu Đội Hình.";
}

window.renderModalTeamColorsConfig = renderModalTeamColorsConfig;
window.handleModalColorChange = handleModalColorChange;
window.filterAvailableModalColors = filterAvailableModalColors;
window.saveModalTeamColorsConfiguration = saveModalTeamColorsConfiguration;
