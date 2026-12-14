// ComandaYa — landing 2026-12
(function () {
    'use strict';

    var PLAY_URL = 'https://play.google.com/store/apps/details?id=com.aplicacion.orderapp';
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ---------- Dispositivo ----------
    var ua = navigator.userAgent || '';
    var isIOS = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    var isAndroid = /Android/i.test(ua);
    var device = isIOS ? 'ios' : isAndroid ? 'android' : 'desktop';

    // ---------- Analítica (GA4) ----------
    // gtag se carga en index.html. Si un bloqueador lo impide, track() no hace nada y la página sigue igual.
    function track(name, params) {
        try { if (typeof window.gtag === 'function') window.gtag('event', name, params || {}); } catch (e) {}
    }
    // Zona de la página donde ocurrió el clic: id de la sección, o nav / footer.
    function zoneOf(el) {
        if (el.closest('.nav')) return 'nav';
        if (el.closest('.footer')) return 'footer';
        if (el.closest('.final')) return 'cta_final';
        var sec = el.closest('section[id]');
        return sec ? sec.id : 'otro';
    }

    var card = document.querySelector('.device[data-device="' + device + '"]');
    if (card) card.classList.add('is-you');

    var note = document.querySelector('[data-device-note]');
    if (note) {
        if (isIOS) {
            note.innerHTML = '10 días gratis, sin tarjeta. En iPhone funciona desde el navegador, sin descargar nada.';
        } else if (isAndroid) {
            note.innerHTML = '10 días gratis, sin tarjeta. Te registras desde la app. ¿Prefieres el navegador? <a href="/register">Crea tu cuenta en la aplicación web</a>.';
        }
    }

    // En Android, registrarse es descargar la app: todos los "crear cuenta" llevan a Google Play.
    if (isAndroid) {
        var PLAY_ICON = '<svg class="gp-logo" width="20" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.6 1.8 13.7 12 3.6 22.2c-.3-.3-.4-.7-.4-1.2V3c0-.5.1-.9.4-1.2z" fill="#4285F4"/><path d="M13.7 12 3.6 1.8c.4-.4 1-.4 1.6-.1L17 8.6z" fill="#34A853"/><path d="M13.7 12 17 15.4 5.2 22.3c-.6.3-1.2.3-1.6-.1z" fill="#EA4335"/><path d="M17 8.6l3.4 1.9c1.2.7 1.2 2.3 0 3L17 15.4 13.7 12z" fill="#FBBC04"/></svg>';
        function toPlay(a, html) {
            a.href = PLAY_URL;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            if (html) { a.innerHTML = html; a.classList.add('btn-gp'); }
        }
        document.querySelectorAll('a[href="/register"]').forEach(function (a) {
            if (note && note.contains(a)) return;
            if (a.classList.contains('btn-lg')) toPlay(a, PLAY_ICON + 'Descargar la app gratis');
            else if (a.classList.contains('nav-mobile-only')) toPlay(a, 'Descargar la app gratis');
            else toPlay(a, PLAY_ICON + a.textContent.trim());
        });
        var portal = document.querySelector('.btn-portal');
        if (portal) toPlay(portal, PLAY_ICON + 'Descargar app');
    }

    // ---------- Navegación ----------
    var nav = document.getElementById('nav');
    var toggle = document.getElementById('navToggle');
    var links = document.getElementById('navLinks');

    function setMenu(open) {
        links.classList.toggle('is-open', open);
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    }
    if (toggle && links) {
        toggle.addEventListener('click', function () { setMenu(!links.classList.contains('is-open')); });
        links.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    }

    var ticking = false;
    window.addEventListener('scroll', function () {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () {
            nav.classList.toggle('is-scrolled', window.scrollY > 8);
            ticking = false;
        });
    }, { passive: true });

    // ---------- Demo del hero: carta -> menú digital ----------
    var demo = document.getElementById('demo');
        var status = document.getElementById('panelStatus');
    var timers = [];

    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }

    function resetDemo() {
        timers.forEach(clearTimeout);
        timers = [];
        demo.classList.remove('is-aiming', 'is-flash', 'is-scanning', 'is-reading', 'is-finished');
        demo.querySelectorAll('.is-in, .is-read').forEach(function (el) { el.classList.remove('is-in', 'is-read'); });
        status.textContent = 'Leyendo tu carta…';
    }

    function runDemo() {
        resetDemo();
        later(function () { demo.classList.add('is-aiming'); status.textContent = 'Enfocando…'; }, 400);
        later(function () { demo.classList.add('is-flash'); }, 1300);
        later(function () { demo.classList.add('is-scanning', 'is-reading'); status.textContent = 'La IA está leyendo…'; }, 1650);

        var t = 1900;
        for (var i = 0; i < 6; i++) {
            (function (step, at) {
                later(function () {
                    var line = demo.querySelector('.carta-line[data-line="' + step + '"]');
                    if (line) line.classList.add('is-read');
                    demo.querySelectorAll('[data-step="' + step + '"]').forEach(function (el) { el.classList.add('is-in'); });
                    status.textContent = 'Encontré ' + (step + 1) + (step === 0 ? ' platillo' : ' platillos');
                }, at);
            })(i, t + i * 260);
        }

        later(function () {
            document.getElementById('panelDone').classList.add('is-in');
            status.textContent = 'Listo';
            demo.classList.remove('is-flash', 'is-scanning', 'is-reading');
            demo.classList.add('is-finished');
            scheduleNext();
        }, t + 6 * 260 + 250);
    }

    // Se repite sola mientras el hero está a la vista; se pausa si sales de ahí.
    var LOOP_PAUSE = 3200;      // tiempo que el menú terminado queda a la vista
    var visible = false;
    var loopTimer = null;
    function scheduleNext() {
        clearTimeout(loopTimer);
        loopTimer = setTimeout(function () { if (visible) runDemo(); }, LOOP_PAUSE);
    }
    if (demo && !reduceMotion) {
        status.textContent = 'Leyendo tu carta…';
        new IntersectionObserver(function (entries) {
            var was = visible;
            visible = entries[0].isIntersecting;
            if (visible && !was) runDemo();
            if (!visible) { timers.forEach(clearTimeout); clearTimeout(loopTimer); }
        }, { threshold: 0.35 }).observe(demo);
        document.addEventListener('visibilitychange', function () {
            if (document.hidden) { timers.forEach(clearTimeout); clearTimeout(loopTimer); }
            else if (visible) runDemo();
        });
    }

    // ---------- Pestañas de gestión ----------
    var tabs = Array.prototype.slice.call(document.querySelectorAll('.manage-tabs [role="tab"]'));
    function selectTab(tab, focus) {
        tabs.forEach(function (t) {
            var on = t === tab;
            t.setAttribute('aria-selected', String(on));
            t.tabIndex = on ? 0 : -1;
            document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
        });
        if (focus) tab.focus();
        if (window.matchMedia('(max-width: 900px)').matches) tab.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
    }
    tabs.forEach(function (t, i) {
        t.addEventListener('click', function () { selectTab(t, false); });
        t.addEventListener('keydown', function (e) {
            var next = null;
            if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
            if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
            if (next) { e.preventDefault(); selectTab(next, true); }
        });
    });

    // ---------- Precios: moneda por país + mensual / anual ----------
    // Mismos montos que la app (GetAvailablePlans.kt): Guatemala en quetzales, resto del mundo en dólares.
    var PRICES = {
        GTQ: {
            sym: 'Q', name: 'quetzales', note: 'Precios en quetzales (GTQ).', other: 'Ver en dólares', save: 'ahorra hasta 43%',
            basico:  { monthly: '175',   annual: '99',    year: '1,188' },
            pro:     { monthly: '275',   annual: '199',   year: '2,388' },
            premium: { monthly: '425',   annual: '350',   year: '4,200' }
        },
        USD: {
            sym: '$', name: 'dólares', note: 'Precios en dólares (USD).', other: 'Ver en quetzales', save: 'ahorra hasta 43%',
            basico:  { monthly: '22.99', annual: '12.99', year: '155.88' },
            pro:     { monthly: '35.99', annual: '25.99', year: '311.88' },
            premium: { monthly: '54.99', annual: '44.99', year: '539.88' }
        }
    };
    function detectCurrency() {
        try {
            var saved = localStorage.getItem('cy-moneda');
            if (saved === 'GTQ' || saved === 'USD') return saved;
        } catch (e) {}
        var tz = '';
        try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
        if (tz) return tz === 'America/Guatemala' ? 'GTQ' : 'USD';
        return /-GT$/i.test(navigator.language || '') ? 'GTQ' : 'USD';
    }
    var currency = detectCurrency();
    var billing = 'annual';
    var billingButtons = document.querySelectorAll('.billing-opt');

    function renderPrices() {
        var p = PRICES[currency];
        billingButtons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.billing === billing)); });
        document.querySelectorAll('.plan .amount').forEach(function (el) { el.textContent = p.sym + p[el.dataset.plan][billing]; });
        document.querySelectorAll('.plan-bill').forEach(function (el) {
            el.textContent = billing === 'annual' ? p.sym + p[el.dataset.plan].year + ' al año' : 'Pago mes a mes';
        });
        document.querySelectorAll('[data-currency-name]').forEach(function (el) { el.textContent = p.name; });
        var save = document.querySelector('[data-save]');
        if (save) save.textContent = p.save;
        var note = document.querySelector('[data-currency-note]');
        if (note) note.textContent = p.note;
        var sw = document.getElementById('currencySwitch');
        if (sw) sw.textContent = p.other;
    }
    billingButtons.forEach(function (b) {
        b.addEventListener('click', function () { billing = b.dataset.billing; renderPrices(); });
    });
    var currencySwitch = document.getElementById('currencySwitch');
    if (currencySwitch) currencySwitch.addEventListener('click', function () {
        currency = currency === 'GTQ' ? 'USD' : 'GTQ';
        try { localStorage.setItem('cy-moneda', currency); } catch (e) {}
        renderPrices();
    });
    renderPrices();

    // ---------- Video: loop de cocina; botón cambia a la demo completa con sonido ----------
    var reel = document.getElementById('reel');
    var video = document.getElementById('reelVideo');
    var play = document.getElementById('reelPlay');
    if (reel && video && play) {
        var inDemo = false;
        if (!reduceMotion) {
            new IntersectionObserver(function (entries) {
                if (inDemo) return;
                if (entries[0].isIntersecting) { video.play().catch(function () {}); } else { video.pause(); }
            }, { threshold: 0.4 }).observe(reel);
        }
        play.addEventListener('click', function () {
            inDemo = true;
            video.pause();
            video.loop = false;
            video.muted = false;
            video.poster = 'en_accion_poster.jpg';
            video.src = 'en_accion_web.mp4';
            video.setAttribute('controls', '');
            reel.classList.add('is-playing');
            video.play();
        });
        video.addEventListener('ended', function () {
            if (!inDemo) return;
            inDemo = false;
            video.removeAttribute('controls');
            reel.classList.remove('is-playing');
            video.muted = true;
            video.loop = true;
            video.poster = 'cocina.jpg';
            video.src = 'cocina.mp4';
            if (!reduceMotion) video.play().catch(function () {});
        });
    }

    // ---------- Eventos de analítica ----------
    // Clics en botones y enlaces importantes. Se mira el href al hacer clic porque en Android
    // los "crear cuenta" ya fueron cambiados a Google Play.
    document.addEventListener('click', function (e) {
        var a = e.target.closest('a[href]');
        if (!a) return;
        var href = a.getAttribute('href') || '';
        var p = { ubicacion: zoneOf(a), texto: (a.textContent || '').trim().slice(0, 60), dispositivo: device };
        if (href.indexOf('play.google.com') !== -1) track('clic_google_play', p);
        else if (href === '/register') track('clic_registro', p);
        else if (href === '/login') track('clic_app_web', p);
        else if (href.indexOf('wa.me') !== -1) track('clic_whatsapp', p);
        else if (href === '/proveedores') track('clic_portal_proveedores', p);
        else if (href.indexOf('mailto:') === 0) track('clic_email', p);
    });

    // Secciones que la persona llegó a ver (una vez por visita): sirve como embudo de scroll.
    if ('IntersectionObserver' in window) {
        var seen = {};
        var secObs = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                var id = en.target.id;
                if (!en.isIntersecting || seen[id]) return;
                seen[id] = true;
                track('ver_seccion', { seccion: id });
                if (id === 'precios') track('ver_precios', { moneda: currency });
                secObs.unobserve(en.target);
            });
        }, { rootMargin: '0px 0px -50% 0px' }); // cuenta cuando la sección llega a la mitad de la pantalla (sirve aunque sea muy alta)
        document.querySelectorAll('main section[id]').forEach(function (s) { secObs.observe(s); });
    }

    // Interacciones con la página
    tabs.forEach(function (t) {
        t.addEventListener('click', function () { track('ver_funcion', { funcion: t.id.replace('tab-', '') }); });
    });
    billingButtons.forEach(function (b) {
        b.addEventListener('click', function () { track('cambiar_pago', { pago: b.dataset.billing }); });
    });
    if (currencySwitch) currencySwitch.addEventListener('click', function () { track('cambiar_moneda', { moneda: currency }); });
    document.querySelectorAll('.faq details').forEach(function (d) {
        d.addEventListener('toggle', function () {
            if (d.open) track('abrir_pregunta', { pregunta: d.querySelector('summary').textContent.trim().slice(0, 90) });
        });
    });
    if (play && video) {
        // El loop de cocina nunca dispara "ended" (loop = true), así que solo cuenta la demo completa.
        var demoVideoOn = false;
        play.addEventListener('click', function () { demoVideoOn = true; track('video_demo_inicio'); });
        video.addEventListener('ended', function () { if (demoVideoOn) { demoVideoOn = false; track('video_demo_completo'); } });
    }

    // ---------- Año ----------
    var year = document.getElementById('year');
    if (year) year.textContent = new Date().getFullYear();
})();
