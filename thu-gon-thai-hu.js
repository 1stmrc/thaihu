// File: thu-gon-thai-hu.js
(function () {
  const BTN_ID = 'btn-toggle-thai-hu-header';
  let isCollapsed = false;

  // Tìm chính xác hàng chứa các tab (THÁI HƯ ... LỊCH SỬ)
  function getTabRow() {
    const btns = Array.from(document.querySelectorAll('button, a, div'));
    let thaiHuBtn = null;
    let lichSuBtn = null;

    for (const el of btns) {
      if (el.children.length > 3) continue;
      const t = (el.textContent || '').replace(/\s+/g, ' ').trim().toUpperCase();
      if (!thaiHuBtn && (t === 'THÁI HƯ' || t.startsWith('THÁI HƯ '))) thaiHuBtn = el;
      if (!lichSuBtn && t.includes('LỊCH SỬ')) lichSuBtn = el;
      if (thaiHuBtn && lichSuBtn) break;
    }

    if (!thaiHuBtn || !lichSuBtn) return null;

    let row = thaiHuBtn.parentElement;
    while (row && row !== document.body) {
      if (row.contains(lichSuBtn)) break;
      row = row.parentElement;
    }
    return { thaiHuBtn, lichSuBtn, tabRow: row };
  }

  // Tìm hàng Team chính (A, B, C... + Thêm Team) và hàng Đội hình (1..8)
  function getTeamRows(tabRow) {
    let addBtn = null;
    for (const b of document.querySelectorAll('button')) {
      if ((b.textContent || '').includes('Thêm Team')) {
        addBtn = b;
        break;
      }
    }
    if (!addBtn) return { teamRow: null, formationRow: null };

    let teamRow = addBtn.parentElement;
    while (teamRow && teamRow !== document.body) {
      if (tabRow && teamRow.parentElement === tabRow.parentElement) break;
      if (teamRow.offsetWidth > 400 && teamRow.offsetHeight < 90) break;
      teamRow = teamRow.parentElement;
    }

    const formationRow = teamRow ? teamRow.nextElementSibling : null;
    return { teamRow, formationRow };
  }

  // Kiểm tra đang đứng ở tab THÁI HƯ
  function isInThaiHu(thaiHuBtn, lichSuBtn) {
    if (!thaiHuBtn || !lichSuBtn) return false;
    const cls = (thaiHuBtn.className || '').toLowerCase();
    if (cls.includes('bg-blue') || cls.includes('active') || cls.includes('selected')) {
      return true;
    }
    const bg1 = window.getComputedStyle(thaiHuBtn).backgroundColor;
    const bg2 = window.getComputedStyle(lichSuBtn).backgroundColor;
    return Boolean(bg1 && bg2 && bg1 !== bg2 && bg1 !== 'rgba(0, 0, 0, 0)');
  }

  function getButton() {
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

      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        isCollapsed = !isCollapsed;
        syncUI();
      });
    }
    return btn;
  }

  function appendToRowRight(btn, row) {
    if (!btn || !row) return;
    const cs = window.getComputedStyle(row);
    if (!cs.display.includes('flex')) {
      row.style.display = 'flex';
      row.style.alignItems = 'center';
    }
    if (btn.parentElement !== row || row.lastElementChild !== btn) {
      row.appendChild(btn);
    }
  }

  function syncUI() {
    const info = getTabRow();
    if (!info || !info.tabRow) return;

    const { thaiHuBtn, lichSuBtn, tabRow } = info;
    const { teamRow, formationRow } = getTeamRows(tabRow);
    const btn = getButton();
    const onThaiHu = isInThaiHu(thaiHuBtn, lichSuBtn);

    // Nếu sang tab khác -> luôn hiện lại tabRow, teamRow và ẩn nút này
    if (!onThaiHu) {
      isCollapsed = false;
      btn.style.setProperty('display', 'none', 'important');
      tabRow.style.removeProperty('display');
      if (teamRow) teamRow.style.removeProperty('display');
      return;
    }

    btn.style.removeProperty('display');
    btn.style.display = 'inline-flex';

    if (isCollapsed) {
      btn.innerHTML = '<span>▼</span><span>Mở rộng</span>';
      if (formationRow) {
        appendToRowRight(btn, formationRow);
      }
      tabRow.style.setProperty('display', 'none', 'important');
      if (teamRow) teamRow.style.setProperty('display', 'none', 'important');
    } else {
      btn.innerHTML = '<span>▲</span><span>Thu nhỏ</span>';
      tabRow.style.removeProperty('display');
      if (teamRow) teamRow.style.removeProperty('display');
      appendToRowRight(btn, tabRow);
    }
  }

  function start() {
    // Xóa key lưu trạng thái cũ nếu còn sót
    localStorage.removeItem('thai_hu_header_collapsed');

    syncUI();
    setInterval(() => {
      const btn = document.getElementById(BTN_ID);
      if (!btn || btn.offsetParent === null) {
        syncUI();
      }
    }, 400);

    document.addEventListener('click', () => setTimeout(syncUI, 50));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
