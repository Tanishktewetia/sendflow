// ==========================================
// Marketing pages: mobile menu + reveal-on-scroll
// ==========================================

(function () {
    const menuBtn = document.getElementById('mobileMenuBtn');
    const panel = document.getElementById('mobileMenuPanel');
    const overlay = document.getElementById('mobileMenuOverlay');

    if (menuBtn && panel && overlay) {
        const setOpen = (open) => {
            panel.classList.toggle('active', open);
            overlay.classList.toggle('active', open);
            menuBtn.setAttribute('aria-expanded', String(open));
            menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
            menuBtn.innerHTML = open
                ? '<i class="fas fa-xmark" aria-hidden="true"></i>'
                : '<i class="fas fa-bars" aria-hidden="true"></i>';
            document.body.style.overflow = open ? 'hidden' : '';
        };

        menuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            setOpen(!panel.classList.contains('active'));
        });
        overlay.addEventListener('click', () => setOpen(false));
        panel.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setOpen(false)));
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && panel.classList.contains('active')) setOpen(false);
        });
        window.addEventListener('resize', () => {
            if (window.innerWidth > 820 && panel.classList.contains('active')) setOpen(false);
        });
    }

    // Reveal cards as they scroll into view (skipped when the user prefers reduced motion)
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const targets = document.querySelectorAll('.step, .bento-card, .stack-card, .cta-panel, .policy-section');
    if (reduceMotion || !('IntersectionObserver' in window) || targets.length === 0) return;

    const style = document.createElement('style');
    style.textContent = `
        .reveal { opacity: 0; transform: translateY(16px); transition: opacity .6s cubic-bezier(.2,.8,.2,1), transform .6s cubic-bezier(.2,.8,.2,1); }
        .reveal.in { opacity: 1; transform: none; }
    `;
    document.head.appendChild(style);

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('in');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    targets.forEach((el, i) => {
        el.classList.add('reveal');
        el.style.transitionDelay = `${(i % 3) * 70}ms`;
        observer.observe(el);
    });
})();
