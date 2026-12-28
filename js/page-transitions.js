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
})();
