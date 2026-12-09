/* ==========================================================================
   أحمد خالد — مهندس برمجيات
   Vanilla JS, no dependencies.
   ========================================================================== */
(() => {
    'use strict';

    const $ = (s, c = document) => c.querySelector(s);
    const $$ = (s, c = document) => [...c.querySelectorAll(s)];
    const root = document.documentElement;

    // UI strings follow the page language (index.html = Arabic, en/ = English)
    const isEn = (root.lang || '').toLowerCase().startsWith('en');
    const T = isEn
        ? { openMenu: 'Open menu', closeMenu: 'Close menu', copied: 'Copied', copyFailed: "Couldn't copy" }
        : { openMenu: 'فتح القائمة', closeMenu: 'إغلاق القائمة', copied: 'تم النسخ', copyFailed: 'تعذّر النسخ' };

    /* ----------------------------------------------------------------------
       1. Reveal on scroll
       ---------------------------------------------------------------------- */
    const revealIO = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-in');
            revealIO.unobserve(entry.target);
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    $$('[data-reveal]').forEach((el) => revealIO.observe(el));

    /* ----------------------------------------------------------------------
       2. Nav: dark over the sunset/footer, light over cream; active link;
          mobile panel
       ---------------------------------------------------------------------- */
    const nav = $('#nav');
    const darkZones = $$('[data-nav-dark]');
    let ticking = false;

    function updateNavTone() {
        const box = nav.getBoundingClientRect();
        const y = box.top + 26; // middle of the 52px bar
        const overDark = darkZones.some((z) => {
            const r = z.getBoundingClientRect();
            return r.top <= y && r.bottom >= y;
        });
        nav.classList.toggle('on-light', !overDark);
        ticking = false;
    }
    window.addEventListener('scroll', () => {
        if (!ticking) { requestAnimationFrame(updateNavTone); ticking = true; }
    }, { passive: true });
    window.addEventListener('resize', updateNavTone);
    updateNavTone();

    // Sections map to the nav item that "owns" them.
    const owner = { home: null, work: 'work', about: 'about', expertise: 'expertise', achievements: 'achievements', skills: 'achievements', contact: 'contact' };
    const navAnchors = $$('.nav-links a, .nav-panel nav a');
    const sectionIO = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const id = entry.target.id in owner ? owner[entry.target.id] : entry.target.id;
            navAnchors.forEach((a) => {
                const on = id !== null && a.getAttribute('href') === '#' + id;
                a.classList.toggle('is-active', on);
                if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
            });
        });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id], #work').forEach((s) => sectionIO.observe(s));

    const toggle = $('#navToggle');
    const panel = $('#navPanel');
    function setMenu(open) {
        panel.hidden = !open;
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? T.closeMenu : T.openMenu);
    }
    if (toggle && panel) {
        toggle.addEventListener('click', () => setMenu(panel.hidden));
        $$('a', panel).forEach((a) => a.addEventListener('click', () => setMenu(false)));
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !panel.hidden) { setMenu(false); toggle.focus(); }
        });
        document.addEventListener('click', (e) => {
            if (!panel.hidden && !nav.contains(e.target)) setMenu(false);
        });
        window.addEventListener('resize', () => { if (window.innerWidth > 960) setMenu(false); });
    }

    /* ----------------------------------------------------------------------
       3. Lightbox for achievement photos
       ---------------------------------------------------------------------- */
    const lightbox = $('#lightbox');
    if (lightbox && typeof lightbox.showModal === 'function') {
        const lbImg = $('#lightboxImg');
        const lbCap = $('#lightboxCap');
        let opener = null;
        $$('.award-media').forEach((btn) => {
            btn.addEventListener('click', () => {
                const img = $('img', btn);
                lbImg.src = img.currentSrc || img.src;
                lbImg.alt = img.alt;
                lbCap.textContent = btn.dataset.caption || '';
                opener = btn;
                lightbox.showModal();
            });
        });
        $('.lightbox-close', lightbox).addEventListener('click', () => lightbox.close());
        lightbox.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.close(); });
        lightbox.addEventListener('close', () => { if (opener) opener.focus(); });
    }

    /* ----------------------------------------------------------------------
       4. Copy e-mail (hero chip + contact row)
       ---------------------------------------------------------------------- */
    async function copyText(text) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.setAttribute('readonly', '');
            ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
            document.body.appendChild(ta);
            ta.select();
            let ok = false;
            try { ok = document.execCommand('copy'); } catch { ok = false; }
            ta.remove();
            return ok;
        }
    }
    $$('[data-copy]').forEach((btn) => {
        const label = $('[data-copied-label]', btn);
        let t;
        btn.addEventListener('click', async () => {
            const ok = await copyText(btn.dataset.copy);
            if (label) label.textContent = ok ? T.copied : T.copyFailed;
            btn.dataset.copied = String(ok);
            clearTimeout(t);
            t = setTimeout(() => {
                delete btn.dataset.copied;
                if (label) label.textContent = '';
            }, 1800);
        });
    });

    /* ----------------------------------------------------------------------
       5. Footer year
       ---------------------------------------------------------------------- */
    const year = $('#year');
    if (year) year.textContent = String(new Date().getFullYear());
})();
