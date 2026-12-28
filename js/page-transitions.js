(() => {
    if (window.__paanzPageTransitions) return;
    window.__paanzPageTransitions = true;

    const prefetched = new Set();
    function prefetch(href) {
        if (!href || prefetched.has(href)) return;
        prefetched.add(href);
        const link = document.createElement('link');
        link.rel = 'prefetch';
        link.as = 'document';
        link.href = href;
        document.head.appendChild(link);
    }

    function internalUrl(a) {
        if (!a || !a.href) return null;
        if (a.target && a.target !== '_self') return null;
        if (a.hasAttribute('download')) return null;
        let u;
        try { u = new URL(a.href, location.href); } catch (e) { return null; }
        if (u.origin !== location.origin) return null;
        if (u.pathname === location.pathname && u.search === location.search) return null;
        return u;
    }

    function warmFromEvent(e) {
        const t = e.target;
        const a = t && t.closest ? t.closest('a[href]') : null;
        const u = internalUrl(a);
        if (u) prefetch(u.pathname + u.search);
    }

    document.addEventListener('pointerover', warmFromEvent, { passive: true });
    document.addEventListener('pointerdown', warmFromEvent, { passive: true });
    document.addEventListener('touchstart', warmFromEvent, { passive: true });

    const WARM = [
        ['script', 'js/about-scroll-v3.js'], ['style', 'css/about-scroll-v3.css'],
        ['script', 'js/games-gallery-v3.js'], ['style', 'css/games-gallery.css'],
        ['script', 'js/honors-3d.js'], ['style', 'css/honors.css'], ['script', 'vendor/three/three.r128.min.js'],
        ['script', 'js/roadmap.js'], ['script', 'js/roadmap-effects.js'], ['script', 'js/orbit-three.js'], ['style', 'css/roadmap.css'],
        ['script', 'js/lightbox.js'], ['script', 'vendor/gsap/ScrollTrigger.min.js'], ['script', 'vendor/gsap/Observer.min.js']
    ];
    let warmed = false;
    function warmAll() {
        if (warmed) return;
        warmed = true;
        for (const [as, href] of WARM) {
            const l = document.createElement('link');
            l.rel = 'prefetch';
            l.as = as;
            l.href = href;
            document.head.appendChild(l);
        }
    }
    if (document.readyState === 'complete') setTimeout(warmAll, 600);
    else window.addEventListener('load', () => setTimeout(warmAll, 600), { once: true });
})();
