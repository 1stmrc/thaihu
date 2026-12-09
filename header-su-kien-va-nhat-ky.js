// Tên file: header-su-kien-va-nhat-ky.js
// Chức năng: Gắn sự kiện real-time cho ô nhập liệu Header và điều phối các nút bấm Preset/File kèm ghi nhật ký thao tác.

function attachHeaderInputAutoSaveListeners() {
    let matEl = document.getElementById('input-material-price');
    let goldEl = document.getElementById('input-gold-rate');
    let ticketEl = document.getElementById('input-ticket-price');
    let refundEl = document.getElementById('input-refund-price');

    const handleUpdate = () => {
        if (typeof saveHeaderInputsState === 'function') saveHeaderInputsState();
        if (typeof calculateRealtimeProfits === 'function') calculateRealtimeProfits();
        if (typeof runActivitiesComparisonCalculation === 'function') runActivitiesComparisonCalculation();
    };

    if (matEl) {
        matEl.addEventListener('input', handleUpdate);
        matEl.addEventListener('change', () => handleHeaderInputChangeWithLog('Giá Nguyên Liệu', matEl.value));
    }
    if (goldEl) {
        goldEl.addEventListener('input', () => {
            if (typeof formatVNDInput === 'function') formatVNDInput(goldEl);
            handleUpdate();
        });
        goldEl.addEventListener('change', () => handleHeaderInputChangeWithLog('Tỷ Giá 1K Vàng', goldEl.value));
    }
    if (ticketEl) {
        ticketEl.addEventListener('input', handleUpdate);
        ticketEl.addEventListener('change', () => handleHeaderInputChangeWithLog('Giá Vé', ticketEl.value));
    }
    if (refundEl) {
        refundEl.addEventListener('input', handleUpdate);
        refundEl.addEventListener('change', () => handleHeaderInputChangeWithLog('Tiền Hoàn Vàng', refundEl.value));
    }
}

function handleHeaderInputChangeWithLog(label, value) {
    if (typeof saveHeaderInputsState === 'function') saveHeaderInputsState();
    if (typeof logUserAction === 'function') {
        logUserAction(`Đã thay đổi ${label}: ${value}`);
    }
}

function handleResetToDefaultWithLog() {
    if (typeof clearSavedHeaderStorage === 'function') clearSavedHeaderStorage();
    if (typeof resetToHardcodedDefault === 'function') resetToHardcodedDefault();
    if (typeof logUserAction === 'function') logUserAction("Đã khôi phục về Cấu Hình Gốc mặc định");
}

function handleSaveTemplateWithLog() {
    if (typeof saveHeaderInputsState === 'function') saveHeaderInputsState();
    if (typeof saveCurrentAsDefaultTemplate === 'function') saveCurrentAsDefaultTemplate();
    if (typeof logUserAction === 'function') logUserAction("Đã lưu trạng thái hiện tại làm Mẫu Mặc Định");
}

function handlePresetSelectChangeWithLog(selectEl) {
    if (typeof loadSelectedPresetStrategyPipeline === 'function') loadSelectedPresetStrategyPipeline();
    if (selectEl && selectEl.value && typeof logUserAction === 'function') {
        logUserAction(`Đã nạp Sơ đồ chiến thuật: [ ${selectEl.options[selectEl.selectedIndex].text} ]`);
    }
}

function handleSavePresetWithLog() {
    if (typeof saveCurrentLineupsAsPreset === 'function') saveCurrentLineupsAsPreset();
    if (typeof logUserAction === 'function') logUserAction("Đã lưu Sơ đồ chiến thuật mới");
}

function handleDeletePresetWithLog() {
    let selectEl = document.getElementById('preset-combo-selector');
    let presetName = selectEl && selectEl.selectedIndex >= 0 ? selectEl.options[selectEl.selectedIndex].text : "";
    if (typeof deleteCurrentSelectedPreset === 'function') deleteCurrentSelectedPreset();
    if (presetName && typeof logUserAction === 'function') logUserAction(`Đã xóa Sơ đồ chiến thuật: [ ${presetName} ]`);
}

function handleExportWithLog() {
    if (typeof saveHeaderInputsState === 'function') saveHeaderInputsState();
    if (typeof exportFullConfigurationState === 'function') exportFullConfigurationState();
    if (typeof logUserAction === 'function') logUserAction("Đã Xuất File cấu hình hệ thống (.json)");
}

function handleImportWithLog(event) {
    if (typeof importFullConfigurationState === 'function') importFullConfigurationState(event);
    if (typeof logUserAction === 'function') logUserAction("Đã Nạp File cấu hình thành công");
}

window.attachHeaderInputAutoSaveListeners = attachHeaderInputAutoSaveListeners;
window.handleHeaderInputChangeWithLog = handleHeaderInputChangeWithLog;
window.handleResetToDefaultWithLog = handleResetToDefaultWithLog;
window.handleSaveTemplateWithLog = handleSaveTemplateWithLog;
window.handlePresetSelectChangeWithLog = handlePresetSelectChangeWithLog;
window.handleSavePresetWithLog = handleSavePresetWithLog;
window.handleDeletePresetWithLog = handleDeletePresetWithLog;
window.handleExportWithLog = handleExportWithLog;
window.handleImportWithLog = handleImportWithLog;
