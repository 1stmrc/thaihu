// Tên file: ai-bo-nho-cau-hinh.js
// Chức năng duy nhất: Lưu trữ, đọc cấu hình Google Gemini AI & quản lý bản đồ luật chơi mặc định của Web.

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

function saveAIConfigToStorage(configData) {
    localStorage.setItem(AI_CONFIG_STORAGE_KEY, JSON.stringify(configData));
}

window.DEFAULT_WEB_SYSTEM_RULES = DEFAULT_WEB_SYSTEM_RULES;
window.getSavedAIConfig = getSavedAIConfig;
window.saveAIConfigToStorage = saveAIConfigToStorage;
