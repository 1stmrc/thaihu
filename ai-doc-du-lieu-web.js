// Tên file: ai-doc-du-lieu-web.js
// Chức năng duy nhất: Trích xuất toàn bộ biến số & dữ liệu trực tiếp trên Web làm ngữ cảnh ngầm cho AI.

function buildFullWebContextForAI() {
    const cfg = (typeof getSavedAIConfig === 'function') ? getSavedAIConfig() : { systemPrompt: '' };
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

window.buildFullWebContextForAI = buildFullWebContextForAI;
