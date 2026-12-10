// File: thu-gon-thai-hu.js
(function () {
  const BTN_ID = 'btn-toggle-thai-hu-header';
  const STATE_KEY = 'thai_hu_header_collapsed';
  let isCollapsed = localStorage.getItem(STATE_KEY) === '1';

  // Tìm đúng nút tab "THÁI HƯ" và "THƯƠNG NHÂN" để lấy chính xác hàng chứa các tab
  function getTabRowInfo() {
    const all = Array.from(document.querySelectorAll('button, a, div, span'));
    let thaiHuEl = null;
    let thuongNhanEl = null;

    for (const el of all) {
      if (el.children.length > 3) continue;
      const txt = (el.textContent || '').replace(/\s+/g, ' ').trim().toUpperCase();
      if (!thaiHuEl && (txt === 'THÁI HƯ' || txt.startsWith('THÁI HƯ '))) {
        thaiHuEl = el;
      }
      if (!thuongNhanEl && txt.includes('THƯƠNG NHÂN')) {
        thuongNhanEl = el;
      }
      if (thaiHuEl && thuongNhanEl) break;
    }

    if (!thaiHuEl || !thuongNhanEl) return null;

    // Tìm thẻ cha chung gần nhất của THÁI HƯ và THƯƠNG NHÂN -> chính là hàng chứa dãy tab
    let tabContainer = thaiHuEl.parentElement;
    while (tabContainer && tabContainer !== document.body) {
      if (tabContainer.contains(thuongNhanEl)) {
        break;
      }
      tabContainer = tabContainer.parentElement;
    }

    return { thaiHuEl, thuongNhanEl, tabContainer };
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

    // Leo lên tìm đúng hàng ngang chứa các nút A, B, C và "+ Thêm Team"
    let teamRow = addTeamBtn.parentElement;
    while (teamRow && teamRow !== document.body) {
      if (tabContainer && teamRow.parentElement === tabContainer.parentElement) break;
      if (teamRow.offsetWidth > 450 && teamRow.offsetHeight < 90) break;
      teamRow = teamRow.parentElement;
    }

    // Hàng ngay dưới teamRow chính là hàng Đội hình (1..8)
    const formationRow = teamRow ? teamRow.nextElementSibling : null;
    return { teamRow, formationRow };
  }

  // Kiểm tra đang ở tab THÁI HƯ (so sánh màu nền nút THÁI HƯ với nút THƯƠNG NHÂN)
  function isThaiHuTabActive(thaiHuEl, thuongNhanEl) {
    if (!thaiHuEl || !thuongNhanEl) return false;

    const cls = (thaiHuEl.className || '').toLowerCase();
    if (
      cls.includes('active') ||
      cls.includes('selected') ||
      cls.includes('bg-blue') ||
      cls.includes('bg-sky') ||
      cls.includes('bg-indigo')
    ) {
      return true;
    }

    const bg1 = window.getComputedStyle(thaiHuEl).backgroundColor;
    const bg2 = window.getComputedStyle(thuongNhanEl).backgroundColor;
    if (bg1 && bg2 && bg1 !== bg2 && bg1 !== 'rgba(0, 0, 0, 0)') {
      return true;
    }

    // Dự phòng: nút "+ Thêm Team" đang hiển thị trên màn hình
    for (const b of document.querySelectorAll('button')) {
      if ((b.textContent || '').includes('Thêm Team') && b.offsetParent !== null) {
        return true;
      }
    }
    return false;
  }

  function getOrCreateBtn() {
    let btn = document.getElementById(BTN_ID);
    if (!btn) {
      btn = document.createElement('button');
      btn.id = BTN_ID;
      btn.type = 'button';
      Object.assign(btn.style, {
        marginLeft: 'auto',
        padding: '6px 12px',
        borderRadius: '8px',
        border: '1px solid rgba(148, 163, 184, 0.4)',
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
        btn.style.borderColor = 'rgba(148, 163, 184, 0.4)';
      });

      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        isCollapsed = !isCollapsed;
        localStorage.setItem(STATE_KEY, isCollapsed ? '1' : '0');
        render();
      });
    }
    return btn;
  }

  // Nhét nút vào cuối một hàng ngang bất kỳ (dùng flex + margin-left: auto)
  function attachToRowEnd(btn, rowEl) {
    if (!btn || !rowEl) return;
    const cs = window.getComputedStyle(rowEl);
    if (!cs.display.includes('flex')) {
      rowEl.style.display = 'flex';
      rowEl.style.alignItems = 'center';
      rowEl.style.flexWrap = 'wrap';
    }
    if (btn.parentElement !== rowEl || rowEl.lastElementChild !== btn) {
      rowEl.appendChild(btn);
    }
  }

  function setVisible(el, show) {
    if (!el) return;
    if (show) {
      if (el.dataset.prevDisplay !== undefined) {
        el.style.display = el.dataset.prevDisplay;
      } else {
        el.style.removeProperty('display');
      }
    } else {
      if (el.dataset.prevDisplay === undefined) {
        el.dataset.prevDisplay = el.style.display || '';
      }
      el.style.setProperty('display', 'none', 'important');
    }
  }

  function render() {
    const info = getTabRowInfo();
    if (!info || !info.tabContainer) return;

    const { thaiHuEl, thuongNhanEl, tabContainer } = info;
    const { teamRow, formationRow } = getTeamAndFormationRows(tabContainer);
    const btn = getOrCreateBtn();
    const onThaiHu = isThaiHuTabActive(thaiHuEl, thuongNhanEl);

    // Nếu không phải tab Thái Hư -> ẩn nút và đảm bảo thanh tab hiện bình thường
    if (!onThaiHu) {
      btn.style.setProperty('display', 'none', 'important');
      setVisible(tabContainer, true);
      setVisible(teamRow, true);
      return;
    }

    btn.style.removeProperty('display');
    btn.style.display = 'inline-flex';

    if (isCollapsed) {
      btn.innerHTML = '<span>▼</span><span>Mở rộng</span>';
      // Đưa nút xuống cuối hàng Đội hình (1..8) trước khi ẩn thanh Tab để không bị mất nút
      if (formationRow) {
        attachToRowEnd(btn, formationRow);
      }
      setVisible(tabContainer, false);
      setVisible(teamRow, false);
    } else {
      btn.innerHTML = '<span>▲</span><span>Thu nhỏ</span>';
      setVisible(tabContainer, true);
      setVisible(teamRow, true);
      // Nhét nút vào chung hàng với các tab và đẩy về cuối bên phải
      attachToRowEnd(btn, tabContainer);
    }
  }

  function init() {
    render();
    setTimeout(render, 250);
    setTimeout(render, 800);

    document.addEventListener('click', () => setTimeout(render, 50));

    // Tự gắn lại nếu giao diện render lại DOM
    const obs = new MutationObserver(() => {
      const btn = document.getElementById(BTN_ID);
      if (!btn) render();
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
