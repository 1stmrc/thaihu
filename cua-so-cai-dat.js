// Tên file: cai-dat-ai.js
// Chức năng: Cấu hình Google Gemini API Key (kèm nút Mắt + Copy) & Bộ tự động trích xuất toàn bộ luật chơi + dữ liệu sống của Web để AI tự hiểu khi trả lời.
// Con của file: index.html

const AI_CONFIG_STORAGE_KEY = 'THAIHU_AI_CONFIG_V1';

const DEFAULT_WEB_SYSTEM_RULES = [
    "Bạn là trợ lý phân tích dữ liệu chuyên sâu của hệ thống Quản Lý Võ Lâm 2 (gồm 3 phân hệ: Thái Hư, Thương Nhân, Sát Thủ).",
    "LUẬT CHƠI & CÔNG THỨC CỐT LÕI CỦA WEB:",
    "1. Thái Hư: Lượt 1 miễn phí nhận 24 Nguyên Liệu (NL). Lượt 2 và Lượt 3 tốn 1 Vé (hoặc 50 Ngân Phiếu) mỗi lượt, nhận +48 NL/lượt. Nếu tài khoản đi đủ mốc tối đa (Max 2 hoặc Max 3 lượt) và không bị thất bại thì được Hoàn Vàng cố định (mặc định 16v/acc). Lợi nhuận = (Tổng NL * Giá NL) + Hoàn Vàng - (Số Vé tốn * Giá Vé).",
    "2. Sự Kiện: Nếu Sự Kiện đang 'Hết hạn' hoặc 'Chưa tới', toàn bộ NL nhận được tự động ngắt về 0 (chỉ tính tiền vàng). Nếu 'Đang chạy', tính đủ NL.",
    "3. Thương Nhân: Tính tổng chuyến chạy, tổng vàng thu được và hiệu suất Vàng/Giờ dựa trên đồng hồ bấm giờ.",
    "4. Sát Thủ: Theo dõi số lượt hoàn thành/thất bại, tính vàng và NL sự kiện tương ứng.",
    "5. Quy tắc trả lời: Trả lời thẳng vào trọng tâm, tính toán chính xác bằng số liệu thực tế từ [DỮ LIỆU TRỰC TIẾP TRÊN WEB] được đính kèm bên dưới, không yêu cầu người dùng cung cấp lại giá cả hay thông số."
].join("\n");

function getSavedAIConfig() {
    try {
        const raw = localStorage.getItem(AI_CONFIG_STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            return {
                apiKey: parsed.apiKey || '',
                temperature: parsed.temperature || '0.2',
                autoAnalyze: !!parsed.autoAnalyze,
                systemPrompt: parsed.systemPrompt || DEFAULT_WEB_SYSTEM_RULES
            };
        }
    } catch (e) {}
    return {
        apiKey: '',
        temperature: '0.2',
        autoAnalyze: false,
        systemPrompt: DEFAULT_WEB_SYSTEM_RULES
    };
}

function renderModalTabAISettings() {
    const container = document.getElementById('modal-tab-ai');
    if (!container) return;

    const cfg = getSavedAIConfig();

    container.innerHTML = `
        <div class="space-y-3 text-xs text-gray-200 pr-1">
            <!-- 1. Nhập Gemini API Key + Nút Mắt + Nút Copy -->
            <div class="bg-gray-950/80 p-3 rounded-xl border border-gray-800 space-y-2.5">
                <div class="flex items-center justify-between">
                    <label class="text-[11px] font-bold text-cyan-400 uppercase flex items-center gap-1.5">
                        <i class="fa-solid fa-key"></i> 1. Google Gemini API Key
                    </label>
                    <span id="ai-key-status-badge" class="text-[10px] px-2 py-0.5 rounded font-bold ${cfg.apiKey ? 'bg-emerald-950 text-emerald-400 border border-emerald-700' : 'bg-gray-800 text-gray-400'}">
                        ${cfg.apiKey ? 'Đã lưu Key' : 'Chưa nhập Key'}
                    </span>
                </div>

                <div class="relative flex items-center">
                    <input type="password" id="ai-cfg-apikey" value="${cfg.apiKey}" placeholder="Dán mã Gemini API Key (AIzaSy...) vào đây" class="w-full bg-gray-900 border border-gray-700 rounded-lg pl-3 pr-20 py-2 text-emerald-300 font-mono text-xs focus:border-cyan-500 focus:outline-none">
                    
                    <!-- Cụm 2 nút Mắt & Copy nằm gọn bên phải ô nhập -->
                    <div class="absolute right-2 flex items-center gap-1.5">
                        <button type="button" onclick="toggleAIKeyVisibility()" class="w-7 h-7 rounded bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-amber-400 flex items-center justify-center transition cursor-pointer" title="Hiện / Ẩn API Key">
                            <i id="ai-key-eye-icon" class="fa-solid fa-eye"></i>
                        </button>
                        <button type="button" onclick="copyAIKeyToClipboard()" class="w-7 h-7 rounded bg-gray-800 hover:bg-cyan-700 text-gray-300 hover:text-white flex items-center justify-center transition cursor-pointer" title="Copy API Key">
                            <i id="ai-key-copy-icon" class="fa-regular fa-copy"></i>
                        </button>
                    </div>
                </div>

                <div class="flex items-center justify-between pt-0.5">
                    <button type="button" onclick="testGeminiKeyConnection()" class="bg-cyan-700 hover:bg-cyan-600 text-white font-bold px-3 py-1.5 rounded-lg text-[11px] transition cursor-pointer flex items-center gap-1.5">
                        <i class="fa-solid fa-bolt"></i> Kiểm Tra Kết Nối Key
                    </button>
                    <span id="ai-test-result" class="text-[11px] text-gray-400 italic"></span>
                </div>
            </div>

            <!-- 2. Cách AI Suy Luận & Bộ Não Hiểu Toàn Bộ Web -->
            <div class="bg-gray-950/80 p-3 rounded-xl border border-gray-800 space-y-2.5">
                <div class="flex items-center justify-between">
                    <label class="text-[11px] font-bold text-amber-400 uppercase flex items-center gap-1.5">
                        <i class="fa-solid fa-brain"></i> 2. Quy Tắc Đọc Dữ Liệu Web
                    </label>
                    <select id="ai-cfg-temp" class="bg-gray-900 border border-gray-700 rounded-lg px-2.5 py-1 text-[11px] text-amber-300 font-bold cursor-pointer focus:outline-none">
                        <option value="0.1" ${cfg.temperature === '0.1' ? 'selected' : ''}>Tính toán chuẩn xác (0.1)</option>
                        <option value="0.3" ${cfg.temperature === '0.3' ? 'selected' : ''}>Cân bằng & Tư vấn (0.3)</option>
                        <option value="0.7" ${cfg.temperature === '0.7' ? 'selected' : ''}>Phân tích mở rộng (0.7)</option>
                    </select>
                </div>

                <p class="text-[11px] text-gray-400 leading-relaxed">
                    * Khi bạn đặt câu hỏi ở khung Chat AI, hệ thống sẽ <span class="text-cyan-300 font-bold">tự động đính kèm ngầm</span> toàn bộ bảng giá hiện tại, trạng thái sự kiện, lượt đi và Ngân Phiếu của 60 acc để AI trả lời ngay mà không cần bạn nhắc lại.
                </p>

                <div>
                    <div class="flex items-center justify-between mb-1">
                        <span class="text-[10px] text-gray-400 font-bold">Bản đồ luật chơi mặc định của Web:</span>
                        <button type="button" onclick="resetDefaultWebRulesPrompt()" class="text-[10px] text-cyan-400 hover:underline cursor-pointer">Khôi phục luật chuẩn</button>
                    </div>
                    <textarea id="ai-cfg-prompt" rows="5" class="w-full bg-gray-900 border border-gray-700 rounded-lg p-2 text-[11px] text-gray-300 leading-relaxed focus:border-cyan-500 focus:outline-none custom-scrollbar">${cfg.systemPrompt}</textarea>
                </div>

                <label class="flex items-center gap-2 cursor-pointer pt-0.5">
                    <input type="checkbox" id="ai-cfg-auto" ${cfg.autoAnalyze ? 'checked' : ''} class="rounded text-cyan-500 focus:ring-0 cursor-pointer">
                    <span class="text-[11px] text-gray-300">Tự động phân tích & gợi ý xếp đội hình tối ưu khi mở bảng</span>
                </label>
            </div>

            <!-- Nút Lưu Riêng -->
            <button type="button" onclick="saveAIConfigSettings()" class="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-black py-2.5 rounded-xl shadow transition cursor-pointer uppercase tracking-wider text-xs">
                <i class="fa-solid fa-floppy-disk mr-1"></i> Lưu Cấu Hình Gemini AI
            </button>
        </div>
    `;
}

function toggleAIKeyVisibility() {
    const input = document.getElementById('ai-cfg-apikey');
    const icon = document.getElementById('ai-key-eye-icon');
    if (!input) return;
    if (input.type === 'password') {
        input.type = 'text';
        if (icon) icon.className = 'fa-solid fa-eye-slash text-amber-400';
    } else {
        input.type = 'password';
        if (icon) icon.className = 'fa-solid fa-eye';
    }
}

function copyAIKeyToClipboard() {
    const input = document.getElementById('ai-cfg-apikey');
    const icon = document.getElementById('ai-key-copy-icon');
    if (!input || !input.value.trim()) {
        alert('Chưa có API Key để copy!');
        return;
    }
    navigator.clipboard.writeText(input.value.trim()).then(() => {
        if (icon) icon.className = 'fa-solid fa-check text-emerald-400';
        if (typeof showSystemToastNotification === 'function') {
            showSystemToastNotification('📋 Đã copy Gemini API Key vào bộ nhớ tạm!', 'success');
        }
        setTimeout(() => {
            if (icon) icon.className = 'fa-regular fa-copy';
        }, 1500);
    });
}

function resetDefaultWebRulesPrompt() {
    const promptEl = document.getElementById('ai-cfg-prompt');
    if (promptEl) {
        promptEl.value = DEFAULT_WEB_SYSTEM_RULES;
    }
}

function saveAIConfigSettings() {
    const configData = {
        apiKey: (document.getElementById('ai-cfg-apikey')?.value || '').trim(),
        temperature: document.getElementById('ai-cfg-temp')?.value || '0.2',
        systemPrompt: (document.getElementById('ai-cfg-prompt')?.value || DEFAULT_WEB_SYSTEM_RULES).trim(),
        autoAnalyze: document.getElementById('ai-cfg-auto')?.checked || false
    };
    localStorage.setItem(AI_CONFIG_STORAGE_KEY, JSON.stringify(configData));

    const badge = document.getElementById('ai-key-status-badge');
    if (badge) {
        badge.textContent = configData.apiKey ? 'Đã lưu Key' : 'Chưa nhập Key';
        badge.className = configData.apiKey
            ? 'text-[10px] px-2 py-0.5 rounded font-bold bg-emerald-950 text-emerald-400 border border-emerald-700'
            : 'text-[10px] px-2 py-0.5 rounded font-bold bg-gray-800 text-gray-400';
    }
    if (typeof logUserAction === 'function') logUserAction('Đã lưu cấu hình Google Gemini AI.');
    if (typeof showSystemToastNotification === 'function') {
        showSystemToastNotification('✅ Đã lưu cấu hình Gemini AI!', 'success');
    } else {
        alert('✅ Đã lưu cấu hình Gemini AI!');
    }
}

async function testGeminiKeyConnection() {
    const apiKey = (document.getElementById('ai-cfg-apikey')?.value || '').trim();
    const resLabel = document.getElementById('ai-test-result');

    if (!apiKey) {
        if (resLabel) resLabel.innerHTML = '<span class="text-rose-400 font-bold">Vui lòng dán Key trước!</span>';
        return;
    }

    if (resLabel) resLabel.innerHTML = '<span class="text-amber-300">Đang kiểm tra với Google...</span>';

    try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
        const resp = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: 'Ok' }] }] })
        });
        if (resp.ok) {
            if (resLabel) resLabel.innerHTML = '<span class="text-emerald-400 font-bold">✔ Key hoạt động tốt!</span>';
        } else {
            const errData = await resp.json().catch(() => ({}));
            const msg = errData?.error?.message || 'Key không hợp lệ hoặc hết hạn mức!';
            if (resLabel) resLabel.innerHTML = `<span class="text-rose-400 font-bold">✖ Lỗi: ${msg}</span>`;
        }
    } catch (e) {
        if (resLabel) resLabel.innerHTML = '<span class="text-rose-400 font-bold">✖ Lỗi kết nối mạng!</span>';
    }
}

// ============================================================================
// BỘ TRÍCH XUẤT NGỮ CẢNH TOÀN BỘ WEB (DÙNG CHO BOX CHAT AI GỌI KHI HỎI)
// ============================================================================
function buildFullWebContextForAI() {
    const cfg = getSavedAIConfig();
    const matPrice = document.getElementById('input-material-price')?.value || localStorage.getItem('HEADER_MAT_PRICE') || '0.25';
    const goldRate = document.getElementById('input-gold-rate')?.value || localStorage.getItem('HEADER_GOLD_RATE') || '155.000';
    const ticketPrice = document.getElementById('input-ticket-price')?.value || localStorage.getItem('HEADER_TICKET_PRICE') || '24';
    const refundPrice = document.getElementById('input-refund-price')?.value || localStorage.getItem('HEADER_REFUND_PRICE') || '16';

    let eventInfo = 'Không rõ';
    if (typeof EventManager !== 'undefined') {
        const ev = EventManager.getActiveEvent();
        if (ev) {
            const today = (typeof getVietnamCurrentDateString === 'function') ? getVietnamCurrentDateString() : new Date().toISOString().slice(0, 10);
            const activeState = (today >= ev.startDate && today <= ev.endDate) ? 'ĐANG CHẠY (Có tính NL)' : 'HẾT HẠN / CHƯA TỚI (Ngắt NL = 0)';
            eventInfo = `${ev.name} (${ev.startDate} -> ${ev.endDate}) | Trạng thái: ${activeState}`;
        }
    }

    let summaryLines = [];
    if (typeof systemDatabase !== 'undefined' && systemDatabase.members) {
        const members = Object.values(systemDatabase.members).filter(m => m && m.name);
        let totalTHRuns = 0, totalTHMax = 0, totalTNRuns = 0, totalSTRuns = 0;
        let richNPList = [];
        let remainingTHList = [];

        members.forEach(m => {
            const cur = m.currentRuns || 0;
            const max = m.maxRuns || 3;
            totalTHRuns += cur;
            totalTHMax += max;
            totalTNRuns += (m.merchantRuns || 0);
            totalSTRuns += (m.satThuRuns || 0);

            if ((m.nganPhieu || 0) >= 50) {
                richNPList.push(`${m.name}(${m.nganPhieu}NP)`);
            }
            if (cur < max) {
                remainingTHList.push(`${m.name}[${cur}/${max}]`);
            }
        });

        summaryLines.push(`- Tổng số tài khoản đang quản lý: ${members.length} acc.`);
        summaryLines.push(`- Tiến độ Thái Hư hôm nay: Đã đi ${totalTHRuns}/${totalTHMax} lượt. Còn ${remainingTHList.length} acc chưa đi hết lượt.`);
        summaryLines.push(`- Tiến độ Thương Nhân hôm nay: Đã chạy ${totalTNRuns} chuyến.`);
        summaryLines.push(`- Tiến độ Sát Thủ hôm nay: Đã hoàn thành ${totalSTRuns} lượt.`);
        summaryLines.push(`- Danh sách acc dư Ngân Phiếu (>=50 NP): ${richNPList.length > 0 ? richNPList.join(', ') : 'Không có'}.`);
    }

    return [
        "=== CHỈ THỊ HỆ THỐNG ===",
        cfg.systemPrompt,
        "",
        "=== DỮ LIỆU TRỰC TIẾP TRÊN WEB HIỆN TẠI ===",
        `- Giá Nguyên Liệu (NL): ${matPrice} vàng/cái`,
        `- Tỷ giá quy đổi: ${goldRate} VNĐ / 1.000 vàng`,
        `- Giá Vé Thái Hư: ${ticketPrice} vàng/vé`,
        `- Tiền Hoàn Vàng khi đi đủ Max lượt: ${refundPrice} vàng/acc`,
        `- Sự Kiện hiện hành: ${eventInfo}`,
        ...summaryLines
    ].join("\n");
}

window.renderModalTabAISettings = renderModalTabAISettings;
window.toggleAIKeyVisibility = toggleAIKeyVisibility;
window.copyAIKeyToClipboard = copyAIKeyToClipboard;
window.resetDefaultWebRulesPrompt = resetDefaultWebRulesPrompt;
window.saveAIConfigSettings = saveAIConfigSettings;
window.testGeminiKeyConnection = testGeminiKeyConnection;
window.getSavedAIConfig = getSavedAIConfig;
window.buildFullWebContextForAI = buildFullWebContextForAI;
