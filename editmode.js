/* ===================================================================
   Obrempong Rehab — click-to-edit overlay ("editing mode")
   Highlights every editable part of the current page. Click one to
   change its text and/or text color through a small popover, right
   where you clicked. Uses the same data-editable hooks and storage
   as the chat commands, so edits made here show up the same way —
   live on this browser, not for other visitors or devices.
=================================================================== */

window.EditMode = (function () {
  let active = false;
  let badge = null;
  let popover = null;
  const SESSION_KEY = 'site:editmode';

  function isActive() {
    return active;
  }

  function labelFor(key, el) {
    if (key.startsWith('auto-')) {
      const tag = el.tagName.toLowerCase();
      const snippet = el.textContent.trim().slice(0, 34);
      return `${tag} — "${snippet}${el.textContent.trim().length > 34 ? '…' : ''}"`;
    }
    return key
      .replace(/^treatment-/, '')
      .replace(/-/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
  }

  function buildBadge() {
    badge = document.createElement('div');
    badge.className = 'editmode-badge';
    badge.innerHTML = `
      <span>✏️ Editing mode — click any highlighted text to edit it (stays on as you browse other pages)</span>
      <button type="button" class="editmode-done">Done</button>
    `;
    document.body.appendChild(badge);
    badge.querySelector('.editmode-done').addEventListener('click', exit);
  }

  function closePopover() {
    if (popover) {
      popover.remove();
      popover = null;
    }
  }

  function openPopoverFor(el) {
    closePopover();
    const key = el.getAttribute('data-editable');
    const currentText = el.textContent.trim();
    const currentColor = rgbToHex(getComputedStyle(el).color);

    popover = document.createElement('div');
    popover.className = 'editmode-popover';
    popover.innerHTML = `
      <div class="editmode-popover-head">Editing: ${labelFor(key, el)}</div>
      <label>Text</label>
      <textarea class="editmode-text">${escapeHtml(currentText)}</textarea>
      <label>Text color</label>
      <div class="editmode-color-row">
        <input type="color" class="editmode-color" value="${currentColor}">
        <span class="editmode-color-hex">${currentColor}</span>
      </div>
      <div class="editmode-actions">
        <button type="button" class="btn-cancel editmode-cancel">Cancel</button>
        <button type="button" class="btn-post editmode-save">Save</button>
      </div>
    `;
    document.body.appendChild(popover);

    // position near the clicked element, kept on-screen
    const rect = el.getBoundingClientRect();
    const top = Math.min(window.scrollY + rect.bottom + 10, window.scrollY + document.documentElement.scrollHeight - 260);
    let left = window.scrollX + rect.left;
    const maxLeft = window.scrollX + document.documentElement.clientWidth - 320;
    if (left > maxLeft) left = maxLeft;
    if (left < 12) left = 12;
    popover.style.top = top + 'px';
    popover.style.left = left + 'px';

    const colorInput = popover.querySelector('.editmode-color');
    const colorHex = popover.querySelector('.editmode-color-hex');
    colorInput.addEventListener('input', () => { colorHex.textContent = colorInput.value; });

    popover.querySelector('.editmode-cancel').addEventListener('click', closePopover);
    popover.querySelector('.editmode-save').addEventListener('click', () => {
      const newText = popover.querySelector('.editmode-text').value.trim();
      const newColor = colorInput.value;
      if (newText && newText !== currentText) window.Admin.setEditableText(key, newText);
      if (newColor && newColor !== currentColor) window.Admin.setEditableColor(key, newColor);
      closePopover();
    });
  }

  function rgbToHex(rgb) {
    const m = rgb.match(/\d+/g);
    if (!m) return '#000000';
    return '#' + m.slice(0, 3).map((n) => Number(n).toString(16).padStart(2, '0')).join('');
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function onClick(e) {
    const el = e.target.closest('[data-editable]');
    if (!el) { closePopover(); return; }
    e.preventDefault();
    e.stopPropagation();
    openPopoverFor(el);
  }

  function enter() {
    if (active) return;
    active = true;
    sessionStorage.setItem(SESSION_KEY, '1');
    document.body.classList.add('admin-edit-mode');
    document.addEventListener('click', onClick, true);
    buildBadge();
  }

  function exit() {
    if (!active) return;
    active = false;
    sessionStorage.removeItem(SESSION_KEY);
    document.body.classList.remove('admin-edit-mode');
    document.removeEventListener('click', onClick, true);
    closePopover();
    if (badge) { badge.remove(); badge = null; }
  }

  // Resume editing mode automatically when navigating to a new page,
  // as long as it was switched on and the passcode is still unlocked
  // for this browser session.
  function tryAutoResume() {
    if (sessionStorage.getItem(SESSION_KEY) === '1' && window.Admin && window.Admin.isUnlocked()) {
      enter();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', tryAutoResume);
  } else {
    tryAutoResume();
  }

  return { enter, exit, isActive };
})();
