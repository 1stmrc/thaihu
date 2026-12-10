// Tên file: thu-gon-thai-hu.js
// Chức năng: Thêm nút Thu nhỏ / Mở rộng nằm cuối hàng Tab chính (#injection-main-tabs-container).
// Chỉ hiện khi ở tab Thái Hư; bấm Thu nhỏ sẽ ẩn thanh Tab chính và hàng Team Acc Gốc (A, B, C...), giữ nguyên hàng Đội Hình (1..8).

(function () {
  const BTN_ID = 'btn-toggle-thai-hu-header';
  let isCollapsed = false;

  function getElements() {
    const mainTabsContainer = document.getElementById('injection-main-tabs-container');
    const subZone = document.getElementById('sub-navbar-container-zone');
    // Hàng 1 trong sub-navbar-container-zone chính là hàng Team Acc Gốc (A, B, C... + Thêm Team)
    const dataTeamRow = subZone ? subZone.firstElementChild : null;
    // Hàng 2 trong sub-navbar-container-zone chính là hàng Đội Hình (1..8)
    const lineupTeamRow = subZone ? subZone.children[1] : null;

    // Tìm thanh flex bên trong #injection-main-tabs-container để nhét nút vào chung hàng và đẩy về cuối
    let tabFlexRow = null;
    if (mainTabsContainer) {
      const thaiHuBtn = Array.from(mainTabsContainer.querySelectorAll('button')).find((b) =>
        (b.textContent || '').toUpperCase().includes('THÁI HƯ')
      );
      tabFlexRow = thaiHuBtn ? thaiHuBtn.parentElement : mainTabsContainer.firstElementChild;
    }

    return { mainTabsContainer, tabFlexRow, subZone, dataTeamRow, lineupTeamRow };
  }

  // Kiểm tra chính xác có đang ở tab THÁI HƯ không
  function isInThaiHuTab() {
    const subZone = document.getElementById('sub-navbar-container-zone');
    if (subZone && subZone.classList.contains('hidden')) return false;

    const mainTabsContainer = document.getElementById('injection-main-tabs-container');
    if (!mainTabsContainer) return false;

    const buttons = Array.from(mainTabsContainer.querySelectorAll('button'));
    const thaiHuBtn = buttons.find((b) => (b.textContent || '').toUpperCase().includes('THÁI HƯ'));
    const otherBtn = buttons.find((b) => (b.textContent || '').toUpperCase().includes('THƯƠNG NHÂN'));

    if (!thaiHuBtn) return false;
    const cls = (thaiHuBtn.className || '').toLowerCase();
    if (cls.includes('bg-blue') || cls.includes('active') || cls.includes('selected')) {
      return true;
    }

    if (otherBtn) {
      const bg1 = window.getComputedStyle(thaiHuBtn).backgroundColor;
      const bg2 = window.getComputedStyle(otherBtn).backgroundColor;
      return Boolean(bg1 && bg2 && bg1 !== bg2 && bg1 !== 'rgba(0, 0, 0, 0)');
    }

    return true;
  }

  function getOrCreateButton() {
    let btn = document.getElementById(BTN_ID);
    if (!btn) {
      btn = document.createElement('button');
      btn.id = BTN_ID;
      btn.type = 'button';
      btn.className =
        'ml-auto bg-gray-900 hover:bg-gray-700 text-gray-200 border border-gray-600 hover:border-blue-400 px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shrink-0 select-none shadow';

      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        isCollapsed = !isCollapsed;
        syncThaiHuToggleUI();
      });
    }
    return btn;
  }

  function syncThaiHuToggleUI() {
    const { mainTabsContainer, tabFlexRow, dataTeamRow, lineupTeamRow } = getElements();
    if (!mainTabsContainer || !tabFlexRow) return;

    const btn = getOrCreateButton();
    const onThaiHu = isInThaiHuTab();

    // Sang các tab khác (Thương Nhân, Sát Thủ, So Sánh, Đoài, Lịch Sử) -> ẩn nút & khôi phục lại thanh tab
    if (!onThaiHu) {
      isCollapsed = false;
      btn.style.display = 'none';
      mainTabsContainer.style.display = '';
      if (dataTeamRow) dataTeamRow.style.display = '';
      return;
    }

    // Đang ở tab Thái Hư -> luôn hiện nút
    btn.style.display = 'inline-flex';

    if (isCollapsed) {
      btn.innerHTML = '<i class="fa-solid fa-chevron-down text-blue-400"></i><span>Mở rộng</span>';
      // Đưa nút xuống cuối hàng Đội Hình (1..8) trước khi ẩn thanh Tab để không bị mất nút
      if (lineupTeamRow && btn.parentElement !== lineupTeamRow) {
        lineupTeamRow.appendChild(btn);
      }
      mainTabsContainer.style.display = 'none';
      if (dataTeamRow) dataTeamRow.style.display = 'none';
    } else {
      btn.innerHTML = '<i class="fa-solid fa-chevron-up text-blue-400"></i><span>Thu nhỏ</span>';
      mainTabsContainer.style.display = '';
      if (dataTeamRow) dataTeamRow.style.display = '';
      // Nhét nút vào chung hàng với các tab và đẩy sát về cuối bên phải (ml-auto)
      if (!tabFlexRow.style.display.includes('flex') && !tabFlexRow.classList.contains('flex')) {
        tabFlexRow.style.display = 'flex';
        tabFlexRow.style.alignItems = 'center';
      }
      if (btn.parentElement !== tabFlexRow) {
        tabFlexRow.appendChild(btn);
      }
    }
  }

  // Bọc thêm vào hàm injectMainTabsComponent để hễ thanh tab được vẽ lại là nút gắn vào ngay
  const origInjectTabs = window.injectMainTabsComponent;
  if (typeof origInjectTabs === 'function') {
    window.injectMainTabsComponent = function () {
      const res = origInjectTabs.apply(this, arguments);
      syncThaiHuToggleUI();
      return res;
    };
  }

  function init() {
    syncThaiHuToggleUI();
    setTimeout(syncThaiHuToggleUI, 100);
    setTimeout(syncThaiHuToggleUI, 400);

    document.addEventListener('click', () => {
      setTimeout(syncThaiHuToggleUI, 30);
    });

    const tabsHolder = document.getElementById('injection-main-tabs-container');
    if (tabsHolder) {
      const obs = new MutationObserver(() => {
        if (!document.getElementById(BTN_ID)) {
          syncThaiHuToggleUI();
        }
      });
      obs.observe(tabsHolder, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
