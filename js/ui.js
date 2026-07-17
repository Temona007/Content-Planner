/* Shared UI helpers: toast, modal, formatting */

const UI = (() => {
  function toast(message, type = '') {
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    document.getElementById('toast-container').appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateX(20px)';
      el.style.transition = '0.3s';
      setTimeout(() => el.remove(), 300);
    }, 2800);
  }

  function initials(name) {
    return (name || '?')
      .split(/\s+/)
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso + (iso.length === 10 ? 'T12:00:00' : ''));
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function statusLabel(s) {
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  function platformClass(p) {
    return String(p || '').toLowerCase().replace(/\s+/g, '');
  }

  function closeSidebar() {
    document.getElementById('sidebar')?.classList.remove('open');
    document.getElementById('sidebar-overlay')?.classList.remove('show');
  }

  function openSidebar() {
    document.getElementById('sidebar')?.classList.add('open');
    document.getElementById('sidebar-overlay')?.classList.add('show');
  }

  function showModal({ title, body, footer, wide = false }) {
    const root = document.getElementById('modal-root');
    const modal = document.getElementById('modal');
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = body;
    document.getElementById('modal-footer').innerHTML = footer || '';
    modal.classList.toggle('wide', wide);
    root.classList.remove('hidden');
    const first = root.querySelector('input, select, textarea, button:not([data-close-modal])');
    first?.focus();
  }

  function closeModal() {
    document.getElementById('modal-root')?.classList.add('hidden');
  }

  function confirmDialog({ title, message, confirmLabel = 'Delete', danger = true }) {
    return new Promise((resolve) => {
      let settled = false;
      const finish = (value) => {
        if (settled) return;
        settled = true;
        closeModal();
        resolve(value);
      };
      showModal({
        title,
        body: `<p class="text-sm" style="color:var(--slate)">${escapeHtml(message)}</p>`,
        footer: `
          <button type="button" class="btn btn-secondary" data-confirm-cancel>Cancel</button>
          <button type="button" class="btn ${danger ? 'btn-danger' : 'btn-primary'}" id="confirm-ok">${escapeHtml(confirmLabel)}</button>
        `,
      });
      document.getElementById('confirm-ok')?.addEventListener('click', () => finish(true), { once: true });
      document.querySelectorAll('[data-confirm-cancel], [data-close-modal]').forEach((btn) => {
        btn.addEventListener('click', () => finish(false), { once: true });
      });
    });
  }

  function tagBadges(tagIds, tags) {
    return (tagIds || [])
      .map((id) => {
        const t = tags.find((x) => x.id === id);
        return t ? `<span class="badge tag">${escapeHtml(t.name)}</span>` : '';
      })
      .join('');
  }

  function optionList(items, selected, valueKey = null, labelKey = null) {
    return items
      .map((item) => {
        const val = valueKey ? item[valueKey] : item;
        const label = labelKey ? item[labelKey] : item;
        const sel = String(val) === String(selected) ? 'selected' : '';
        return `<option value="${escapeHtml(val)}" ${sel}>${escapeHtml(label)}</option>`;
      })
      .join('');
  }

  return {
    toast,
    initials,
    escapeHtml,
    formatDate,
    statusLabel,
    platformClass,
    closeSidebar,
    openSidebar,
    showModal,
    closeModal,
    confirmDialog,
    tagBadges,
    optionList,
  };
})();
