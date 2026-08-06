/* ===========================================================
   PORTFOLIO CONTENT MANAGER  (Edit Mode)
   -----------------------------------------------------------
   Lets you update your own text, photo, and contact/social
   links directly on the live site - no code editor needed.
   Also lets you ADD brand new skills, projects, education
   entries, internships, and certifications (e.g. when you
   learn something new), each with an optional icon/color pick
   so they can match your own taste while defaulting to the
   site's existing look if you skip picking. Delete anything
   you added later with the small x on its corner.

   - Click the pencil button (bottom-left) and enter the PIN
     to unlock editing.
   - Click any highlighted text to change it - it autosaves to
     this browser's storage as you type.
   - Use "Identity & Links" to update your name, email, phone,
     location, GitHub/LinkedIn URLs, and resume link in one go.
   - Dashed "+ Add ..." buttons appear at the bottom of Skills,
     Projects, Education, Internship, and Certifications while
     in edit mode - click one, optionally pick an icon/color,
     then click "Add Item". Click its text to fill it in.
   - Use "Export Backup" / "Import Backup" to move your saved
     edits between browsers/devices, or keep a copy safe.
   - "Reset All" wipes saved edits/added items and restores the
     original content that shipped in this file.

   Change EDIT_PIN below to whatever you like.
   =========================================================== */

(function () {
    'use strict';

    const EDIT_PIN = '2026';
    const STORAGE_KEY = 'tvPortfolioDataV1';

    const $ = (sel) => document.querySelector(sel);
    const $$ = (sel) => Array.from(document.querySelectorAll(sel));

    // A data-edit-key ending in "-github" is a LINK field (edit its href
    // via a prompt) rather than a text field (edit its innerHTML directly).
    const isLinkKey = (key) => typeof key === 'string' && key.endsWith('-github');

    function genId(prefix) {
        return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    }

    // ===================================================
    // ICON / COLOR PICKER OPTIONS
    // "Auto" (null) always means: match the existing default
    // design exactly, with no inline overrides at all.
    // ===================================================
    const PICKER_CONFIG = {
        skill: {
            icons: ['fa-code', 'fa-database', 'fa-terminal', 'fa-server', 'fa-cloud', 'fa-mobile-screen', 'fa-robot'],
            allowColor: true
        },
        project: {
            icons: ['fa-code', 'fa-laptop-code', 'fa-robot', 'fa-brain', 'fa-database', 'fa-mobile-screen',
                    'fa-globe', 'fa-shopping-cart', 'fa-camera', 'fa-gamepad', 'fa-chart-line', 'fa-cloud'],
            allowColor: true
        },
        education: {
            icons: ['fa-graduation-cap', 'fa-school', 'fa-book', 'fa-university', 'fa-flask', 'fa-laptop-code'],
            allowColor: true
        },
        internship: {
            icons: ['fa-briefcase', 'fa-building', 'fa-laptop-code', 'fa-users', 'fa-chart-line', 'fa-handshake'],
            allowColor: true
        },
        certification: {
            icons: ['fa-award', 'fa-trophy', 'fa-certificate', 'fa-medal', 'fa-graduation-cap', 'fa-star',
                    'fa-shield-halved', 'fa-rocket', 'fa-brain', 'fa-robot'],
            allowColor: true
        }
    };

    const COLOR_OPTIONS = [
        { name: 'Cyan', value: '0,229,255' },
        { name: 'Magenta', value: '255,0,110' },
        { name: 'Gold', value: '255,215,0' },
        { name: 'Purple', value: '138,43,226' },
        { name: 'Orange', value: '255,165,0' },
        { name: 'Teal', value: '0,255,178' }
    ];

    // ===================================================
    // SITE-WIDE THEME & DESIGN  (fonts + color scheme)
    // Every section reads its colors/fonts from a small set
    // of CSS variables, so changing these here re-themes the
    // entire site instantly - no CSS editing required.
    // ===================================================
    const FONT_PAIRS = [
        {
            id: 'spacegrotesk-manrope', label: 'Techy (Default)',
            display: "'Space Grotesk', 'Segoe UI', sans-serif", body: "'Manrope', 'Segoe UI', sans-serif",
            preview: "'Space Grotesk', sans-serif", googleParams: null
        },
        {
            id: 'orbitron-rajdhani', label: 'Cyber',
            display: "'Orbitron', 'Segoe UI', sans-serif", body: "'Rajdhani', 'Segoe UI', sans-serif",
            preview: "'Orbitron', sans-serif", googleParams: null
        },
        {
            id: 'poppins-inter', label: 'Modern',
            display: "'Poppins', 'Segoe UI', sans-serif", body: "'Inter', 'Segoe UI', sans-serif",
            preview: "'Poppins', sans-serif", googleParams: 'family=Poppins:wght@600;700;800&family=Inter:wght@400;500;600'
        },
        {
            id: 'montserrat-roboto', label: 'Classic',
            display: "'Montserrat', 'Segoe UI', sans-serif", body: "'Roboto', 'Segoe UI', sans-serif",
            preview: "'Montserrat', sans-serif", googleParams: 'family=Montserrat:wght@600;700;800&family=Roboto:wght@400;500'
        },
        {
            id: 'playfair-lato', label: 'Elegant',
            display: "'Playfair Display', serif", body: "'Lato', 'Segoe UI', sans-serif",
            preview: "'Playfair Display', serif", googleParams: 'family=Playfair+Display:wght@600;700;800&family=Lato:wght@400;700'
        }
    ];

    // Muted, matte tones - techie without being neon/gaming-bright.
    const COLOR_THEMES = [
        { id: 'professional-blue', label: 'Professional Blue (Default)', primary: '#4DA8DA', secondary: '#8177C9', accent: '#D9A441' },
        { id: 'muted-purple', label: 'Slate Purple', primary: '#9B87C4', secondary: '#C9A441', accent: '#C98FC9' },
        { id: 'muted-green', label: 'Muted Teal & Blue', primary: '#5FBF9B', secondary: '#4A90C2', accent: '#C9A441' },
        { id: 'muted-terracotta', label: 'Terracotta & Rust', primary: '#C98A52', secondary: '#C25B6B', accent: '#C9A441' },
        { id: 'mono-silver', label: 'Monochrome Silver', primary: '#C7C7D1', secondary: '#7D7D94', accent: '#E8E8EC' },
        { id: 'deep-teal', label: 'Deep Ocean Teal', primary: '#4FA89B', secondary: '#4A6FA5', accent: '#C9A441' }
    ];

    const DEFAULT_THEME = { fontId: 'spacegrotesk-manrope', paletteId: 'professional-blue' };
    const loadedFontIds = new Set(['spacegrotesk-manrope', 'orbitron-rajdhani']); // both already linked in index.html's <head>

    function hexToRgb(hex) {
        hex = hex.replace('#', '');
        if (hex.length === 3) hex = hex.split('').map((c) => c + c).join('');
        const num = parseInt(hex, 16);
        return [(num >> 16) & 255, (num >> 8) & 255, num & 255].join(', ');
    }

    function ensureFontLoaded(font) {
        if (!font.googleParams || loadedFontIds.has(font.id)) return;
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://fonts.googleapis.com/css2?' + font.googleParams + '&display=swap';
        document.head.appendChild(link);
        loadedFontIds.add(font.id);
    }

    function applyTheme(theme) {
        const font = FONT_PAIRS.find((f) => f.id === theme.fontId) || FONT_PAIRS[0];
        const palette = COLOR_THEMES.find((p) => p.id === theme.paletteId) || COLOR_THEMES[0];
        ensureFontLoaded(font);

        const root = document.documentElement.style;
        root.setProperty('--font-display', font.display);
        root.setProperty('--font-body', font.body);
        root.setProperty('--primary-color', palette.primary);
        root.setProperty('--secondary-color', palette.secondary);
        root.setProperty('--accent-color', palette.accent);
        root.setProperty('--primary-rgb', hexToRgb(palette.primary));
        root.setProperty('--secondary-rgb', hexToRgb(palette.secondary));
        root.setProperty('--accent-rgb', hexToRgb(palette.accent));
    }

    function defaultData() {
        return {
            textFields: {},
            linkFields: {},
            identity: {},
            profileImage: null,
            theme: { fontId: 'orbitron-rajdhani', paletteId: 'cyan-magenta' },
            customCards: { skill: [], project: [], education: [], internship: [], certification: [] }
        };
    }

    function loadData() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return defaultData();
            const parsed = JSON.parse(raw);
            const merged = Object.assign(defaultData(), parsed);
            merged.customCards = Object.assign(defaultData().customCards, parsed.customCards || {});
            merged.theme = Object.assign(defaultData().theme, parsed.theme || {});
            return merged;
        } catch (e) {
            console.warn('Could not read saved portfolio data:', e);
            return defaultData();
        }
    }

    function saveData(d) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(d));
            return true;
        } catch (e) {
            console.warn('Could not save portfolio data (storage may be full or disabled):', e);
            return false;
        }
    }

    let data = loadData();

    // Apply the saved theme (fonts + colors) immediately, before anything
    // else renders, so there's no flash of the default look.
    applyTheme(data.theme);

    // ===== Apply saved subtitle to the typing effect BEFORE it types =====
    if (data.identity.subtitle && typeof textArray !== 'undefined') {
        textArray[0] = data.identity.subtitle;
    }

    // ===================================================
    // BUILDERS — create the DOM for a brand-new custom card
    // options = { icon: 'fa-xxx' | null, color: 'r,g,b' | null }
    // Leaving icon/color null renders EXACTLY like the site's
    // existing default design for that section.
    // ===================================================
    function buildCard(type, id, options) {
        options = options || {};
        const icon = options.icon || null;
        const color = options.color || null;
        const wrap = document.createElement('div');

        if (type === 'skill') {
            wrap.className = 'skill-item simple custom-item-wrap';
            const iconHtml = icon
                ? '<i class="fas ' + icon + '" style="margin-right:6px;' + (color ? 'color:rgb(' + color + ');' : '') + '"></i>'
                : '';
            wrap.innerHTML =
                iconHtml +
                '<span data-edit-key="' + id + '-text">New Skill</span>' +
                '<button class="delete-item-btn" type="button" title="Remove">&times;</button>';
        } else if (type === 'project') {
            const useIcon = icon || 'fa-code';
            const imgStyle = color
                ? ' style="background: linear-gradient(135deg, rgba(' + color + ',0.35) 0%, rgba(' + color + ',0.15) 100%);"'
                : '';
            const iconStyle = color
                ? ' style="color: rgb(' + color + '); text-shadow: 0 0 20px rgba(' + color + ',0.5);"'
                : '';
            wrap.className = 'project-card custom-item-wrap';
            wrap.setAttribute('data-tags', 'html,css,javascript,python,django');
            wrap.innerHTML =
                '<button class="delete-item-btn" type="button" title="Remove">&times;</button>' +
                '<div class="project-image project-custom"' + imgStyle + '>' +
                    '<div class="project-graphic">' +
                        '<i class="fas ' + useIcon + '"' + iconStyle + '></i>' +
                        '<span class="graphic-text">New Project</span>' +
                    '</div>' +
                    '<div class="project-overlay">' +
                        '<a href="#" class="project-btn" target="_blank" data-edit-key="' + id + '-github">' +
                            '<i class="fab fa-github"></i> GitHub' +
                        '</a>' +
                    '</div>' +
                '</div>' +
                '<div class="project-content">' +
                    '<h3 class="project-title" data-edit-key="' + id + '-title">New Project</h3>' +
                    '<p class="project-description" data-edit-key="' + id + '-desc">Click here to add a short description...</p>' +
                '</div>';
        } else if (type === 'education') {
            const markerStyle = color ? ' style="background:rgb(' + color + ');"' : '';
            const markerClass = icon ? 'timeline-marker has-icon' : 'timeline-marker';
            const markerInner = icon ? '<i class="fas ' + icon + '"></i>' : '';
            wrap.className = 'timeline-item custom-item-wrap';
            wrap.innerHTML =
                '<button class="delete-item-btn" type="button" title="Remove">&times;</button>' +
                '<div class="' + markerClass + '"' + markerStyle + '>' + markerInner + '</div>' +
                '<div class="timeline-content">' +
                    '<div class="education-card">' +
                        '<div class="card-header">' +
                            '<h3 data-edit-key="' + id + '-degree">New Course / Degree</h3>' +
                            '<span class="duration" data-edit-key="' + id + '-duration">Year – Year</span>' +
                        '</div>' +
                        '<p class="college-name" data-edit-key="' + id + '-college">Institute name</p>' +
                        '<p class="university" data-edit-key="' + id + '-university">University: ...</p>' +
                        '<p class="branch" data-edit-key="' + id + '-branch">Branch / Specialization</p>' +
                        '<div class="cgpa-badge">' +
                            '<span class="cgpa-label">Score:</span>' +
                            '<span class="cgpa-value" data-edit-key="' + id + '-cgpa">-- / 10</span>' +
                        '</div>' +
                    '</div>' +
                '</div>';
        } else if (type === 'internship') {
            const markerStyle = color ? ' style="background:rgb(' + color + ');"' : '';
            const markerClass = icon ? 'timeline-marker has-icon' : 'timeline-marker';
            const markerInner = icon ? '<i class="fas ' + icon + '"></i>' : '';
            wrap.className = 'internship-item custom-item-wrap';
            wrap.innerHTML =
                '<button class="delete-item-btn" type="button" title="Remove">&times;</button>' +
                '<div class="' + markerClass + '"' + markerStyle + '>' + markerInner + '</div>' +
                '<div class="internship-card">' +
                    '<div class="card-header">' +
                        '<h3 data-edit-key="' + id + '-role">New Role / Internship</h3>' +
                        '<span class="duration" data-edit-key="' + id + '-duration">Duration</span>' +
                    '</div>' +
                    '<p class="company" data-edit-key="' + id + '-company">Company name</p>' +
                    '<p class="description" data-edit-key="' + id + '-desc">Click here to describe what you did...</p>' +
                '</div>';
        } else if (type === 'certification') {
            const useIcon = icon || 'fa-award';
            const iconStyle = color
                ? ' style="color: rgb(' + color + '); text-shadow: 0 0 15px rgba(' + color + ',0.4);"'
                : '';
            wrap.className = 'cert-card custom-item-wrap';
            wrap.innerHTML =
                '<button class="delete-item-btn" type="button" title="Remove">&times;</button>' +
                '<div class="cert-icon"><i class="fas ' + useIcon + '"' + iconStyle + '></i></div>' +
                '<h3 data-edit-key="' + id + '-title">New Certification</h3>' +
                '<p data-edit-key="' + id + '-desc">Click here to add details...</p>';
        }

        wrap.setAttribute('data-custom-type', type);
        wrap.setAttribute('data-custom-id', id);
        return wrap;
    }

    function makeFieldsEditable(cardEl) {
        cardEl.querySelectorAll('[data-edit-key]').forEach((el) => {
            if (!isLinkKey(el.getAttribute('data-edit-key'))) {
                el.setAttribute('contenteditable', 'true');
            }
        });
    }

    function renderCustomCards() {
        Object.keys(data.customCards).forEach((type) => {
            (data.customCards[type] || []).forEach((item) => {
                const target = document.getElementById(item.targetId);
                if (!target) return;
                const el = buildCard(type, item.id, { icon: item.icon, color: item.color });
                target.appendChild(el);
            });
        });
    }

    // ===================================================
    // APPLY SAVED DATA TO THE DOM
    // ===================================================
    function applyTextFields() {
        $$('[data-edit-key]').forEach((el) => {
            const key = el.getAttribute('data-edit-key');
            if (isLinkKey(key)) return;
            if (data.textFields[key] !== undefined) {
                el.innerHTML = data.textFields[key];
            }
        });
    }

    function applyLinkFields() {
        Object.keys(data.linkFields).forEach((key) => {
            const el = document.querySelector('[data-edit-key="' + key + '"]');
            if (el) el.setAttribute('href', data.linkFields[key]);
        });
    }

    function applyIdentity() {
        const id = data.identity;

        if (id.name) {
            $$('.sync-name').forEach((el) => { el.textContent = id.name; });
            document.title = document.title.replace(/Tushar Vishwakarma/i, id.name);
        }
        if (id.email) {
            $$('.sync-email-link').forEach((el) => { el.setAttribute('href', 'mailto:' + id.email); });
            $$('.sync-email-text').forEach((el) => { el.textContent = id.email; });
        }
        if (id.phone) {
            const cleanPhone = id.phone.replace(/[^\d+]/g, '');
            $$('.sync-phone-link').forEach((el) => { el.setAttribute('href', 'tel:' + cleanPhone); });
            $$('.sync-phone-text').forEach((el) => { el.textContent = id.phone; });
        }
        if (id.location) {
            $$('.sync-location').forEach((el) => { el.textContent = id.location; });
        }
        if (id.github) {
            $$('.sync-github').forEach((el) => { el.setAttribute('href', id.github); });
        }
        if (id.linkedin) {
            $$('.sync-linkedin').forEach((el) => { el.setAttribute('href', id.linkedin); });
        }
        if (id.resume) {
            const resumeLink = $('#resumeLink');
            if (resumeLink) resumeLink.setAttribute('href', id.resume);
        }
    }

    function applyProfileImage() {
        if (data.profileImage) {
            const img = $('#profileImg');
            if (img) img.src = data.profileImage;
        }
    }

    // Order matters: build any custom cards first, THEN apply saved
    // text/link overrides so they land in the right elements.
    renderCustomCards();
    applyTextFields();
    applyLinkFields();
    applyIdentity();
    applyProfileImage();

    // ===================================================
    // OWNER ACCESS  (keeps the edit button hidden from visitors)
    // -----------------------------------------------------------
    // The pencil button that opens Edit Mode is hidden by default via
    // CSS, so regular visitors never see it. It only appears once one
    // of these happens:
    //   1. You visit the site with ?owner=1 added to the URL, e.g.
    //      https://your-site.com/?owner=1  (then it stays visible for
    //      the rest of this browser tab's session), or
    //   2. On desktop: you type the secret word below anywhere on the
    //      page (not inside a text field) - change OWNER_SECRET_WORD
    //      to whatever you like, or
    //   3. On mobile (no keyboard needed): tap the footer's copyright
    //      line 5 times within 3 seconds.
    // This is a convenience/privacy measure, not real security - anyone
    // who reads the page's source could find this too - the PIN prompt
    // is still what actually protects editing.
    // ===================================================
    const OWNER_SECRET_WORD = 'editme';
    const OWNER_SESSION_KEY = 'tvPortfolioOwnerAccess';
    let ownerKeyBuffer = '';

    function revealOwnerAccess() {
        document.body.classList.add('owner-access');
        try { sessionStorage.setItem(OWNER_SESSION_KEY, 'true'); } catch (e) { /* ignore */ }
    }

    const urlParams = new URLSearchParams(window.location.search);
    let alreadyOwner = false;
    try { alreadyOwner = sessionStorage.getItem(OWNER_SESSION_KEY) === 'true'; } catch (e) { /* ignore */ }

    if (urlParams.get('owner') === '1' || alreadyOwner) {
        revealOwnerAccess();
    }

    document.addEventListener('keydown', (e) => {
        const target = e.target;
        const typingInField = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
        if (typingInField) return;

        if (e.key.length === 1) {
            ownerKeyBuffer = (ownerKeyBuffer + e.key).slice(-OWNER_SECRET_WORD.length);
            if (ownerKeyBuffer.toLowerCase() === OWNER_SECRET_WORD) {
                revealOwnerAccess();
                showToastSafe('Edit access unlocked');
            }
        }
    });

    // Mobile-friendly alternative: no keyboard needed. Tap the footer's
    // copyright line 5 times within 3 seconds to reveal the edit button.
    let footerTapCount = 0;
    let footerTapTimer = null;
    const footerTapTarget = document.querySelector('[data-edit-key="footer-copyright"]');

    footerTapTarget?.addEventListener('click', () => {
        footerTapCount += 1;
        clearTimeout(footerTapTimer);
        footerTapTimer = setTimeout(() => { footerTapCount = 0; }, 3000);

        if (footerTapCount >= 5) {
            footerTapCount = 0;
            clearTimeout(footerTapTimer);
            revealOwnerAccess();
            showToastSafe('Edit access unlocked');
        }
    });

    // showToast is defined further below; this stub lets the keydown
    // listener above call it safely even though it fires before that
    // point in the file during page load.
    function showToastSafe(msg) {
        const el = document.getElementById('editToast');
        if (!el) return;
        el.textContent = msg;
        el.classList.add('show');
        setTimeout(() => el.classList.remove('show'), 2200);
    }

    // ===================================================
    // EDIT MODE STATE
    // ===================================================
    let editModeOn = false;
    let saveTimer = null;

    const editFab = $('#editFab');
    const pinModalOverlay = $('#pinModalOverlay');
    const pinInput = $('#pinInput');
    const pinError = $('#pinError');
    const pinSubmitBtn = $('#pinSubmitBtn');
    const pinCancelBtn = $('#pinCancelBtn');
    const exitEditBtn = $('#exitEditBtn');
    const saveBtn = $('#saveBtn');
    const exportBtn = $('#exportBtn');
    const importBtn = $('#importBtn');
    const importInput = $('#importInput');
    const resetBtn = $('#resetBtn');
    const quickEditBtn = $('#quickEditBtn');
    const quickEditOverlay = $('#quickEditOverlay');
    const qeCancelBtn = $('#qeCancelBtn');
    const qeSaveBtn = $('#qeSaveBtn');
    const toast = $('#editToast');
    const imageEditOverlay = $('#imageEditOverlay');
    const imageUploadInput = $('#imageUploadInput');
    const addItemOverlay = $('#addItemOverlay');
    const iconPickerGrid = $('#iconPickerGrid');
    const colorPickerGrid = $('#colorPickerGrid');
    const addItemCancelBtn = $('#addItemCancelBtn');
    const addItemConfirmBtn = $('#addItemConfirmBtn');
    const themeEditBtn = $('#themeEditBtn');
    const themeEditOverlay = $('#themeEditOverlay');
    const themeFontGrid = $('#themeFontGrid');
    const themeColorGrid = $('#themeColorGrid');
    const themeCancelBtn = $('#themeCancelBtn');
    const themeApplyBtn = $('#themeApplyBtn');
    const themeResetBtn = $('#themeResetBtn');

    function showToast(msg) {
        if (!toast) return;
        toast.textContent = msg;
        toast.classList.add('show');
        clearTimeout(showToast._t);
        showToast._t = setTimeout(() => toast.classList.remove('show'), 2200);
    }

    function openPinModal() {
        if (!pinModalOverlay) return;
        pinError.textContent = '';
        pinInput.value = '';
        pinModalOverlay.classList.add('active');
        setTimeout(() => pinInput.focus(), 50);
    }

    function closePinModal() {
        pinModalOverlay?.classList.remove('active');
    }

    function enterEditMode() {
        editModeOn = true;
        document.body.classList.add('edit-mode');
        $$('[data-edit-key]').forEach((el) => {
            if (!isLinkKey(el.getAttribute('data-edit-key'))) el.setAttribute('contenteditable', 'true');
        });
        showToast('Edit mode on — click highlighted text to change it, or use + Add buttons');
    }

    function exitEditMode() {
        editModeOn = false;
        document.body.classList.remove('edit-mode');
        $$('[data-edit-key]').forEach((el) => el.removeAttribute('contenteditable'));
    }

    editFab?.addEventListener('click', () => {
        if (editModeOn) return;
        openPinModal();
    });

    pinCancelBtn?.addEventListener('click', closePinModal);
    pinModalOverlay?.addEventListener('click', (e) => {
        if (e.target === pinModalOverlay) closePinModal();
    });

    function trySubmitPin() {
        if (pinInput.value.trim() === EDIT_PIN) {
            closePinModal();
            enterEditMode();
        } else {
            pinError.textContent = 'Incorrect PIN. Try again.';
        }
    }

    pinSubmitBtn?.addEventListener('click', trySubmitPin);
    pinInput?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') trySubmitPin();
    });

    exitEditBtn?.addEventListener('click', exitEditMode);

    // ===== Autosave while typing (works for original AND custom fields) =====
    function collectTextFields() {
        const fields = {};
        $$('[data-edit-key]').forEach((el) => {
            const key = el.getAttribute('data-edit-key');
            if (isLinkKey(key)) return;
            fields[key] = el.innerHTML.trim();
        });
        return fields;
    }

    function persistNow() {
        data.textFields = collectTextFields();
        saveData(data);
    }

    function scheduleSave() {
        clearTimeout(saveTimer);
        saveTimer = setTimeout(persistNow, 600);
    }

    document.addEventListener('input', (e) => {
        if (!editModeOn) return;
        if (!(e.target && e.target.hasAttribute && e.target.hasAttribute('data-edit-key'))) return;

        if (e.target.getAttribute('data-edit-key') === 'hero-name') {
            const name = e.target.textContent;
            $$('.sync-name').forEach((el) => { if (el !== e.target) el.textContent = name; });
            data.identity.name = name;
        }
        scheduleSave();
    });

    saveBtn?.addEventListener('click', () => {
        persistNow();
        showToast('Changes saved to this browser');
    });

    // ===== Export Backup =====
    exportBtn?.addEventListener('click', () => {
        persistNow();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'portfolio-content-backup.json';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        showToast('Backup file downloaded');
    });

    // ===== Import Backup =====
    importBtn?.addEventListener('click', () => importInput?.click());

    importInput?.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            try {
                const parsed = JSON.parse(reader.result);
                const merged = Object.assign(defaultData(), parsed);
                merged.customCards = Object.assign(defaultData().customCards, parsed.customCards || {});
                saveData(merged);
                location.reload(); // simplest way to rebuild custom cards cleanly
            } catch (err) {
                showToast('That file could not be read as a backup');
            }
        };
        reader.readAsText(file);
        importInput.value = '';
    });

    // ===== Reset All =====
    resetBtn?.addEventListener('click', () => {
        if (confirm('This erases all saved edits and added items in this browser, and restores the original content. Continue?')) {
            localStorage.removeItem(STORAGE_KEY);
            location.reload();
        }
    });

    // ===== Quick Edit (Identity & Links) Modal =====
    function openQuickEdit() {
        const id = data.identity;
        $('#qeName').value = id.name || $('.sync-name')?.textContent.trim() || '';
        $('#qeSubtitle').value = id.subtitle || (typeof textArray !== 'undefined' ? textArray[0] : '') || '';
        $('#qeEmail').value = id.email || $('.sync-email-text')?.textContent.trim() || '';
        $('#qePhone').value = id.phone || $('.sync-phone-text')?.textContent.trim() || '';
        $('#qeLocation').value = id.location || $('.sync-location')?.textContent.trim() || '';
        $('#qeGithub').value = id.github || $('.sync-github')?.getAttribute('href') || '';
        $('#qeLinkedin').value = id.linkedin || $('.sync-linkedin')?.getAttribute('href') || '';
        $('#qeResume').value = id.resume || $('#resumeLink')?.getAttribute('href') || '';
        quickEditOverlay?.classList.add('active');
    }

    quickEditBtn?.addEventListener('click', openQuickEdit);
    qeCancelBtn?.addEventListener('click', () => quickEditOverlay?.classList.remove('active'));
    quickEditOverlay?.addEventListener('click', (e) => {
        if (e.target === quickEditOverlay) quickEditOverlay.classList.remove('active');
    });

    qeSaveBtn?.addEventListener('click', () => {
        data.identity = {
            name: $('#qeName').value.trim(),
            subtitle: $('#qeSubtitle').value.trim(),
            email: $('#qeEmail').value.trim(),
            phone: $('#qePhone').value.trim(),
            location: $('#qeLocation').value.trim(),
            github: $('#qeGithub').value.trim(),
            linkedin: $('#qeLinkedin').value.trim(),
            resume: $('#qeResume').value.trim()
        };
        if (data.identity.subtitle && typeof textArray !== 'undefined') {
            textArray[0] = data.identity.subtitle;
            if (typeof typingText !== 'undefined' && typingText) {
                typingText.textContent = data.identity.subtitle;
            }
        }
        applyIdentity();
        saveData(data);
        quickEditOverlay?.classList.remove('active');
        showToast('Identity & links updated');
    });

    // ===== Profile Photo Upload =====
    imageEditOverlay?.addEventListener('click', () => imageUploadInput?.click());

    imageUploadInput?.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            showToast('Please choose an image file');
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            data.profileImage = reader.result;
            saveData(data);
            applyProfileImage();
            showToast('Photo updated');
        };
        reader.readAsDataURL(file);
        imageUploadInput.value = '';
    });

    // ===================================================
    // THEME & DESIGN MODAL
    // ===================================================
    let pendingFontId = null;
    let pendingPaletteId = null;

    function populateThemeGrids() {
        themeFontGrid.innerHTML = '';
        FONT_PAIRS.forEach((font) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'theme-font-btn';
            if (font.id === data.theme.fontId) btn.classList.add('selected');
            btn.dataset.fontId = font.id;
            btn.innerHTML =
                '<span class="font-preview" style="font-family:' + font.preview + ';">Aa</span>' +
                '<span class="font-label">' + font.label + '</span>';
            themeFontGrid.appendChild(btn);
        });

        themeColorGrid.innerHTML = '';
        COLOR_THEMES.forEach((palette) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'theme-color-btn';
            if (palette.id === data.theme.paletteId) btn.classList.add('selected');
            btn.dataset.paletteId = palette.id;
            btn.innerHTML =
                '<span class="swatch" style="background: linear-gradient(135deg, ' + palette.primary + ', ' + palette.secondary + ');"></span>' +
                '<span>' + palette.label + '</span>';
            themeColorGrid.appendChild(btn);
        });

        pendingFontId = data.theme.fontId;
        pendingPaletteId = data.theme.paletteId;
    }

    themeEditBtn?.addEventListener('click', () => {
        populateThemeGrids();
        themeEditOverlay?.classList.add('active');
    });

    themeFontGrid?.addEventListener('click', (e) => {
        const btn = e.target.closest('.theme-font-btn');
        if (!btn) return;
        themeFontGrid.querySelectorAll('.theme-font-btn').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        pendingFontId = btn.dataset.fontId;
    });

    themeColorGrid?.addEventListener('click', (e) => {
        const btn = e.target.closest('.theme-color-btn');
        if (!btn) return;
        themeColorGrid.querySelectorAll('.theme-color-btn').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        pendingPaletteId = btn.dataset.paletteId;
    });

    themeCancelBtn?.addEventListener('click', () => themeEditOverlay?.classList.remove('active'));
    themeEditOverlay?.addEventListener('click', (e) => {
        if (e.target === themeEditOverlay) themeEditOverlay.classList.remove('active');
    });

    themeApplyBtn?.addEventListener('click', () => {
        data.theme = {
            fontId: pendingFontId || data.theme.fontId,
            paletteId: pendingPaletteId || data.theme.paletteId
        };
        applyTheme(data.theme);
        saveData(data);
        themeEditOverlay?.classList.remove('active');
        showToast('Theme updated — saved to this browser');
    });

    themeResetBtn?.addEventListener('click', () => {
        data.theme = Object.assign({}, DEFAULT_THEME);
        applyTheme(data.theme);
        saveData(data);
        populateThemeGrids();
        showToast('Default theme restored');
    });

    // ===================================================
    // ADD NEW ITEM — icon/color picker, then insert the card
    // ===================================================
    let pendingAdd = null; // { type, targetId }
    let pickedIcon = null;
    let pickedColor = null;

    function buildPickerGrids(type) {
        const config = PICKER_CONFIG[type] || { icons: [], allowColor: false };

        // Icon grid — first tile is always "Auto" (no icon override)
        iconPickerGrid.innerHTML = '';
        const autoIconBtn = document.createElement('button');
        autoIconBtn.type = 'button';
        autoIconBtn.className = 'icon-pick-btn auto-option selected';
        autoIconBtn.textContent = 'Auto';
        autoIconBtn.dataset.icon = '';
        iconPickerGrid.appendChild(autoIconBtn);

        config.icons.forEach((iconClass) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'icon-pick-btn';
            btn.dataset.icon = iconClass;
            btn.innerHTML = '<i class="fas ' + iconClass + '"></i>';
            iconPickerGrid.appendChild(btn);
        });

        // Color grid — first tile is always "Auto" (matches theme, no override)
        colorPickerGrid.innerHTML = '';
        if (config.allowColor) {
            $('#colorPickerSection').style.display = '';
            const autoColorBtn = document.createElement('button');
            autoColorBtn.type = 'button';
            autoColorBtn.className = 'color-pick-btn auto-option selected';
            autoColorBtn.textContent = 'Auto';
            autoColorBtn.dataset.color = '';
            colorPickerGrid.appendChild(autoColorBtn);

            COLOR_OPTIONS.forEach((opt) => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'color-pick-btn';
                btn.dataset.color = opt.value;
                btn.title = opt.name;
                btn.style.background = 'rgb(' + opt.value + ')';
                colorPickerGrid.appendChild(btn);
            });
        } else {
            $('#colorPickerSection').style.display = 'none';
        }

        pickedIcon = null;
        pickedColor = null;
    }

    iconPickerGrid?.addEventListener('click', (e) => {
        const btn = e.target.closest('.icon-pick-btn');
        if (!btn) return;
        iconPickerGrid.querySelectorAll('.icon-pick-btn').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        pickedIcon = btn.dataset.icon || null;
    });

    colorPickerGrid?.addEventListener('click', (e) => {
        const btn = e.target.closest('.color-pick-btn');
        if (!btn) return;
        colorPickerGrid.querySelectorAll('.color-pick-btn').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        pickedColor = btn.dataset.color || null;
    });

    function openAddItemModal(type, targetId) {
        pendingAdd = { type: type, targetId: targetId };
        buildPickerGrids(type);
        addItemOverlay?.classList.add('active');
    }

    function closeAddItemModal() {
        pendingAdd = null;
        addItemOverlay?.classList.remove('active');
    }

    addItemCancelBtn?.addEventListener('click', closeAddItemModal);
    addItemOverlay?.addEventListener('click', (e) => {
        if (e.target === addItemOverlay) closeAddItemModal();
    });

    addItemConfirmBtn?.addEventListener('click', () => {
        if (!pendingAdd) return;
        addNewItem(pendingAdd.type, pendingAdd.targetId, { icon: pickedIcon, color: pickedColor });
        closeAddItemModal();
    });

    function addNewItem(type, targetId, options) {
        const target = document.getElementById(targetId);
        if (!target) return;

        options = options || {};
        const id = genId('c-' + type + '-');
        const el = buildCard(type, id, options);
        target.appendChild(el);

        data.customCards[type] = data.customCards[type] || [];
        data.customCards[type].push({
            id: id,
            targetId: targetId,
            icon: options.icon || null,
            color: options.color || null
        });
        saveData(data);

        if (editModeOn) makeFieldsEditable(el);

        const firstField = el.querySelector('[data-edit-key]');
        firstField?.focus();

        showToast('New item added — click its text to fill it in');
    }

    // Delegated: "+ Add ..." buttons open the picker modal
    document.addEventListener('click', (e) => {
        const addBtn = e.target.closest('.add-item-btn');
        if (addBtn) {
            openAddItemModal(addBtn.getAttribute('data-add-type'), addBtn.getAttribute('data-add-target'));
            return;
        }

        // Delegated: delete (x) button on any custom card
        const delBtn = e.target.closest('.delete-item-btn');
        if (delBtn) {
            const cardEl = delBtn.closest('.custom-item-wrap');
            if (!cardEl) return;
            if (!confirm('Remove this item? This cannot be undone.')) return;

            const type = cardEl.getAttribute('data-custom-type');
            const id = cardEl.getAttribute('data-custom-id');

            if (data.customCards[type]) {
                data.customCards[type] = data.customCards[type].filter((it) => it.id !== id);
            }
            Object.keys(data.textFields).forEach((k) => { if (k.indexOf(id) === 0) delete data.textFields[k]; });
            Object.keys(data.linkFields).forEach((k) => { if (k.indexOf(id) === 0) delete data.linkFields[k]; });
            saveData(data);
            cardEl.remove();
            showToast('Item removed');
            return;
        }

        // Delegated: click a GitHub link field to change its URL
        const linkEl = e.target.closest('[data-edit-key$="-github"]');
        if (linkEl && editModeOn) {
            e.preventDefault();
            const key = linkEl.getAttribute('data-edit-key');
            const current = linkEl.getAttribute('href') || '';
            const next = prompt('GitHub link for this project:', current);
            if (next && next.trim()) {
                data.linkFields[key] = next.trim();
                linkEl.setAttribute('href', next.trim());
                persistNow();
                showToast('Link updated');
            }
        }
    });

})();