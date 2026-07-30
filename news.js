/* ===================================================================
   Obrempong Rehab — news page: platform tabs + creator posting
   Posts are stored in this browser's localStorage. There's no server
   behind this static site, so a post made here only shows up on the
   device/browser it was added from — it will not appear for other
   visitors. Swap in a small backend (e.g. a Google Sheet, Firebase,
   or Formspree) later if posts need to be shared across every device.

   Defensive by design: every button is wired up FIRST, before any
   render() call that could throw — so if something else on the page
   fails, the Post button, tabs, and modals still respond to clicks.
   It also works standalone even if admin.js failed to load, using a
   local fallback for the passcode.
=================================================================== */

(function () {
  const STORAGE_POSTS = 'news:posts';
  const CODE_KEY = 'site:passcode';
  const UNLOCK_KEY = 'site:unlocked';
  const DEFAULT_CODE = 'obrempong2026';

  const SEED_POSTS = {
    tiktok: [
      { title: 'Behind the scenes at the clinic', url: 'https://www.tiktok.com/@obrempongrehab', desc: 'A quick look at how we set up for a hot stone session.' },
    ],
    youtube: [
      { title: 'What to expect on your first visit', url: 'https://www.youtube.com/@obrempongrehab', desc: 'Walkthrough of check-in and choosing the right treatment.' },
    ],
    facebook: [
      { title: 'Client thank-you post', url: 'https://www.facebook.com/obrempongrehab', desc: 'A note from a client after stroke rehab sessions.' },
    ],
  };

  function hasAdmin() {
    return !!(window.Admin && typeof window.Admin.loadSocialPosts === 'function');
  }

  function loadPosts() {
    if (hasAdmin()) {
      try { return window.Admin.loadSocialPosts(); } catch (e) { console.error('Admin.loadSocialPosts failed:', e); }
    }
    try {
      return JSON.parse(localStorage.getItem(STORAGE_POSTS)) || SEED_POSTS;
    } catch (e) {
      return SEED_POSTS;
    }
  }

  function savePosts(posts) {
    if (hasAdmin()) {
      try { window.Admin.saveSocialPosts(posts); return; } catch (e) { console.error('Admin.saveSocialPosts failed:', e); }
    }
    localStorage.setItem(STORAGE_POSTS, JSON.stringify(posts));
  }

  function getCode() {
    if (hasAdmin()) {
      try { return window.Admin.getCode(); } catch (e) { /* fall through */ }
    }
    return localStorage.getItem(CODE_KEY) || DEFAULT_CODE;
  }

  function isUnlocked() {
    if (hasAdmin()) {
      try { return window.Admin.isUnlocked(); } catch (e) { /* fall through */ }
    }
    return sessionStorage.getItem(UNLOCK_KEY) === '1';
  }

  function unlock(code) {
    if (hasAdmin()) {
      try { return window.Admin.unlock(code); } catch (e) { /* fall through */ }
    }
    if (code === getCode()) {
      sessionStorage.setItem(UNLOCK_KEY, '1');
      return true;
    }
    return false;
  }

  const platformLabel = { tiktok: 'TikTok', youtube: 'YouTube', facebook: 'Facebook' };

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function render() {
    const posts = loadPosts();
    ['tiktok', 'youtube', 'facebook'].forEach((platform) => {
      const feed = document.getElementById('feed-' + platform);
      if (!feed) return;
      const list = posts[platform] || [];
      if (!list.length) {
        feed.innerHTML = `<div class="empty-feed">No ${platformLabel[platform]} posts yet.</div>`;
        return;
      }
      feed.innerHTML = list.map((p, i) => `
        <div class="link-card">
          <div>
            <span class="plat-tag">${platformLabel[platform]}</span>
            <h4>${escapeHtml(p.title)}</h4>
            ${p.desc ? `<p>${escapeHtml(p.desc)}</p>` : ''}
            ${isUnlocked() ? `<button class="remove-link" data-platform="${platform}" data-index="${i}">Remove</button>` : ''}
          </div>
          <a class="open-link" href="${p.url}" target="_blank" rel="noopener">Open ↗</a>
        </div>
      `).join('');
    });

    document.querySelectorAll('.remove-link').forEach((btn) => {
      btn.addEventListener('click', () => {
        const posts = loadPosts();
        const platform = btn.dataset.platform;
        posts[platform].splice(Number(btn.dataset.index), 1);
        savePosts(posts);
        render();
      });
    });
  }

  function safeRender() {
    try {
      render();
    } catch (e) {
      console.error('News feed render failed:', e);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    // ---- Bind every button/listener FIRST, before any render() call
    // that could throw, so a failure elsewhere can't disable clicks.

    document.querySelectorAll('.platform-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.platform-tab').forEach((t) => t.classList.remove('active'));
        document.querySelectorAll('.platform-feed').forEach((f) => f.classList.remove('active'));
        tab.classList.add('active');
        const target = document.getElementById('feed-' + tab.dataset.platform);
        if (target) target.classList.add('active');
      });
    });

    const unlockModal = document.getElementById('unlockModal');
    const postModal = document.getElementById('postModal');
    const passcodeInput = document.getElementById('passcodeInput');
    const passcodeError = document.getElementById('passcodeError');
    const openPostFlowBtn = document.getElementById('openPostFlow');

    if (openPostFlowBtn) {
      openPostFlowBtn.addEventListener('click', () => {
        if (isUnlocked()) {
          postModal.classList.add('open');
        } else {
          passcodeInput.value = '';
          passcodeError.style.display = 'none';
          unlockModal.classList.add('open');
          passcodeInput.focus();
        }
      });
    } else {
      console.error('News page: #openPostFlow button not found in the HTML.');
    }

    const cancelUnlockBtn = document.getElementById('cancelUnlock');
    if (cancelUnlockBtn) cancelUnlockBtn.addEventListener('click', () => unlockModal.classList.remove('open'));

    const confirmUnlockBtn = document.getElementById('confirmUnlock');
    if (confirmUnlockBtn) {
      confirmUnlockBtn.addEventListener('click', () => {
        if (unlock(passcodeInput.value)) {
          unlockModal.classList.remove('open');
          postModal.classList.add('open');
          safeRender();
        } else {
          passcodeError.style.display = 'block';
        }
      });
    }

    if (passcodeInput) {
      passcodeInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          if (confirmUnlockBtn) confirmUnlockBtn.click();
        }
      });
    }

    const cancelPostBtn = document.getElementById('cancelPost');
    if (cancelPostBtn) cancelPostBtn.addEventListener('click', () => postModal.classList.remove('open'));

    const postForm = document.getElementById('postForm');
    if (postForm) {
      postForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const platform = document.getElementById('platformSelect').value;
        const title = document.getElementById('titleInput').value.trim();
        const url = document.getElementById('urlInput').value.trim();
        const desc = document.getElementById('descInput').value.trim();
        if (!title || !url) return;

        const posts = loadPosts();
        if (!posts[platform]) posts[platform] = [];
        posts[platform].unshift({ title, url, desc });
        savePosts(posts);

        e.target.reset();
        postModal.classList.remove('open');

        const tab = document.querySelector(`.platform-tab[data-platform="${platform}"]`);
        if (tab) tab.click();
        safeRender();
      });
    }

    [unlockModal, postModal].forEach((modal) => {
      if (!modal) return;
      modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.remove('open');
      });
    });

    // ---- Now render, safely — a failure here won't undo the bindings above.
    safeRender();

    // If Firebase sync is active, refresh automatically whenever the shared
    // data changes — including edits made from a completely different device.
    if (hasAdmin() && typeof window.Admin.onUpdate === 'function') {
      window.Admin.onUpdate(safeRender);
    }

    if (!hasAdmin()) {
      console.warn('News page: admin.js was not detected — using a local fallback for the passcode. Posting will still work, but won\'t share the passcode set through the chat admin mode. Make sure admin.js is uploaded alongside this page.');
    }
  });
})();
