// File: thu-gon-thai-hu.js
(function () {
  const BTN_ID = 'btn-toggle-thai-hu-header';
  let isCollapsed = false;
  let rafPending = false;

  // Tìm chính xác thẻ <button> (hoặc tab clickable) theo chữ
  function findTabButton(keyword) {
    const els = document.querySelectorAll('button, [role="tab"], a, div, span');
    for (const el of els) {
      const txt = (el.textContent || '').replace(/\s+/g, ' ').trim().toUpperCase();
      if (txt === keyword || txt.startsWith(keyword + ' ')) {
        const btn = el.closest('button, [role="tab"], a') || el;
        if (btn.offsetWidth > 0 || isCollapsed) return btn;
      }
    }
    return null;
  }

  // Tìm thanh ngang chứa các tab chính (THÁI HƯ ... LỊCH SỬ)
  function getTabContainer(thaiHuBtn, lichSuBtn) {
    if (!thaiHuBtn || !lichSuBtn) return null;
    let p = thaiHuBtn.parentElement;
    while (p && p !== document.body) {
      if (p.contains(lichSuBtn)) return p;
      p = p.parentElement;
    }
    return thaiHuBtn.parentElement;
  }

  // Tìm hàng Team Thái Hư (A, B, C... + Thêm Team) và hàng Đội hình (1..8)
  function getTeamAndFormationRows(tabContainer) {
    let addTeamBtn = null;
    for (const b of document.querySelectorAll('button')) {
      if ((b.textContent || '').includes('Thêm Team')) {
        addTeamBtn = b;
        break;
      }
    }
    if (!addTeamBtn) return { teamRow: null, formationRow: null };

    let teamRow = addTeamBtn.parentElement;
    while (teamRow && teamRow !== document.body) {
      if (tabContainer && teamRow.parentElement === tabContainer.parentElement) break;
      if (teamRow.offsetHeight > 25 && teamRow.offsetHeight < 95 && teamRow.offsetWidth > 400) break;
      teamRow = teamRow.parentElement;
    }

    // Hàng kế tiếp teamRow (không chứa bảng dữ liệu) chính là hàng Đội hình 1..8
    let formationRow = teamRow ? teamRow.nextElementSibling : null;
    while (formationRow && formationRow.tagName === 'TABLE') {
      formationRow = formationRow.nextElementSibling;
    }

    return { teamRow, formationRow };
  }

  // Kiểm tra có đang đứng ở tab THÁI HƯ không
  function isInThaiHuTab(thaiHuBtn, otherBtn) {
    if (!thaiHuBtn) return false;

    const cls = (thaiHuBtn.className || '').toLowerCase();
    if (
      cls.includes('bg-blue') ||
      cls.includes('bg-sky') ||
      cls.includes('bg-indigo') ||
      cls.includes('active') ||
      cls.includes('selected')
    ) {
      return true;
    }

    if (otherBtn) {
      const bg1 = window.getComputedStyle(thaiHuBtn).backgroundColor;
      const bg2 = window.getComputedStyle(otherBtn).backgroundColor;
      if (bg1 && bg2 && bg1 !== bg2 && bg1 !== 'rgba(0, 0, 0, 0)') {
        return true;
      }
    }

    return false;
  }

  function getOrCreateButton() {
    let btn = document.getElementById(BTN_ID);
    if (!btn) {
      btn = document.createElement('button');
      btn.id = BTN_ID;
      btn.type = 'button';
      Object.assign(btn.style, {
        marginLeft: 'auto',
        padding: '6px 12px',
        borderRadius: '8px',
        border: '1px solid rgba(148, 163, 184, 0.45)',
        backgroundColor: '#1e2433',
        color: '#e2e8f0',
        fontSize: '12px',
        fontWeight: '700',
        cursor: 'pointer',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        whiteSpace: 'nowrap',
        flexShrink: '0'
      });

      btn.addEventListener('mouseenter', () => {
        btn.style.backgroundColor = '#2b3448';
        btn.style.borderColor = '#60a5fa';
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.backgroundColor = '#1e2433';
        btn.style.borderColor = 'rgba(148, 163, 184, 0.45)';
      });

      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        isCollapsed = !isCollapsed;
        syncUI();
      });
    }
    return btn;
  }

  // Gắn nút vào cuối một hàng ngang và đẩy sát mép phải
  function placeAtEndOfRow(btn, row) {
    if (!btn || !row) return;
    const cs = window.getComputedStyle(row);
    if (!cs.display.includes('flex')) {
      row.style.display = 'flex';
      row.style.alignItems = 'center';
    }
    row.style.width = '100%';
    if (btn.parentElement !== row || row.lastElementChild !== btn) {
      row.appendChild(btn);
    }
  }

  function syncUI() {
    const thaiHuBtn = findTabButton('THÁI HƯ');
    const thuongNhanBtn = findTabButton('THƯƠNG NHÂN');
    const lichSuBtn = findTabButton('LỊCH SỬ');
    const tabContainer = getTabContainer(thaiHuBtn, lichSuBtn || thuongNhanBtn);

    if (!thaiHuBtn || !tabContainer) return;

    const { teamRow, formationRow } = getTeamAndFormationRows(tabContainer);
    const btn = getOrCreateButton();
    const onThaiHu = isInThaiHuTab(thaiHuBtn, thuongNhanBtn || lichSuBtn);

    // Ở các tab khác -> ẩn nút này, giữ nguyên thanh tab
    if (!onThaiHu) {
      isCollapsed = false;
      btn.style.setProperty('display', 'none', 'important');
      tabContainer.style.removeProperty('display');
      if (teamRow) teamRow.style.removeProperty('display');
      return;
    }

    btn.style.removeProperty('display');
    btn.style.display = 'inline-flex';

    if (isCollapsed) {
      btn.innerHTML = '<span>▼</span><span>Mở rộng</span>';
      if (formationRow) {
        placeAtEndOfRow(btn, formationRow);
      }
      tabContainer.style.setProperty('display', 'none', 'important');
      if (teamRow) teamRow.style.setProperty('display', 'none', 'important');
    } else {
      btn.innerHTML = '<span>▲</span><span>Thu nhỏ</span>';
      tabContainer.style.removeProperty('display');
      if (teamRow) teamRow.style.removeProperty('display');
      placeAtEndOfRow(btn, tabContainer);
    }
  }

  function scheduleSync() {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(() => {
      rafPending = false;
      syncUI();
    });
  }

  function init() {
    syncUI();
    setTimeout(syncUI, 150);
    setTimeout(syncUI, 500);

    document.addEventListener('click', () => setTimeout(syncUI, 30));

    const observer = new MutationObserver(scheduleSync);
    observer.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
