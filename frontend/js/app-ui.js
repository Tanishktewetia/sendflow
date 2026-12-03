/**
 * SendFlow dashboard: presentation-only helpers.
 *
 * app.js owns all data and behaviour. This file only reads what app.js writes
 * into the DOM (progress text, status class, success rates) and turns it into
 * visuals: progress bar, run state badge, rate bars, page subtitle, merge-tag
 * chips and the sample CSV download. Nothing here calls the API.
 */
(function () {
    'use strict';

    const $ = (id) => document.getElementById(id);

    function watch(el, fn, opts) {
        if (!el) return;
        new MutationObserver(fn).observe(el, opts || { childList: true, characterData: true, subtree: true });
        fn();
    }

    /* ---------- Current campaign: progress bar ---------- */
    function syncProgress() {
        const text = ($('statCampaignProgress')?.textContent || '').trim();
        const m = text.match(/^(\d+)\s*\/\s*(\d+)$/);
        const done = m ? Number(m[1]) : 0;
        const total = m ? Number(m[2]) : 0;
        const pct = total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0;
        const bar = $('runProgressBar');
        if (bar) bar.style.width = pct + '%';
        const label = $('runPercent');
        if (label) label.textContent = pct + '%';
    }

    /* ---------- Current campaign: state badge ---------- */
    function syncRunState() {
        const status = $('campaignStatus');
        const badge = $('runStateBadge');
        const dot = $('runIndicator');
        const panel = document.querySelector('.run-panel');
        if (!status || !badge) return;

        const text = status.textContent.trim();
        const cls = status.classList;
        // The text is the source of truth: app.js sometimes clears it after a run
        // and leaves the old "running" class behind.
        let state = 'idle';
        let label = 'Idle';
        if (!text) { state = 'idle'; label = 'Idle'; }
        else if (/fail/i.test(text) || cls.contains('error')) { state = 'error'; label = 'Failed'; }
        else if (/paused/i.test(text)) { state = 'paused'; label = 'Paused'; }
        else if (/running|sending/i.test(text)) { state = 'running'; label = 'Running'; }
        else if (/completed/i.test(text)) { state = 'done'; label = 'Completed'; }
        else if (/ready/i.test(text)) { state = 'ready'; label = 'Ready'; }
        else if (cls.contains('paused')) { state = 'paused'; label = 'Paused'; }
        else if (cls.contains('running')) { state = 'running'; label = 'Running'; }

        badge.textContent = label;
        badge.dataset.state = state;
        if (dot) dot.dataset.state = state;
        if (panel) panel.dataset.state = state;
        status.dataset.state = state;
    }

    /* ---------- KPI rate bars ---------- */
    function syncRate(id) {
        const el = $(id);
        if (!el) return;
        const bar = el.parentElement.querySelector('.rate-bar span');
        const pct = Math.max(0, Math.min(100, parseFloat(el.textContent) || 0));
        if (bar) bar.style.width = pct + '%';
    }

    /* ---------- Page subtitle follows the active section ---------- */
    const SUBTITLES = {
        dashboard: 'Live status of your current campaign and sending history.',
        compose: 'Write the email once. Merge tags fill in for every row of your list.',
        upload: 'Upload recipient lists. They run through the queue in order.',
        logs: 'Every send, failure and state change, streamed as it happens.'
    };
    function syncSubtitle() {
        const active = document.querySelector('.content-section.active');
        const sub = $('pageSubtitle');
        if (!active || !sub) return;
        const key = active.id.replace(/-section$/, '');
        sub.textContent = SUBTITLES[key] || '';
        document.body.dataset.section = key;
    }

    /* ---------- Merge-tag chips ---------- */
    function setupTagChips() {
        const body = $('emailBody');
        const bar = $('tagBar');
        if (!body || !bar) return;
        bar.addEventListener('click', (e) => {
            const chip = e.target.closest('.tag-chip');
            if (!chip) return;
            const tag = chip.dataset.tag;
            const start = body.selectionStart ?? body.value.length;
            const end = body.selectionEnd ?? body.value.length;
            body.setRangeText(tag, start, end, 'end');
            body.focus();
            // app.js listens for input to refresh the preview and autosave
            body.dispatchEvent(new Event('input', { bubbles: true }));
        });
    }

    /* ---------- Sample CSV ---------- */
    function setupSampleCsv() {
        const link = $('downloadSampleCsv');
        if (!link) return;
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const csv = [
                'name,email,company,customField1,customField2',
                'Ada Lovelace,ada@example.com,Analytical Engines,Pro plan,London',
                'Grace Hopper,grace@example.com,Navy Labs,Team plan,Arlington',
                'Alan Turing,alan@example.com,Bletchley Park,Free plan,Manchester'
            ].join('\n') + '\n';
            const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
            const a = document.createElement('a');
            a.href = url;
            a.download = 'sendflow-sample.csv';
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
        });
    }

    function init() {
        const today = $('todayDateBadge');
        if (today) {
            today.textContent = new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
        }

        watch($('statCampaignProgress'), syncProgress);
        watch($('campaignStatus'), syncRunState, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['class'] });
        watch($('statTodaySuccessRate'), () => syncRate('statTodaySuccessRate'));
        watch($('statSuccessRate'), () => syncRate('statSuccessRate'));

        document.querySelectorAll('.content-section').forEach((section) => {
            new MutationObserver(syncSubtitle).observe(section, { attributes: true, attributeFilter: ['class'] });
        });
        syncSubtitle();

        // Keyboard access for the mobile menu toggle (it is a div in app.js)
        const toggle = $('mobileMenuToggle');
        toggle?.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle.click(); }
        });

        setupTagChips();
        setupSampleCsv();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
