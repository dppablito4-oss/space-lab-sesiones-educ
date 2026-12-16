/* ═══════════════════════════════════════════════════
   LANDING ROUTER — Navegación y Detección de Sesión
   Space Lab — Sesiones Educativas
   ═══════════════════════════════════════════════════ */

window.LandingRouter = (() => {
    let landingView = null;
    let homeView = null;
    let appView = null;
    let routeRequest = 0;
    let eventsBound = false;
    const SESSION_CHECK_TIMEOUT_MS = 3000;
    const SESSION_CHECK_TIMEOUT = Symbol('session-check-timeout');

    function sessionCheckWithDeadline(promise) {
        return Promise.race([
            Promise.resolve(promise),
            new Promise(resolve => window.setTimeout(() => resolve(SESSION_CHECK_TIMEOUT), SESSION_CHECK_TIMEOUT_MS))
        ]);
    }

    async function init() {
        landingView = document.getElementById('landing-view');
        homeView = document.getElementById('home-view');
        appView = document.getElementById('app-view');

        if (!landingView || !homeView || !appView) {
            return;
        }

        if (!eventsBound) {
            bindEvents();
            eventsBound = true;
        }
        await checkRoute();
    }

    const LANDING_SAMPLES = {
        secundaria: {
            meta: 'Ciencia y Tecnología · 2.º de Secundaria',
            title: 'Diseñamos un huerto para nuestra escuela',
            duration: '90 min',
            evidence: 'Boceto del huerto',
            purpose: 'Proponer una solución para cultivar plantas en un espacio de la escuela.',
            inicio: 'Observamos los espacios disponibles.',
            desarrollo: 'Comparamos alternativas y dibujamos el huerto.',
            cierre: 'Explicamos qué necesita el diseño para funcionar.',
            instrument: 'Rúbrica y lista de cotejo',
        },
        primaria: {
            meta: 'Matemática · 4.º de Primaria',
            title: 'Resolvemos problemas repartiendo en partes iguales',
            duration: '90 min',
            evidence: 'Ficha de problemas resueltos',
            purpose: 'Aplicar estrategias de división para repartir materiales de aula de forma equitativa.',
            inicio: 'Planteamos el reto de organizar los kits de lectura.',
            desarrollo: 'Modelamos repartos con material concreto y simbólico.',
            cierre: 'Socializamos estrategias y verificamos resultados.',
            instrument: 'Lista de cotejo',
        },
        inicial: {
            meta: 'Comunicación · 5 años',
            title: 'Escuchamos y representamos un cuento de la comunidad',
            duration: '45 min',
            evidence: 'Dibujo y relato oral',
            purpose: 'Expresar ideas y emociones al escuchar y recrear un relato de su entorno.',
            inicio: 'Exploramos las imágenes de la portada en asamblea.',
            desarrollo: 'Escuchamos el cuento y dibujamos nuestra escena favorita.',
            cierre: 'Compartimos lo dibujado con el grupo.',
            instrument: 'Registro anecdótico',
        },
    };

    function initLandingSamples() {
        const tabs = [...landingView.querySelectorAll('[data-landing-sample]')];
        const sheet = document.getElementById('landing-sample-sheet');
        if (!tabs.length || !sheet) return;
        let swapTimer = null;

        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const key = tab.dataset.landingSample;
                const sample = LANDING_SAMPLES[key];
                if (!sample || tab.classList.contains('is-active')) return;

                tabs.forEach(btn => {
                    const active = btn === tab;
                    btn.classList.toggle('is-active', active);
                    btn.setAttribute('aria-selected', String(active));
                });

                const applyFields = () => {
                    Object.entries(sample).forEach(([field, value]) => {
                        const target = sheet.querySelector(`[data-sample-field="${field}"]`);
                        if (target) target.textContent = value;
                    });
                };

                const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                if (reducedMotion) {
                    applyFields();
                    return;
                }

                window.clearTimeout(swapTimer);
                sheet.classList.add('is-swapping');
                swapTimer = window.setTimeout(() => {
                    applyFields();
                    sheet.classList.remove('is-swapping');
                }, 140);
            });
        });
    }

    function initLandingReveal() {
        const targets = [...landingView.querySelectorAll('[data-reveal]')];
        if (!targets.length) return;
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reducedMotion || typeof IntersectionObserver !== 'function') {
            targets.forEach(el => el.classList.add('is-visible'));
            return;
        }

        landingView.classList.add('landing-reveal-ready');
        const revealVisible = (el) => el.classList.add('is-visible');
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    revealVisible(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        }, { root: landingView, threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

        const viewHeight = landingView.clientHeight || window.innerHeight;
        targets.forEach(el => {
            const rect = el.getBoundingClientRect();
            if (rect.top < viewHeight * 0.95) {
                revealVisible(el);
            } else {
                observer.observe(el);
            }
        });
    }

    function bindEvents() {
        // Enlaces de entrar a la plataforma / editor
        document.querySelectorAll('[data-action="enter-app"]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                showApp(true);
            });
        });

        // Enlace para volver a la presentación
        document.querySelectorAll('[data-action="view-landing"]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                showLanding();
            });
        });

        document.querySelectorAll('[data-action="view-home"]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                window.location.hash = '#/home';
            });
        });

        // Enlaces para abrir login desde la landing
        document.querySelectorAll('[data-action="open-login"]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                if (window.AuthUi && typeof window.AuthUi.openModal === 'function') {
                    window.AuthUi.openModal();
                }
            });
        });

        // Smooth scroll a secciones internas de la landing (#como-funciona, #modelos-ia, etc.)
        landingView.querySelectorAll('a[href^="#"]').forEach(link => {
            link.addEventListener('click', (e) => {
                const href = link.getAttribute('href');
                if (href && href.startsWith('#') && !href.startsWith('#/')) {
                    const targetId = href.substring(1);
                    const targetEl = document.getElementById(targetId);
                    if (targetEl) {
                        e.preventDefault();
                        if (targetEl.id === 'landing-main') targetEl.focus({preventScroll: true});
                        targetEl.classList.add('is-visible');
                        targetEl.querySelectorAll('[data-reveal]').forEach(el => el.classList.add('is-visible'));
                        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                        targetEl.scrollIntoView({behavior: reducedMotion ? 'instant' : 'smooth'});
                    }
                }
            });
        });

        initLandingSamples();
        initLandingReveal();

        window.addEventListener('hashchange', checkRoute);

        window.SupabaseClient?.onAuthStateChange?.((event, session) => {
            const currentHash = window.location.hash;
            if (session?.user) {
                window.AuthUi?.closeModal?.();
                if (currentHash === '#/home' || currentHash === '#/sessions') {
                    showHome(false, { scrollToSessions: currentHash === '#/sessions', user: session.user });
                }
            } else if (event === 'SIGNED_OUT') {
                if (currentHash === '#/home' || currentHash === '#/sessions') {
                    showLanding(false);
                    window.AuthUi?.openModal?.();
                }
            }
        });
    }

    async function checkRoute() {
        const requestId = ++routeRequest;
        const hash = window.location.hash;
        const isAutomation = Boolean(navigator.webdriver);

        // 1. Si es test automatizado o la URL pide explícitamente el editor
        if ((isAutomation && (!document.getElementById('react-preview-root') || new URLSearchParams(location.search).get('ui') === 'legacy')) || hash === '#/app' || hash === '#/editor' || hash === '#/sessions/new' || /^#\/sessions\/[^/]+\/edit$/.test(hash)) {
            showApp(false);
            activateEditorRoute(hash);
            return;
        }

        const landingAnchor = /^#[a-z]/i.test(hash) && document.getElementById(hash.slice(1));
        if (hash === '#/landing' || (landingAnchor && landingView.contains(landingAnchor))) {
            showLanding(false);
            if (landingAnchor) landingAnchor.scrollIntoView();
            return;
        }

        const syncUser = typeof window.SupabaseClient?.getSessionUserSync === 'function'
            ? window.SupabaseClient.getSessionUserSync()
            : null;

        // Nunca dejar las tres vistas ocultas mientras se resuelve la sesión.
        // Las rutas privadas muestran una vista provisional; el resto abre la
        // portada inmediatamente y se corrige al terminar la lectura local.
        if (hash === '#/home' || hash === '#/sessions') {
            showHome(false, { scrollToSessions: hash === '#/sessions', persist: false, user: syncUser });
        } else {
            showLanding(false, { persist: false });
        }

        // 2. Mi espacio y la biblioteca requieren una cuenta autenticada.
        if (window.SupabaseClient && typeof window.SupabaseClient.getCurrentUser === 'function') {
            try {
                const syncUser = typeof window.SupabaseClient.getSessionUserSync === 'function'
                    ? window.SupabaseClient.getSessionUserSync()
                    : null;
                const readUser = syncUser
                    ? () => Promise.resolve(syncUser)
                    : (typeof window.SupabaseClient.getSessionUser === 'function'
                        ? window.SupabaseClient.getSessionUser
                        : window.SupabaseClient.getCurrentUser);
                const user = syncUser || await sessionCheckWithDeadline(readUser());
                if (requestId !== routeRequest) return;
                if (user === SESSION_CHECK_TIMEOUT) {
                    console.warn('[LandingRouter] La verificación local tardó demasiado; se mantiene la vista disponible.');
                    return;
                }
                if (user) {
                    window.AuthUi?.closeModal?.();
                    showHome(false, { scrollToSessions: hash === '#/sessions', user });
                    return;
                }
            } catch (err) {
                console.warn('[LandingRouter] No se pudo verificar la sesión:', err);
            }
        }

        if (hash === '#/home' || hash === '#/sessions') {
            const fallbackUser = window.SupabaseClient?.getSessionUserSync?.();
            if (fallbackUser) {
                window.AuthUi?.closeModal?.();
                showHome(false, { scrollToSessions: hash === '#/sessions', user: fallbackUser });
                return;
            }
            showLanding(false);
            window.AuthUi?.openModal?.();
            return;
        }

        // 3. Si en esta pestaña ya había decidido entrar al editor
        if (sessionStorage.getItem('spacelab_view') === 'app') {
            showApp(false);
            return;
        }

        // 4. Si es visitante nuevo no autenticado, mostrar Landing Page
        showLanding();
    }

    function setBodyView(view) {
        document.body.classList.toggle('landing-active', view === 'landing');
        document.documentElement.classList.toggle('landing-active', view === 'landing');
        document.body.classList.toggle('home-active', view === 'home');
        document.documentElement.classList.toggle('home-active', view === 'home');
        window.dispatchEvent(new CustomEvent('spacelab:view-changed', {detail:{view}}));
    }

    function showLanding(updateHash = true, options = {}) {
        if (!landingView || !homeView || !appView) return;
        landingView.classList.remove('hidden');
        homeView.classList.add('hidden');
        appView.classList.add('hidden');
        setBodyView('landing');
        if (options.persist !== false) sessionStorage.setItem('spacelab_view', 'landing');
        landingView.scrollTop = 0;
        window.scrollTo({ top: 0 });
        if (updateHash && window.location.hash !== '#/landing') window.location.hash = '#/landing';
    }

    function showHome(updateHash = true, options = {}) {
        if (!landingView || !homeView || !appView) return;
        landingView.classList.add('hidden');
        homeView.classList.remove('hidden');
        appView.classList.add('hidden');
        setBodyView('home');
        if (options.persist !== false) sessionStorage.setItem('spacelab_view', 'home');
        if (updateHash && window.location.hash !== '#/home') window.location.hash = '#/home';
        window.SpaceLabHome?.refresh?.(options);
    }

    function showApp(updateHash = true, targetHash = '#/app') {
        if (!landingView || !homeView || !appView) return;
        landingView.classList.add('hidden');
        homeView.classList.add('hidden');
        appView.classList.remove('hidden');
        setBodyView('app');
        sessionStorage.setItem('spacelab_view', 'app');
        if (updateHash && window.location.hash !== targetHash) {
            window.location.hash = targetHash;
        }
    }

    function activateEditorRoute(hash) {
        if (hash === '#/sessions/new') {
            window.setTimeout(() => window.appStartNewSession?.(), 0);
            return;
        }
        const match = hash.match(/^#\/sessions\/([^/]+)\/edit$/);
        if (match) {
            const sessionId = decodeURIComponent(match[1]);
            window.setTimeout(() => window.appOpenSession?.(sessionId), 0);
        }
    }

    function openNewSession() {
        if (window.location.hash === '#/sessions/new') {
            showApp(false);
            activateEditorRoute('#/sessions/new');
        } else {
            window.location.hash = '#/sessions/new';
        }
    }

    function openSession(sessionId) {
        if (!sessionId) return;
        const hash = `#/sessions/${encodeURIComponent(sessionId)}/edit`;
        if (window.location.hash === hash) {
            showApp(false);
            activateEditorRoute(hash);
        } else {
            window.location.hash = hash;
        }
    }

    function onLogout() {
        sessionStorage.removeItem('spacelab_view');
        showLanding(true);
    }

    return {
        init,
        showLanding,
        showHome,
        showApp,
        openNewSession,
        openSession,
        onLogout
    };
})();

// El enrutador de vistas no depende del arranque completo del editor. Así la
// portada permanece utilizable incluso si una librería secundaria falla.
function startLandingRouter() {
    window.LandingRouter.init().catch(error => {
        console.error('[LandingRouter] No se pudo completar el arranque:', error);
        window.LandingRouter.showLanding(false, { persist: false });
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startLandingRouter, { once: true });
} else {
    startLandingRouter();
}
