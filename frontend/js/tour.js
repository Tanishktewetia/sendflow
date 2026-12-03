/**
 * SendFlow onboarding tour (driver.js 1.4.0, loaded from jsDelivr in app.html).
 *
 * Runs automatically the first time each user opens the dashboard in a browser,
 * and again whenever they choose "Start tour" in the profile menu.
 * Each step prepares the screen it points at (switches section, opens Settings),
 * so Next and Back both land on the right view.
 */

let tourDriver = null;
let tourAutoStartScheduled = false;

const MOBILE_MAX = 768;

/* ---------------- completion flag (per user) ---------------- */

function tourStorageKey() {
    let userId = null;
    try {
        userId = typeof getCurrentUserId === 'function' ? getCurrentUserId() : null;
    } catch (e) {
        userId = null;
    }
    return `sendflow.tourCompleted.${userId || 'anonymous'}`;
}

function isTourCompleted() {
    return localStorage.getItem(tourStorageKey()) === 'true';
}

function markTourCompleted() {
    localStorage.setItem(tourStorageKey(), 'true');
}

/* ---------------- screen preparation helpers ---------------- */

function tourShowSection(name) {
    closeTourProfileMenu();
    tourCloseSettings();
    if (typeof switchSection === 'function') switchSection(name);
    window.scrollTo(0, 0);
}

function tourOpenSettings(tab) {
    closeTourProfileMenu();
    if (typeof openSettingsModal === 'function') openSettingsModal();
    const tabBtn = document.querySelector(`.settings-nav-item[data-section="${tab}"]`);
    if (tabBtn && !tabBtn.classList.contains('active')) tabBtn.click();
}

function tourCloseSettings() {
    const modal = document.getElementById('settingsModal');
    if (modal && modal.classList.contains('active') && typeof closeSettingsModal === 'function') {
        closeSettingsModal();
    }
}

function closeTourProfileMenu() {
    document.getElementById('profileTooltip')?.classList.remove('active');
}

function isOnScreen(el) {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.right > 0 && r.left < window.innerWidth;
}

/**
 * Build a step target: run `prepare`, then return the element if it is visible.
 * Returning undefined makes driver.js show the popover centred on screen,
 * which is what we want for sidebar items on phones (the sidebar is off-canvas).
 */
function tourTarget(selector, prepare) {
    return () => {
        if (prepare) prepare();
        const el = document.querySelector(selector);
        if (!isOnScreen(el)) return undefined;
        el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        return el;
    };
}

/* ---------------- steps ---------------- */

function buildTourSteps() {
    const isMobile = window.innerWidth <= MOBILE_MAX;
    const sidebarNote = isMobile ? ' Open the menu button at the top left to reach it.' : '';

    return [
        {
            element: tourTarget('#__none__', () => tourShowSection('dashboard')),
            popover: {
                title: 'Welcome to SendFlow',
                description: 'This short tour walks through a full campaign: connect a sender, upload a list, write the email and watch it go out. It takes about a minute.'
            }
        },
        {
            element: tourTarget('.sidebar-nav', () => tourShowSection('dashboard')),
            popover: {
                title: 'Your workspace',
                description: `<strong>Dashboard</strong> shows live progress, <strong>Compose</strong> holds your message, <strong>Recipients</strong> takes your CSV lists and <strong>Logs</strong> records every send.${sidebarNote}`,
                side: 'right',
                align: 'start'
            }
        },
        {
            element: tourTarget('#emailProvidersForm', () => tourOpenSettings('email-provider')),
            popover: {
                title: 'Step 1 · Connect an email provider',
                description: 'Campaigns send from your own account: Gmail SMTP (app password), Resend (API key) or Outlook. SendFlow sends a test email to check the credentials before saving them. You can\'t start a campaign until one is verified.',
                side: 'left',
                align: 'start'
            }
        },
        {
            element: tourTarget('.default-email-setting', () => tourOpenSettings('email-provider')),
            popover: {
                title: 'Pick how providers are chosen',
                description: 'Use the starred default every time, or have SendFlow ask which provider to use whenever you press Start.',
                side: 'left',
                align: 'center'
            }
        },
        {
            element: tourTarget('#uploadForm', () => tourShowSection('upload')),
            popover: {
                title: 'Step 2 · Upload recipients',
                description: 'Drop in a CSV with <code>name</code> and <code>email</code> columns. You\'ll see a preview before confirming. Up to five lists can wait in the queue, and they run in order.',
                side: 'bottom',
                align: 'center'
            }
        },
        {
            element: tourTarget('.csv-format-info', () => tourShowSection('upload')),
            popover: {
                title: 'Not sure about the format?',
                description: 'Optional columns <code>company</code>, <code>customField1</code> and <code>customField2</code> become merge tags too. Download the sample CSV to start from a working file.',
                side: 'left',
                align: 'start'
            }
        },
        {
            element: tourTarget('#tagBar', () => tourShowSection('compose')),
            popover: {
                title: 'Step 3 · Write once, personalise every row',
                description: 'Click a tag to insert it at the cursor. <code>{{name}}</code>, <code>{{company}}</code> and the rest are filled in from each row, in the subject and the body.',
                side: 'bottom',
                align: 'start'
            }
        },
        {
            element: tourTarget('.preview-card', () => tourShowSection('compose')),
            popover: {
                title: 'Check the preview',
                description: 'The preview updates as you type. To try it on a few people first, set <strong>Send to</strong> to a range of rows.',
                side: 'left',
                align: 'start'
            }
        },
        {
            element: tourTarget('.campaign-control', () => tourShowSection('compose')),
            popover: {
                title: 'Step 4 · Start the campaign',
                description: '<strong>Start campaign</strong> sends to the next list in the queue. You can pause and resume at any time, and the reset button frees a run that got stuck.',
                side: 'bottom',
                align: 'end'
            }
        },
        {
            element: tourTarget('.run-panel', () => tourShowSection('dashboard')),
            popover: {
                title: 'Watch it run',
                description: 'Progress, the provider in use and the next list update live. Today and Lifetime totals sit underneath.',
                side: 'bottom',
                align: 'center'
            }
        },
        {
            element: tourTarget('#logs-section .terminal-card', () => tourShowSection('logs')),
            popover: {
                title: 'Every row, logged',
                description: 'Each send, failure and pause appears here as it happens. Use <strong>Export</strong> to download the log as a text file.',
                side: 'top',
                align: 'center'
            }
        },
        {
            element: tourTarget('#profileSidebarBtn', () => tourShowSection('dashboard')),
            popover: {
                title: 'You\'re ready',
                description: `Your profile, Settings and this tour live in the account menu.${sidebarNote} Start by adding an email provider in Settings.`,
                side: 'right',
                align: 'end',
                doneBtnText: 'Finish'
            }
        }
    ];
}

/* ---------------- lifecycle ---------------- */

function driverFactory() {
    return window.driver && window.driver.js && typeof window.driver.js.driver === 'function'
        ? window.driver.js.driver
        : null;
}

function startTour() {
    const factory = driverFactory();
    if (!factory) {
        if (typeof showNotification === 'function') {
            showNotification('The tour could not load. Check your connection and try again.', 'error');
        }
        return false;
    }

    if (tourDriver) {
        tourDriver.destroy();
        tourDriver = null;
    }

    document.body.classList.add('touring');

    tourDriver = factory({
        animate: true,
        smoothScroll: false,
        allowClose: true,
        // Clicking the dimmed area does nothing; use Close or Finish to leave
        overlayClickBehavior: () => {},
        overlayOpacity: 0.72,
        stagePadding: 6,
        stageRadius: 12,
        disableActiveInteraction: true,
        popoverClass: 'driver-popover-custom',
        showProgress: true,
        progressText: '{{current}} of {{total}}',
        showButtons: ['next', 'previous', 'close'],
        nextBtnText: 'Next',
        prevBtnText: 'Back',
        doneBtnText: 'Finish',
        steps: buildTourSteps(),
        // Add a "Skip tour" button to every step except the last (which has Finish)
        onPopoverRender: (popover, { driver: activeDriver }) => {
            if (activeDriver && activeDriver.isLastStep()) return;
            const skip = document.createElement('button');
            skip.type = 'button';
            skip.className = 'tour-skip-btn';
            skip.textContent = 'Skip tour';
            skip.setAttribute('aria-label', 'Skip the tour');
            skip.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                (activeDriver || tourDriver)?.destroy();
            });
            popover.footer.insertBefore(skip, popover.footer.firstChild);
        },
        onDestroyed: () => {
            markTourCompleted();
            document.body.classList.remove('touring');
            tourCloseSettings();
            closeTourProfileMenu();
            if (typeof switchSection === 'function') switchSection('dashboard');
            tourDriver = null;
        }
    });

    tourDriver.drive();
    return true;
}

/** "Start tour" in the profile menu */
function restartTour() {
    closeTourProfileMenu();
    startTour();
    return false;
}

/** Kept for compatibility with older markup */
function skipTour() {
    if (tourDriver) tourDriver.destroy();
    markTourCompleted();
    return false;
}

/** First visit for this user: start automatically once the dashboard has settled */
function scheduleFirstRunTour() {
    if (tourAutoStartScheduled) return;
    tourAutoStartScheduled = true;
    setTimeout(() => {
        if (isTourCompleted()) return;
        // Don't interrupt a campaign that is already running
        if (localStorage.getItem('currentProcessingCSVId')) return;
        // Wait until no other modal is open
        if (document.querySelector('.modal.active, .settings-modal.active, .profile-modal.active')) return;
        startTour();
    }, 1200);
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', scheduleFirstRunTour);
} else {
    scheduleFirstRunTour();
}
