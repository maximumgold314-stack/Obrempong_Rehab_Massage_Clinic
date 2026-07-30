/* ===================================================================
   Obrempong Rehab — shared admin engine
   Holds the one passcode used across the site, stores content edits
   made through chat or the News "+ Post" button, and applies those
   edits to every page on load.

   SYNC MODE: if firebase-config.js is present and loaded before this
   file, all content (site text, gallery, announcements, social links)
   syncs through Firebase Realtime Database — so admin edits appear
   for every visitor, on every device, automatically. The passcode
   itself stays local to each browser's unlock session, by design.
   If Firebase isn't configured, everything falls back to this
   browser's local storage only, same as before.
=================================================================== */

window.Admin = (function () {
  const CODE_KEY = 'site:passcode';
  const UNLOCK_KEY = 'site:unlocked';
  const CONTENT_KEY = 'site:content';
  const DEFAULT_CODE = 'obrempong2026';

  // ---- Firebase sync layer --------------------------------------------
  let fbReady = false;
  let fbDb = null;
  let remoteContent = null;      // null until Firebase's first snapshot arrives
  let remoteSocialPosts = null;
  let remotePasscode = null;
  const updateListeners = [];

  function onUpdate(fn) { updateListeners.push(fn); }
  function fireUpdate() { updateListeners.forEach((fn) => { try { fn(); } catch (e) { /* ignore listener errors */ } }); }

  function initFirebase() {
    if (typeof firebase === 'undefined' || !window.FIREBASE_CONFIG || !window.FIREBASE_CONFIG.databaseURL) {
      console.warn('Firebase not configured — using browser-only storage. Changes will not sync across devices. See firebase-config.js.');
      return;
    }
    try {
      if (!firebase.apps.length) firebase.initializeApp(window.FIREBASE_CONFIG);
      fbDb = firebase.database();
      fbReady = true;

      fbDb.ref('site/content').on('value', (snap) => {
        remoteContent = snap.val() || {};
        autoTagEditables();
        applyOverlay();
        fireUpdate();
      });
      fbDb.ref('site/socialPosts').on('value', (snap) => {
        remoteSocialPosts = snap.val() || null;
        fireUpdate();
      });
      fbDb.ref('site/passcode').on('value', (snap) => {
        remotePasscode = snap.val() || null;
      });
    } catch (e) {
      console.error('Firebase init failed — falling back to browser-only storage:', e);
      fbReady = false;
    }
  }

  function getCode() {
    if (fbReady && remotePasscode) return remotePasscode;
    return localStorage.getItem(CODE_KEY) || DEFAULT_CODE;
  }

  function setCode(newCode) {
    localStorage.setItem(CODE_KEY, newCode);
    if (fbReady && fbDb) fbDb.ref('site/passcode').set(newCode).catch((e) => console.error('Firebase passcode save failed:', e));
  }

  function isUnlocked() {
    return sessionStorage.getItem(UNLOCK_KEY) === '1';
  }

  function unlock(code) {
    if (code === getCode()) {
      sessionStorage.setItem(UNLOCK_KEY, '1');
      return true;
    }
    return false;
  }

  function lock() {
    sessionStorage.removeItem(UNLOCK_KEY);
  }

  function getContent() {
    if (fbReady && remoteContent !== null) return remoteContent;
    try {
      return JSON.parse(localStorage.getItem(CONTENT_KEY)) || {};
    } catch (e) {
      return {};
    }
  }

  function saveContent(content) {
    localStorage.setItem(CONTENT_KEY, JSON.stringify(content));
    if (fbReady && fbDb) fbDb.ref('site/content').set(content).catch((e) => console.error('Firebase content save failed:', e));
  }

  function setField(key, value) {
    const content = getContent();
    content[key] = value;
    saveContent(content);
    applyOverlay();
  }

  // Generic per-element overrides, used by the click-to-edit overlay
  // (editmode.js). Works on ANY element carrying a data-editable
  // attribute, whatever key it uses — phone-primary, hero-title,
  // treatment-cupping-desc, etc. — without needing a dedicated
  // function for each one.
  function setEditableText(key, value) {
    const content = getContent();
    if (!content.customText) content.customText = {};
    content.customText[key] = value;
    saveContent(content);
    applyOverlay();
  }

  function setEditableColor(key, color) {
    const content = getContent();
    if (!content.textColors) content.textColors = {};
    content.textColors[key] = color;
    saveContent(content);
    applyOverlay();
  }

  function toTelHref(display) {
    let digits = display.replace(/[^\d+]/g, '');
    if (digits.startsWith('0')) digits = '+233' + digits.slice(1);
    if (!digits.startsWith('+')) digits = '+' + digits;
    return 'tel:' + digits;
  }

  function addAnnouncement(title, body) {
    const content = getContent();
    if (!content.announcements) content.announcements = [];
    content.announcements.unshift({
      title: title || 'Update',
      body: body || '',
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    });
    saveContent(content);
    applyOverlay();
  }

  function removeAnnouncement(index) {
    const content = getContent();
    if (content.announcements && content.announcements[index] !== undefined) {
      content.announcements.splice(index, 1);
      saveContent(content);
      applyOverlay();
    }
  }

  function addGalleryItem(type, url, caption) {
    const content = getContent();
    const key = type === 'video' ? 'galleryVideos' : 'galleryPhotos';
    if (!content[key]) content[key] = [];
    content[key].unshift({ url, caption: caption || '' });
    saveContent(content);
    applyOverlay();
  }

  function removeGalleryItem(type, index) {
    const content = getContent();
    const key = type === 'video' ? 'galleryVideos' : 'galleryPhotos';
    if (content[key] && content[key][index] !== undefined) {
      content[key].splice(index, 1);
      saveContent(content);
      applyOverlay();
    }
  }

  function setTreatment(slug, field, value) {
    const content = getContent();
    if (!content.treatments) content.treatments = {};
    if (!content.treatments[slug]) content.treatments[slug] = {};
    content.treatments[slug][field] = value;
    saveContent(content);
    applyOverlay();
  }

  function resetContent() {
    localStorage.removeItem(CONTENT_KEY);
    if (fbReady && fbDb) fbDb.ref('site/content').remove().catch((e) => console.error('Firebase reset failed:', e));
    applyOverlay();
  }

  // ---- Social links (TikTok / YouTube / Facebook) ---------------------
  // Shares storage with the News page's "+ Post" button (news:posts) so
  // additions/removals made through chat show up there too, and vice versa.
  const TREATMENT_SLUGS = {
    cupping: 'cupping',
    'hot stone': 'hotstone', hotstone: 'hotstone',
    stretching: 'stretching',
    vibration: 'vibration',
    bonwire: 'bonwire',
    swedish: 'swedish',
    'deep tissue': 'deeptissue', deeptissue: 'deeptissue',
    'stroke rehab': 'strokerehab', strokerehab: 'strokerehab', stroke: 'strokerehab',
  };

  function normaliseTreatment(name) {
    const key = name.trim().toLowerCase();
    return TREATMENT_SLUGS[key] || null;
  }

  const THEME_VARS = {
    'primary color': '--forest',
    'primary colour': '--forest',
    'accent color': '--ochre',
    'accent colour': '--ochre',
    'background color': '--sand',
    'background colour': '--sand',
    'text color': '--ink',
    'text colour': '--ink',
  };

  function setThemeVar(cssVar, value) {
    const content = getContent();
    if (!content.theme) content.theme = {};
    content.theme[cssVar] = value;
    saveContent(content);
    applyOverlay();
  }

  function setFont(slot, family) {
    const content = getContent();
    if (!content.fonts) content.fonts = {};
    content.fonts[slot] = family;
    saveContent(content);
    applyOverlay();
  }

  function applyThemeAndFonts(content) {
    let css = ':root{';
    if (content.theme) {
      Object.keys(content.theme).forEach((v) => { css += `${v}:${content.theme[v]};`; });
    }
    if (content.fonts && content.fonts.heading) {
      css += `--display:'${content.fonts.heading}', serif;`;
    }
    if (content.fonts && content.fonts.body) {
      css += `--body:'${content.fonts.body}', sans-serif;`;
    }
    css += '}';

    let styleTag = document.getElementById('admin-theme-override');
    if (!styleTag) {
      styleTag = document.createElement('style');
      styleTag.id = 'admin-theme-override';
      document.head.appendChild(styleTag);
    }
    styleTag.textContent = css;

    // Load the requested Google Font families so the override actually renders.
    if (content.fonts && (content.fonts.heading || content.fonts.body)) {
      const families = [content.fonts.heading, content.fonts.body].filter(Boolean)
        .map((f) => f.replace(/\s+/g, '+')).join('&family=');
      let fontLink = document.getElementById('admin-font-link');
      if (!fontLink) {
        fontLink = document.createElement('link');
        fontLink.id = 'admin-font-link';
        fontLink.rel = 'stylesheet';
        document.head.appendChild(fontLink);
      }
      fontLink.href = `https://fonts.googleapis.com/css2?family=${families}&display=swap`;
    }
  }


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

  function loadSocialPosts() {
    if (fbReady && remoteSocialPosts !== null) return remoteSocialPosts;
    try {
      return JSON.parse(localStorage.getItem(POSTS_KEY)) || SEED_POSTS;
    } catch (e) {
      return SEED_POSTS;
    }
  }

  function saveSocialPosts(posts) {
    localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
    if (fbReady && fbDb) fbDb.ref('site/socialPosts').set(posts).catch((e) => console.error('Firebase social posts save failed:', e));
  }

  function addSocialLink(platform, title, url, desc) {
    const posts = loadSocialPosts();
    if (!posts[platform]) posts[platform] = [];
    posts[platform].unshift({ title, url, desc: desc || '' });
    saveSocialPosts(posts);
  }

  function removeSocialLink(platform, index) {
    const posts = loadSocialPosts();
    if (posts[platform] && posts[platform][index] !== undefined) {
      posts[platform].splice(index, 1);
      saveSocialPosts(posts);
      return true;
    }
    return false;
  }

  function listSocialLinks(platform) {
    const posts = loadSocialPosts();
    return posts[platform] || [];
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // Apply every stored edit to whatever is on the current page.
  function applyOverlay() {
    const content = getContent();

    if (content.phonePrimary) {
      document.querySelectorAll('[data-editable="phone-primary"]').forEach((el) => {
        el.textContent = content.phonePrimary;
        if (el.tagName === 'A') el.setAttribute('href', toTelHref(content.phonePrimary));
      });
    }
    if (content.phoneSecondary) {
      document.querySelectorAll('[data-editable="phone-secondary"]').forEach((el) => {
        el.textContent = content.phoneSecondary;
        if (el.tagName === 'A') el.setAttribute('href', toTelHref(content.phoneSecondary));
      });
    }
    if (content.address) {
      document.querySelectorAll('[data-editable="address"]').forEach((el) => {
        el.innerHTML = escapeHtml(content.address).replace(/\n/g, '<br>');
      });
    }
    if (content.hours) {
      document.querySelectorAll('[data-editable="hours"]').forEach((el) => {
        el.textContent = content.hours;
      });
    }
    if (content.heroTitle) {
      document.querySelectorAll('[data-editable="hero-title"]').forEach((el) => {
        el.textContent = content.heroTitle;
      });
    }
    if (content.heroLead) {
      document.querySelectorAll('[data-editable="hero-lead"]').forEach((el) => {
        el.textContent = content.heroLead;
      });
    }
    if (content.visionStatement) {
      document.querySelectorAll('[data-editable="vision-statement"]').forEach((el) => {
        el.textContent = content.visionStatement;
      });
    }

    // Treatment menu (index.html)
    if (content.treatments) {
      Object.keys(content.treatments).forEach((slug) => {
        const t = content.treatments[slug];
        if (t.title) {
          document.querySelectorAll(`[data-editable="treatment-${slug}-title"]`).forEach((el) => { el.textContent = t.title; });
        }
        if (t.desc) {
          document.querySelectorAll(`[data-editable="treatment-${slug}-desc"]`).forEach((el) => { el.textContent = t.desc; });
        }
      });
    }

    // Theme colors + fonts (every page)
    applyThemeAndFonts(content);

    // Generic per-element overrides from the click-to-edit overlay —
    // applied last so they take precedence over the named fields above.
    if (content.customText) {
      Object.keys(content.customText).forEach((key) => {
        document.querySelectorAll(`[data-editable="${key}"]`).forEach((el) => {
          el.textContent = content.customText[key];
        });
      });
    }
    if (content.textColors) {
      Object.keys(content.textColors).forEach((key) => {
        document.querySelectorAll(`[data-editable="${key}"]`).forEach((el) => {
          el.style.color = content.textColors[key];
        });
      });
    }

    // Announcements (news.html)
    const annContainer = document.getElementById('dynamicAnnouncements');
    if (annContainer) {
      const list = content.announcements || [];
      annContainer.innerHTML = list.map((a, i) => `
        <article class="post reveal">
          <div class="post-date"><strong>${escapeHtml(a.date)}</strong></div>
          <div>
            <span class="tag">Announcement</span>
            <h3>${escapeHtml(a.title)}</h3>
            ${a.body ? `<p>${escapeHtml(a.body)}</p>` : ''}
          </div>
        </article>
      `).join('');
    }

    // Gallery (gallery.html)
    const photoGrid = document.getElementById('photoGrid');
    if (photoGrid && content.galleryPhotos && content.galleryPhotos.length) {
      photoGrid.innerHTML = content.galleryPhotos.map((p) => `
        <div class="media-card reveal">
          <div class="media-frame">
            <img src="${p.url}" alt="${escapeHtml(p.caption)}" style="width:100%;height:100%;object-fit:cover;">
          </div>
          <div class="media-caption"><span class="tag">Added</span><h4>${escapeHtml(p.caption || 'Clinic photo')}</h4></div>
        </div>
      `).join('') + photoGrid.innerHTML;
    }
    const videoGrid = document.getElementById('videoGrid');
    if (videoGrid && content.galleryVideos && content.galleryVideos.length) {
      videoGrid.innerHTML = content.galleryVideos.map((v) => `
        <a class="media-card reveal" href="${v.url}" target="_blank" rel="noopener" style="display:block;">
          <div class="media-frame video">
            <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><circle cx="32" cy="32" r="22" fill="none" stroke="#F5F0E4" stroke-width="2.4"/><path d="M27 24 L42 32 L27 40 Z" fill="#F5F0E4"/></svg>
          </div>
          <div class="media-caption"><span class="tag">Added</span><h4>${escapeHtml(v.caption || 'Clinic video')}</h4></div>
        </a>
      `).join('') + videoGrid.innerHTML;
    }
  }

  // ---- Chat-command parser -------------------------------------------
  // Returns a plain-text/HTML response string describing what happened.
  function runCommand(raw) {
    const text = raw.trim();
    const lower = text.toLowerCase();

    let m;

    if (lower === 'exit admin' || lower === 'deactivate admin') {
      return '__EXIT__';
    }

    if (lower === 'list changes' || lower === 'show changes') {
      const c = getContent();
      const keys = Object.keys(c).filter((k) => {
        if (Array.isArray(c[k])) return c[k].length > 0;
        return !!c[k];
      });
      if (!keys.length) return `No admin edits have been made yet.`;
      return `Current edits on this browser: ${keys.join(', ')}. Say "reset changes" to clear all of them.`;
    }

    if (lower === 'reset changes') {
      resetContent();
      return `Done — all admin edits have been cleared and the site is back to its original content on this browser.`;
    }

    if ((m = text.match(/^change hours to (.+)$/i)) || (m = text.match(/^set hours to (.+)$/i))) {
      setField('hours', m[1].trim());
      return `Hours updated to "${m[1].trim()}". Note: this appears wherever the site has an hours element with the data-editable hook — call it "hours" on the page you want it shown.`;
    }

    if ((m = text.match(/^change (?:second|secondary) phone to (.+)$/i))) {
      setField('phoneSecondary', m[1].trim());
      return `Second phone number updated to ${m[1].trim()}.`;
    }
    if ((m = text.match(/^change phone(?: number)? to (.+)$/i)) || (m = text.match(/^update phone(?: number)? to (.+)$/i))) {
      setField('phonePrimary', m[1].trim());
      return `Primary phone number updated to ${m[1].trim()} across the site.`;
    }

    if ((m = text.match(/^change address to (.+)$/i))) {
      setField('address', m[1].trim());
      return `Address updated to "${m[1].trim()}".`;
    }

    if ((m = text.match(/^change tagline to (.+)$/i))) {
      setField('heroTitle', m[1].trim());
      return `Homepage headline updated.`;
    }

    if ((m = text.match(/^change intro to (.+)$/i))) {
      setField('heroLead', m[1].trim());
      return `Homepage intro paragraph updated.`;
    }

    if ((m = text.match(/^change vision(?: statement)? to (.+)$/i))) {
      setField('visionStatement', m[1].trim());
      return `Vision statement updated on the About page.`;
    }

    if ((m = text.match(/^add announcement:?\s*(.+?)(?:\s*\|\s*(.+))?$/i))) {
      addAnnouncement(m[1].trim(), m[2] ? m[2].trim() : '');
      return `Announcement posted to the News page: "${m[1].trim()}".`;
    }

    if ((m = text.match(/^remove announcement (\d+)$/i))) {
      removeAnnouncement(parseInt(m[1], 10) - 1);
      return `Removed announcement #${m[1]}.`;
    }

    if ((m = text.match(/^add gallery photo:?\s*(\S+)(?:\s*\|\s*(.+))?$/i))) {
      addGalleryItem('photo', m[1].trim(), m[2] ? m[2].trim() : '');
      return `Photo added to the gallery.`;
    }

    if ((m = text.match(/^add gallery video:?\s*(\S+)(?:\s*\|\s*(.+))?$/i))) {
      addGalleryItem('video', m[1].trim(), m[2] ? m[2].trim() : '');
      return `Video link added to the gallery.`;
    }

    if ((m = text.match(/^remove gallery photo (\d+)$/i))) {
      removeGalleryItem('photo', parseInt(m[1], 10) - 1);
      return `Removed gallery photo #${m[1]}.`;
    }

    if ((m = text.match(/^remove gallery video (\d+)$/i))) {
      removeGalleryItem('video', parseInt(m[1], 10) - 1);
      return `Removed gallery video #${m[1]}.`;
    }

    if ((m = text.match(/^change passcode to (.+)$/i)) || (m = text.match(/^set passcode to (.+)$/i))) {
      setCode(m[1].trim());
      return `Passcode updated. Use the new one next time you activate admin.`;
    }

    if ((m = text.match(/^add social link:?\s*(tiktok|youtube|facebook)\s*\|\s*(.+?)\s*\|\s*(\S+)(?:\s*\|\s*(.+))?$/i))) {
      const platform = m[1].toLowerCase();
      addSocialLink(platform, m[2].trim(), m[3].trim(), m[4] ? m[4].trim() : '');
      return `Added a ${platform.charAt(0).toUpperCase() + platform.slice(1)} link: "${m[2].trim()}". It'll show up under that platform's tab on the News page.`;
    }

    if ((m = text.match(/^remove social link:?\s*(tiktok|youtube|facebook)\s*(\d+)$/i))) {
      const platform = m[1].toLowerCase();
      const ok = removeSocialLink(platform, parseInt(m[2], 10) - 1);
      return ok
        ? `Removed ${platform.charAt(0).toUpperCase() + platform.slice(1)} link #${m[2]}.`
        : `Couldn't find a ${platform} link at position ${m[2]} — try "list social links ${platform}" to see the current numbering.`;
    }

    if ((m = text.match(/^list social links:?\s*(tiktok|youtube|facebook)$/i))) {
      const platform = m[1].toLowerCase();
      const list = listSocialLinks(platform);
      if (!list.length) return `No ${platform} links yet.`;
      return list.map((p, i) => `${i + 1}. ${escapeHtml(p.title)} — ${p.url}`).join('<br>');
    }

    if ((m = text.match(/^change (cupping|hot stone|hotstone|stretching|vibration|bonwire|swedish|deep tissue|deeptissue|stroke rehab|strokerehab|stroke) title to (.+)$/i))) {
      const slug = normaliseTreatment(m[1]);
      setTreatment(slug, 'title', m[2].trim());
      return `Updated the title for ${m[1]} on the treatment menu.`;
    }

    if ((m = text.match(/^change (cupping|hot stone|hotstone|stretching|vibration|bonwire|swedish|deep tissue|deeptissue|stroke rehab|strokerehab|stroke) description to (.+)$/i))) {
      const slug = normaliseTreatment(m[1]);
      setTreatment(slug, 'desc', m[2].trim());
      return `Updated the description for ${m[1]} on the treatment menu.`;
    }

    if ((m = text.match(/^change (primary|accent|background|text) colou?r to (#[0-9a-f]{3,6}|[a-z]+)$/i))) {
      const varName = THEME_VARS[m[1].toLowerCase() + ' color'];
      setThemeVar(varName, m[2].trim());
      return `Updated the ${m[1].toLowerCase()} color to ${m[2].trim()} across the whole site.`;
    }

    if ((m = text.match(/^change heading font to (.+)$/i))) {
      setFont('heading', m[1].trim());
      return `Heading font updated to ${m[1].trim()} across the site.`;
    }

    if ((m = text.match(/^change body font to (.+)$/i))) {
      setFont('body', m[1].trim());
      return `Body font updated to ${m[1].trim()} across the site.`;
    }

    if (/^(add|create) (a )?(new )?(page|section)/i.test(text) || /^(change|redo|redesign) (the )?layout/i.test(text)) {
      return `I can't do that one — adding a new page or restructuring the layout means creating and deploying real files, which isn't something a chat command running in your browser can do safely. Ask Claude directly in the conversation (not this widget) to build that, and it'll hand you updated files to upload.`;
    }

    return `__UNRECOGNISED__`;
  }

  // ---- Auto-tag every text element as editable ------------------------
  // Explicit data-editable hooks (phone, address, treatments, etc.) still
  // work as before. This pass additionally tags every remaining leaf text
  // element on the page — headings, paragraphs, list items, links, spans —
  // so editing mode can reach literally any text, on any page, without it
  // needing to be hand-wired ahead of time. Keys are scoped to the page
  // path + document position, so the same element gets the same key on
  // every reload, and pages don't collide with each other.
  const SKIP_CONTAINERS = [
    '.assist-panel', '.assist-toggle', '.editmode-badge', '.editmode-popover',
    '.modal-overlay', '#dynamicAnnouncements', '#feed-tiktok', '#feed-youtube',
    '#feed-facebook', '#photoGrid', '#videoGrid', 'script', 'style', 'svg',
  ].join(',');

  function autoTagEditables() {
    const pageKey = location.pathname.replace(/[^a-z0-9]/gi, '') || 'root';
    const candidates = document.querySelectorAll('h1,h2,h3,h4,h5,h6,p,li,span,a,strong,em,small,label');
    let index = 0;
    candidates.forEach((el) => {
      if (el.hasAttribute('data-editable')) return;      // already explicitly hooked
      if (el.closest(SKIP_CONTAINERS)) return;            // dynamic/UI regions, handled elsewhere
      if (el.children.length > 0) return;                 // only leaf text nodes
      const text = el.textContent.trim();
      if (!text || text.length > 400) return;
      el.setAttribute('data-editable', `auto-${pageKey}-${index++}`);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { autoTagEditables(); applyOverlay(); });
  } else {
    autoTagEditables();
    applyOverlay();
  }

  // Local storage renders instantly above; Firebase (if configured) then
  // arrives shortly after and re-applies with the shared, synced version.
  initFirebase();

  return {
    getCode, setCode, isUnlocked, unlock, lock,
    getContent, setField, setEditableText, setEditableColor,
    addAnnouncement, removeAnnouncement,
    addGalleryItem, removeGalleryItem, resetContent,
    loadSocialPosts, saveSocialPosts, addSocialLink, removeSocialLink, listSocialLinks,
    setTreatment, setThemeVar, setFont,
    applyOverlay, runCommand, onUpdate,
  };
})();
