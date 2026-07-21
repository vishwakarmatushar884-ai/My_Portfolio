/* ===========================================================
   PORTFOLIO CONTENT MANAGER  (Edit Mode)
   -----------------------------------------------------------
   Lets you update your own text, photo, and contact/social
   links directly on the live site - no code editor needed.

   - Click the pencil button (bottom-left) and enter the PIN
     to unlock editing.
   - Click any highlighted text to change it - it autosaves to
     this browser's storage as you type.
   - Use "Identity & Links" to update your name, email, phone,
     location, GitHub/LinkedIn URLs, and resume link in one go
     (updates every place they appear on the page).
   - Use "Export Backup" / "Import Backup" to move your saved
     edits between browsers/devices, or keep a copy safe.
   - "Reset All" wipes saved edits and restores the original
     content that shipped in this file.

   Change EDIT_PIN below to whatever you like.
   =========================================================== */

(function () {
    'use strict';

    const EDIT_PIN = '2026';
    const STORAGE_KEY = 'tvPortfolioDataV1';

    // Keys that represent a LINK (href) rather than visible text.
    const LINK_KEYS = ['proj-1-github', 'proj-2-github', 'proj-3-github'];

    const $ = (sel) => document.querySelector(sel);
    const $$ = (sel) => Array.from(document.querySelectorAll(sel));

    function loadData() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            return raw ? JSON.parse(raw) : { textFields: {}, linkFields: {}, identity: {}, profileImage: null };
        } catch (e) {
            console.warn('Could not read saved portfolio data:', e);
            return { textFields: {}, linkFields: {}, identity: {}, profileImage: null };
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
    data.textFields = data.textFields || {};
    data.linkFields = data.linkFields || {};
    data.identity = data.identity || {};

    // ===== Apply saved subtitle to the typing effect BEFORE it types =====
    // (script.js defines `textArray` and `typingText` at top level; since
    // this file loads after script.js in the same document, they are
    // reachable here even though they're declared with const/let.)
    if (data.identity.subtitle && typeof textArray !== 'undefined') {
        textArray[0] = data.identity.subtitle;
    }

    function applyTextFields() {
        $$('[data-edit-key]').forEach((el) => {
            const key = el.getAttribute('data-edit-key');
            if (LINK_KEYS.includes(key)) return; // handled by applyLinkFields
            if (data.textFields[key] !== undefined) {
                el.innerHTML = data.textFields[key];
            }
        });
    }

    function applyLinkFields() {
        LINK_KEYS.forEach((key) => {
            if (data.linkFields[key]) {
                const el = document.getElementById(key);
                if (el) el.setAttribute('href', data.linkFields[key]);
            }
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

    applyTextFields();
    applyLinkFields();
    applyIdentity();
    applyProfileImage();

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
    const editToolbar = $('#editToolbar');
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

    function bindLinkEditors() {
        LINK_KEYS.forEach((key) => {
            const el = document.getElementById(key);
            if (!el) return;
            el.addEventListener('click', (e) => {
                if (!editModeOn) return;
                e.preventDefault();
                const current = el.getAttribute('href') || '';
                const next = prompt('GitHub link for this project:', current);
                if (next && next.trim()) {
                    data.linkFields[key] = next.trim();
                    el.setAttribute('href', next.trim());
                    persistNow();
                    showToast('Link updated');
                }
            });
        });
    }

    function enterEditMode() {
        editModeOn = true;
        document.body.classList.add('edit-mode');
        $$('[data-edit-key]').forEach((el) => {
            const key = el.getAttribute('data-edit-key');
            if (!LINK_KEYS.includes(key)) el.setAttribute('contenteditable', 'true');
        });
        showToast('Edit mode on — click any highlighted text to change it');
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

    // ===== Autosave while typing =====
    function collectTextFields() {
        const fields = {};
        $$('[data-edit-key]').forEach((el) => {
            const key = el.getAttribute('data-edit-key');
            if (LINK_KEYS.includes(key)) return;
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

        // Keep every "name" instance in sync live while editing the hero name.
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
                data = Object.assign({ textFields: {}, linkFields: {}, identity: {}, profileImage: null }, parsed);
                data.textFields = data.textFields || {};
                data.linkFields = data.linkFields || {};
                data.identity = data.identity || {};
                saveData(data);
                applyTextFields();
                applyLinkFields();
                applyIdentity();
                applyProfileImage();
                showToast('Backup imported successfully');
            } catch (err) {
                showToast('That file could not be read as a backup');
            }
        };
        reader.readAsText(file);
        importInput.value = '';
    });

    // ===== Reset All =====
    resetBtn?.addEventListener('click', () => {
        if (confirm('This erases all saved edits in this browser and restores the original content. Continue?')) {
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

    bindLinkEditors();

    // ===================================================
    // Ambient cursor glow (desktop only, follows pointer)
    // ===================================================
    const cursorGlow = $('#cursorGlow');
    if (cursorGlow && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        window.addEventListener('mousemove', (e) => {
            cursorGlow.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;
        });
    }
})();