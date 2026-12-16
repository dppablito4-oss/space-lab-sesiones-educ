/* ═══════════════════════════════════════════════════
   CHATBOT — Asistente Pedagógico de Space Lab
   Space Lab — Sesiones Educativas
   ═══════════════════════════════════════════════════ */

window.Chatbot = (() => {
    function renderUi(element, markup) {
        if (window.SpaceLabReactUI?.region) return window.SpaceLabReactUI.region(element, markup);
        element.innerHTML = markup; // Recovery and isolated domain tests.
        return markup;
    }

    
    let container = null;
    let bubble = null;
    let windowChat = null;
    let messagesContainer = null;
    let inputField = null;
    let btnSend = null;
    let btnClose = null;

    let initialized = false;
    let chatHistory = [];
    let justDragged = false;
    let cosmitoPos = null;
    let triggerCosmitoAction = () => {};
    let clearSequence = () => {};
    let hideSpeech = () => {};
    const POS_KEY = 'spacelab_cosmito_pos';

    function isCosmitoVisible() {
        if (!container || !bubble) return false;
        const style = window.getComputedStyle(container);
        if (style.display === 'none' || style.visibility === 'hidden') return false;
        const rect = bubble.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0;
    }

    function clamp(value, min, max) {
        return Math.min(max, Math.max(min, value));
    }

    function applyCosmitoPosition(left, top) {
        if (!container || !bubble) return;
        const rect = bubble.getBoundingClientRect();
        const width = rect.width || 84;
        const height = rect.height || 96;
        const maxLeft = Math.max(10, window.innerWidth - width - 10);
        const maxTop = Math.max(10, window.innerHeight - height - 10);
        const clampedLeft = clamp(left, 10, maxLeft);
        const clampedTop = clamp(top, 10, maxTop);
        container.style.left = `${clampedLeft}px`;
        container.style.top = `${clampedTop}px`;
        container.style.right = 'auto';
        container.style.bottom = 'auto';
        cosmitoPos = { left: clampedLeft, top: clampedTop };
        if (clampedLeft <= 24) {
            container.dataset.edgePeek = 'left';
        } else if (clampedLeft >= maxLeft - 24) {
            container.dataset.edgePeek = 'right';
        } else {
            delete container.dataset.edgePeek;
        }
        updatePanelPlacement();
    }

    function updatePanelPlacement() {
        if (!container || !bubble) return;
        const rect = bubble.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        container.dataset.panelH = cx < window.innerWidth / 2 ? 'right' : 'left';
        container.dataset.panelV = cy < window.innerHeight * 0.45 ? 'below' : 'above';
    }

    function initCosmitoMotion() {
        if (!container || !bubble) return;

        // Restore persisted position if available
        try {
            const raw = sessionStorage.getItem(POS_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (typeof parsed?.left === 'number' && typeof parsed?.top === 'number') {
                    applyCosmitoPosition(parsed.left, parsed.top);
                }
            }
        } catch (_err) {
            // Ignore storage access errors
        }
        updatePanelPlacement();

        // Keep Cosmito inside viewport on resize
        window.addEventListener('resize', () => {
            if (cosmitoPos) applyCosmitoPosition(cosmitoPos.left, cosmitoPos.top);
            else updatePanelPlacement();
        });

        // Free drag-and-stay positioning anywhere on screen
        let pointerId = null;
        let startX = 0;
        let startY = 0;
        let originLeft = 0;
        let originTop = 0;
        let dragging = false;

        bubble.addEventListener('pointerdown', (e) => {
            if (e.button !== 0 && e.pointerType === 'mouse') return;
            pointerId = e.pointerId;
            startX = e.clientX;
            startY = e.clientY;
            const rect = container.getBoundingClientRect();
            originLeft = rect.left;
            originTop = rect.top;
            dragging = false;
            try {
                bubble.setPointerCapture(pointerId);
            } catch (_err) {
                // Ignore unsupported capture
            }
        });

        bubble.addEventListener('pointermove', (e) => {
            if (pointerId === null || e.pointerId !== pointerId) return;
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;
            if (!dragging && Math.hypot(dx, dy) > 6) {
                dragging = true;
                justDragged = true;
                clearSequence();
                hideSpeech();
                container.classList.add('is-dragging');
            }
            if (!dragging) return;
            applyCosmitoPosition(originLeft + dx, originTop + dy);
        });

        const endDrag = (e) => {
            if (pointerId === null || e.pointerId !== pointerId) return;
            try {
                bubble.releasePointerCapture(pointerId);
            } catch (_err) {
                // Ignore
            }
            pointerId = null;
            if (dragging) {
                dragging = false;
                container.classList.remove('is-dragging');
                if (cosmitoPos) {
                    try {
                        sessionStorage.setItem(POS_KEY, JSON.stringify(cosmitoPos));
                    } catch (_err) {
                        // Ignore storage quota errors
                    }
                }
                updatePanelPlacement();
                triggerCosmitoAction('jumping', 780);
            }
        };

        bubble.addEventListener('pointerup', endDrag);
        bubble.addEventListener('pointercancel', endDrag);

        // Smooth eye gaze + 270° body rotation + full Cosmito personality states
        const hintEl = bubble.querySelector('.chatbot-mascot-hint');
        let hintIndex = 0;

        function getContextKey() {
            if (document.getElementById('admin-root')) return 'admin';
            if (document.body.classList.contains('downloads-page')) return 'downloads';
            if (document.body.classList.contains('connection-page')) return 'connection';
            if (document.body.dataset.reactPreview === 'wizard') return 'wizard';
            if (document.body.dataset.reactPreview === 'planning') return 'planning';
            if (document.body.classList.contains('landing-active')) return 'landing';
            if (document.body.classList.contains('home-active')) return 'home';
            return 'editor';
        }

        function getContextualHints() {
            const hour = new Date().getHours();
            const isNight = hour >= 20 || hour < 5;
            const ctx = getContextKey();
            let base;
            if (ctx === 'admin') {
                base = ['Cosmito', 'Panel de control', '¿Revisamos la operación?'];
            } else if (ctx === 'downloads') {
                base = ['Cosmito', '¿Ayuda para instalar?', 'Motor local PDF y Word'];
            } else if (ctx === 'connection') {
                base = ['Cosmito', '¿Enlazamos el motor?', 'Mantén abierto el host'];
            } else if (ctx === 'planning') {
                base = ['Cosmito', '¿Armamos una unidad?', 'Ideas para tu secuencia'];
            } else if (ctx === 'landing') {
                base = ['Cosmito', '¿Creamos una sesión?', 'Pregúntame lo que quieras'];
            } else if (ctx === 'home') {
                base = ['Cosmito', '¿Retomamos una sesión?', '¿Te ayudo a planificar?'];
            } else if (ctx === 'wizard') {
                base = ['Cosmito', '¿Ideas de actividades?', 'Puedo afinar tus criterios'];
            } else {
                base = ['Cosmito', '¿Ajustamos tu hoja A4?', '¿Creamos una rúbrica?'];
            }
            if (isNight) base.push('Planificando de noche, ¡ánimo!');
            return base;
        }

        function pickCosmitoHint(overrideText = null) {
            if (!hintEl) return;
            if (overrideText) {
                hintEl.textContent = overrideText;
                return;
            }
            if (container.classList.contains('is-sleepy')) {
                hintEl.textContent = 'Zzz...';
                return;
            }
            const pool = getContextualHints();
            hintEl.textContent = pool[hintIndex % pool.length];
            hintIndex += 1;
        }

        let lastContextKey = getContextKey();
        pickCosmitoHint('Cosmito');

        const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reducedMotion) return;

        let isHovering = false;
        let actionTimer = 0;
        let lastAction = '';
        let sleepTimer = 0;
        let lastActivityCheck = 0;
        let hoverStamps = [];
        const ACTION_CLASSES = ['is-jumping', 'is-waving', 'is-winking', 'is-celebrating', 'is-tickled', 'is-stretching', 'is-exercising', 'is-burpees', 'is-pushups', 'is-skipping'];

        triggerCosmitoAction = (action, durationMs) => {
            if (!container || dragging) return;
            container.classList.remove('is-sleepy');
            window.clearTimeout(actionTimer);
            container.classList.remove(...ACTION_CLASSES);
            void container.offsetWidth;
            container.classList.add(`is-${action}`);
            lastAction = action;
            actionTimer = window.setTimeout(() => {
                container.classList.remove(`is-${action}`);
                if (action === 'tickled') pickCosmitoHint();
            }, durationMs);
        };

        const actions = [
            ['jumping', 780],
            ['winking', 1050],
            ['waving', 1300],
            ['stretching', 1900],
            ['exercising', 2100],
            ['burpees', 2850],
        ];

        // ─── Cosmito Orchestrator Speech Bubble ───
        const speechBox = document.getElementById('cosmito-speech');
        const speechText = document.getElementById('cosmito-speech-text');
        const speechActions = document.getElementById('cosmito-speech-actions');
        const speechCta = document.getElementById('cosmito-speech-cta');
        const speechClose = document.getElementById('cosmito-speech-close');
        let speechTimer = 0;
        let speechMutedUntil = 0;
        let speechHovered = false;
        let activeCta = null;
        let orchestratorIndex = 0;

        function isSignedIn() {
            return Boolean(window.AuthUi?.getAccountState?.()?.signedIn || window.SupabaseClient?.getSessionUserSync?.());
        }

        hideSpeech = function () {
            window.clearTimeout(speechTimer);
            speechBox?.classList.add('hidden');
            activeCta = null;
        };

        function speak(message, options = {}) {
            const { ctaLabel = null, onCta = null, duration = 7800, action = null, force = false } = options;
            if (!speechBox || !speechText || !message) return;
            if (!isCosmitoVisible() || dragging) return;
            if (windowChat && !windowChat.classList.contains('hidden') && !force) return;
            if (!force && Date.now() < speechMutedUntil) return;

            window.clearTimeout(speechTimer);
            speechText.textContent = message;
            if (speechActions && speechCta) {
                if (ctaLabel && typeof onCta === 'function') {
                    speechCta.textContent = ctaLabel;
                    activeCta = onCta;
                    speechActions.classList.remove('hidden');
                } else {
                    activeCta = null;
                    speechActions.classList.add('hidden');
                }
            }
            updatePanelPlacement();
            speechBox.classList.remove('hidden');
            if (action) {
                const durMap = { jumping: 780, winking: 1050, waving: 1300, stretching: 1900, exercising: 2100, burpees: 2850, pushups: 2400, skipping: 2200, celebrating: 1200 };
                triggerCosmitoAction(action, durMap[action] || 1100);
            }
            scheduleSpeechHide(duration);
        }

        function scheduleSpeechHide(duration) {
            window.clearTimeout(speechTimer);
            if (speechHovered) return;
            speechTimer = window.setTimeout(() => {
                if (!speechHovered) hideSpeech();
            }, duration);
        }

        speechBox?.addEventListener('pointerenter', () => {
            speechHovered = true;
            window.clearTimeout(speechTimer);
        });
        speechBox?.addEventListener('pointerleave', () => {
            speechHovered = false;
            scheduleSpeechHide(3500);
        });
        speechClose?.addEventListener('click', (e) => {
            e.stopPropagation();
            speechMutedUntil = Date.now() + 90000;
            hideSpeech();
        });
        speechCta?.addEventListener('click', (e) => {
            e.stopPropagation();
            const fn = activeCta;
            hideSpeech();
            if (typeof fn === 'function') fn();
        });

        // Observe #auth-modal so Cosmito guides account creation / login directly
        const authModal = document.getElementById('auth-modal');
        let lastAuthState = '';
        function syncAuthGuide() {
            if (!authModal) return;
            const isOpen = !authModal.classList.contains('hidden');
            container.classList.toggle('is-guiding-auth', isOpen);
            if (!isOpen) {
                if (lastAuthState) {
                    lastAuthState = '';
                    hideSpeech();
                }
                return;
            }
            const usernameGroup = document.getElementById('auth-group-username');
            const registerTab = document.getElementById('auth-tab-register');
            const isRegister = Boolean(
                registerTab?.classList.contains('active') ||
                (usernameGroup && !usernameGroup.classList.contains('hidden'))
            );
            const stateKey = isRegister ? 'register' : 'login';
            if (stateKey === lastAuthState) return;
            lastAuthState = stateKey;
            if (isRegister) {
                speak('¡Aquí puedes crear tu cuenta gratis! Ingresa tu correo y contraseña y tus sesiones se guardarán en la nube.', {
                    duration: 9000,
                    action: 'waving',
                    force: true,
                });
            } else {
                speak('¡Bienvenido de vuelta! Ingresa tus datos aquí para abrir Mi espacio y tus sesiones.', {
                    duration: 7800,
                    action: 'waving',
                    force: true,
                });
            }
        }
        if (authModal && typeof MutationObserver === 'function') {
            const authObserver = new MutationObserver(syncAuthGuide);
            authObserver.observe(authModal, { attributes: true, attributeFilter: ['class'] });
            const usernameGroup = document.getElementById('auth-group-username');
            const registerTab = document.getElementById('auth-tab-register');
            if (usernameGroup) authObserver.observe(usernameGroup, { attributes: true, attributeFilter: ['class'] });
            if (registerTab) authObserver.observe(registerTab, { attributes: true, attributeFilter: ['class'] });
        }

        function getOrchestratorPrompts() {
            const signedIn = isSignedIn();
            const ctx = getContextKey();
            const hour = new Date().getHours();
            const isNight = hour >= 20 || hour < 5;
            const nightPrompt = isNight
                ? [{ text: 'Planificando de noche, ¡ánimo! Recuerda estirar un ratito.', action: 'stretching' }]
                : [];
            if (ctx === 'admin') {
                return [
                    {
                        text: '¡Hola! Estoy aquí en el centro de administración por si necesitas ayuda.',
                        ctaLabel: 'Abrir chat',
                        onCta: () => toggleChat(),
                        action: 'waving',
                    },
                    {
                        text: '¿Quieres volver a tu taller docente? Te llevo en un clic.',
                        ctaLabel: 'Ir a Mi espacio',
                        onCta: () => { window.location.href = 'index.html#/home'; },
                        action: 'jumping',
                    },
                    {
                        text: 'Puedes arrastrarme a cualquier esquina y te espero ahí.',
                        action: 'winking',
                    },
                    ...nightPrompt,
                ];
            }
            if (ctx === 'downloads') {
                return [
                    {
                        text: 'Descarga pablitopyhost.exe y comprueba su hash SHA-256 antes de ejecutarlo.',
                        action: 'waving',
                    },
                    {
                        text: 'Cuando tengas el motor abierto y vinculado, vuelve directo al editor.',
                        ctaLabel: 'Ir a Space Lab',
                        onCta: () => { window.location.href = './#/app'; },
                        action: 'jumping',
                    },
                    {
                        text: '¿Tienes dudas con la instalación? Haz clic en mí y conversamos.',
                        ctaLabel: 'Abrir chat',
                        onCta: () => toggleChat(),
                        action: 'winking',
                    },
                    ...nightPrompt,
                ];
            }
            if (ctx === 'connection') {
                return [
                    {
                        text: 'Mantén abierto pablitopyhost.exe y pulsa «Vincular con Motor Local» para conectar.',
                        ctaLabel: 'Vincular ahora',
                        onCta: () => { document.getElementById('btn-connect')?.click(); },
                        action: 'waving',
                    },
                    {
                        text: '¿Todavía no tienes el motor instalado? Ve a la página de descargas.',
                        ctaLabel: 'Descargar motor',
                        onCta: () => { window.location.href = 'descargas_landing.html'; },
                        action: 'jumping',
                    },
                    {
                        text: 'Puedes arrastrarme a cualquier esquina y te espero ahí.',
                        action: 'winking',
                    },
                    ...nightPrompt,
                ];
            }
            if (ctx === 'planning') {
                return [
                    {
                        text: '¿Armamos una unidad o experiencia de aprendizaje juntos? Cuéntame tu tema.',
                        ctaLabel: 'Abrir chat',
                        onCta: () => toggleChat(),
                        action: 'waving',
                    },
                    {
                        text: 'Puedes arrastrarme a cualquier esquina y te espero ahí.',
                        action: 'winking',
                    },
                    ...nightPrompt,
                ];
            }
            if (ctx === 'landing') {
                if (!signedIn) {
                    return [
                        {
                            text: '¡Hola! Soy Cosmito, tu guía en Space Lab. ¿Creamos tu cuenta gratis para guardar tus sesiones?',
                            ctaLabel: 'Crear cuenta',
                            onCta: () => window.AuthUi?.openRegister?.(),
                            action: 'waving',
                        },
                        {
                            text: '¿Aún sin cuenta? Aquí puedes crear una gratis y empezar con créditos de IA.',
                            ctaLabel: 'Crear cuenta',
                            onCta: () => window.AuthUi?.openRegister?.(),
                            action: 'jumping',
                        },
                        {
                            text: 'Puedes arrastrarme a cualquier esquina y te espero ahí.',
                            action: 'winking',
                        },
                        {
                            text: '¿Prefieres probar el editor primero? Te llevo directo en un clic.',
                            ctaLabel: 'Ir al editor',
                            onCta: () => window.LandingRouter?.showApp?.(true),
                            action: 'winking',
                        },
                        {
                            text: 'Prueba las pestañas Secundaria, Primaria e Inicial arriba para ver sesiones A4 reales.',
                            action: 'stretching',
                        },
                        ...nightPrompt,
                        {
                            text: '¿Tienes dudas sobre el CNEB o Space Lab? Haz clic en mí y conversamos.',
                            ctaLabel: 'Abrir chat',
                            onCta: () => toggleChat(),
                            action: 'waving',
                        },
                    ];
                }
                return [
                    {
                        text: '¡Ya tienes tu cuenta lista! Vamos a Mi espacio o empecemos una nueva sesión.',
                        ctaLabel: 'Ir a Mi espacio',
                        onCta: () => window.LandingRouter?.showHome?.(true),
                        action: 'waving',
                    },
                    {
                        text: '¿Listo para tu próxima clase? Puedo ayudarte a diseñarla en minutos.',
                        ctaLabel: 'Nueva sesión',
                        onCta: () => window.LandingRouter?.openNewSession?.(),
                        action: 'jumping',
                    },
                    {
                        text: 'Puedes arrastrarme a cualquier esquina y te espero ahí.',
                        action: 'winking',
                    },
                    ...nightPrompt,
                ];
            }
            if (ctx === 'home') {
                const countText = document.getElementById('home-session-count')?.textContent?.trim();
                if (countText === '0') {
                    return [
                        {
                            text: '¡Tu taller está listo! ¿Creamos tu primera sesión de aprendizaje juntos?',
                            ctaLabel: 'Crear sesión',
                            onCta: () => window.LandingRouter?.openNewSession?.(),
                            action: 'waving',
                        },
                        {
                            text: '¿Te ayudo a planificar tu próxima clase? Estoy aquí si me necesitas.',
                            action: 'jumping',
                        },
                        ...nightPrompt,
                    ];
                }
                return [
                    {
                        text: '¿Retomamos tu última sesión o armamos una unidad de aprendizaje?',
                        ctaLabel: 'Nueva sesión',
                        onCta: () => window.LandingRouter?.openNewSession?.(),
                        action: 'jumping',
                    },
                    {
                        text: 'Puedes arrastrarme a cualquier esquina y te espero ahí.',
                        action: 'winking',
                    },
                    ...nightPrompt,
                ];
            }
            if (ctx === 'wizard') {
                const list = [
                    {
                        text: 'Dime el tema o grado y te ayudo a pulir criterios y actividades en el chat.',
                        ctaLabel: 'Hablar con Cosmito',
                        onCta: () => toggleChat(),
                        action: 'waving',
                    },
                    {
                        text: '¿Te ayudo a planificar tu próxima clase?',
                        action: 'jumping',
                    },
                    ...nightPrompt,
                ];
                if (!signedIn) {
                    list.unshift({
                        text: 'Consejo de Cosmito: crea tu cuenta gratis para no perder este borrador.',
                        ctaLabel: 'Crear cuenta',
                        onCta: () => window.AuthUi?.openRegister?.(),
                        action: 'jumping',
                    });
                }
                return list;
            }
            return [
                {
                    text: '¿Necesitas una rúbrica, lista de cotejo o mejorar un texto? Pídemelo por aquí.',
                    ctaLabel: 'Abrir chat',
                    onCta: () => toggleChat(),
                    action: 'winking',
                },
                {
                    text: 'Puedes ajustar tu nombre y colegio predeterminados en tu perfil docente.',
                    ctaLabel: 'Mi perfil',
                    onCta: () => window.AuthUi?.openProfileModal?.(),
                },
                {
                    text: '¿Quieres revisar tus créditos de IA y planes disponibles?',
                    ctaLabel: 'Ver planes',
                    onCta: () => window.SpaceLabHome?.openPlansDialog?.(),
                },
                ...nightPrompt,
            ];
        }

        function runOrchestrator() {
            if (!isCosmitoVisible() || dragging || isHovering) return;
            if (container.classList.contains('is-guiding-auth') || container.classList.contains('is-thinking') || container.classList.contains('is-sleepy')) return;
            if (windowChat && !windowChat.classList.contains('hidden')) return;
            const list = getOrchestratorPrompts();
            if (!list.length) return;
            const item = list[orchestratorIndex % list.length];
            orchestratorIndex += 1;
            speak(item.text, {
                ctaLabel: item.ctaLabel,
                onCta: item.onCta,
                action: item.action,
                duration: 8200,
            });
        }

        let sequenceTimers = [];
        let sequenceActive = false;
        let isWorkingOut = false;

        clearSequence = function () {
            sequenceTimers.forEach(id => window.clearTimeout(id));
            sequenceTimers = [];
            sequenceActive = false;
            isWorkingOut = false;
            container.classList.remove('is-burpees', 'is-exercising', 'is-pushups', 'is-skipping', 'is-stretching');
        };

        function queueStep(delayMs, fn) {
            const id = window.setTimeout(fn, delayMs);
            sequenceTimers.push(id);
        }

        const scheduleIdleAction = () => {
            const delay = 10000 + Math.random() * 4000;
            window.setTimeout(() => {
                const isClosed = !windowChat || windowChat.classList.contains('hidden');
                const isBusy = sequenceActive || container.classList.contains('is-sleepy') || container.classList.contains('is-thinking');
                if (isCosmitoVisible() && !dragging && !isHovering && isClosed && !isBusy) {
                    const pool = ['jumping', 'winking', 'waving', 'celebrating'];
                    const candidates = pool.filter(name => name !== lastAction);
                    const name = candidates[Math.floor(Math.random() * candidates.length)];
                    const durMap = { jumping: 780, winking: 1050, waving: 1300, celebrating: 1150 };
                    triggerCosmitoAction(name, durMap[name]);
                }
                scheduleIdleAction();
            }, delay);
        };

        // Proactive speech every 20 seconds without requiring hover/touch
        const scheduleOrchestrator = () => {
            window.setTimeout(() => {
                if (!sequenceActive) runOrchestrator();
                scheduleOrchestrator();
            }, 20000);
        };

        const handleContextChange = () => {
            const nextKey = getContextKey();
            if (nextKey === lastContextKey) return;
            lastContextKey = nextKey;
            hintIndex = 0;
            pickCosmitoHint();
            orchestratorIndex = 0;
            speechMutedUntil = 0;
            window.setTimeout(runOrchestrator, 900);
        };
        window.addEventListener('spacelab:view-changed', handleContextChange);
        window.addEventListener('spacelab:frontend-navigate', handleContextChange);
        window.addEventListener('hashchange', handleContextChange);

        // Celebrations on real app events (save, generate, export Word/PDF)
        window.addEventListener('spacelab:session-saved', () => {
            if (isCosmitoVisible() && !dragging) {
                pickCosmitoHint('¡Genial!');
                speak('¡Sesión guardada! Qué buen trabajo, docente.', { duration: 4500, action: 'celebrating' });
            }
        });
        window.addEventListener('spacelab:session-generated', () => {
            if (isCosmitoVisible() && !dragging) {
                pickCosmitoHint('¡Listo!');
                speak('¡Sesión lista en hoja A4! Revísala y dale tu toque final.', { duration: 5200, action: 'celebrating' });
            }
        });
        document.addEventListener('click', (e) => {
            if (e.target.closest?.('#btn-export-word, #btn-export-pdf')) {
                if (isCosmitoVisible() && !dragging) {
                    pickCosmitoHint('¡Listo para el aula!');
                    speak('¡Exportando tu documento! Ya casi está listo para el aula.', { duration: 4800, action: 'celebrating' });
                }
            }
        });

        // 30-second inactivity cycle: alternates Nap (sleep -> jump wake -> stretch -> wave) & Workout (burpees/squats -> stretch -> wave)
        const IDLE_CYCLE_MS = 30000;
        let idleCycleMode = 'nap';
        let workoutToggle = false;
        let target = { lookX: 0, lookY: 0, headTilt: 0, headX: 0, headY: 0 };
        let current = { lookX: 0, lookY: 0, headTilt: 0, headX: 0, headY: 0 };
        let rafId = 0;

        function wakeUpRoutine() {
            clearSequence();
            sequenceActive = true;
            container.classList.remove('is-sleepy');
            pickCosmitoHint();
            speak('¡Desperté de un salto!', { duration: 2200, action: 'jumping' });
            queueStep(850, () => {
                speak('¡Qué rico estirarse después de la siesta!', { duration: 2400, action: 'stretching' });
            });
            queueStep(2850, () => {
                speak('¡Hola de nuevo! ¿Seguimos trabajando?', { duration: 3500, action: 'waving' });
            });
            queueStep(4300, () => {
                sequenceActive = false;
                resetActivity(true);
            });
        }

        // Continuous 5-exercise workout circuit & indefinite nap until user moves/types
        const WORKOUT_STEPS = [
            { action: 'burpees', dur: 2850, text: '¡1, 2, 3... burpees cósmicos!' },
            { action: 'exercising', dur: 2100, text: '¡Sentadillas rápidas! 1, 2, 3...' },
            { action: 'pushups', dur: 2400, text: '¡Planchitas para agarrar fuerza!' },
            { action: 'skipping', dur: 2200, text: '¡Saltando la soga! 1, 2, 3, 4...' },
            { action: 'stretching', dur: 1900, text: '¡Estirando brazos y espalda!' },
        ];
        let workoutStepIndex = 0;

        function runNextExercise() {
            if (!isWorkingOut || dragging || (windowChat && !windowChat.classList.contains('hidden'))) return;
            const step = WORKOUT_STEPS[workoutStepIndex % WORKOUT_STEPS.length];
            workoutStepIndex += 1;
            speak(step.text, { duration: step.dur + 400, action: step.action });
            queueStep(step.dur + 900, runNextExercise);
        }

        function workoutRoutine() {
            clearSequence();
            sequenceActive = true;
            isWorkingOut = true;
            runNextExercise();
        }

        function napRoutine() {
            clearSequence();
            sequenceActive = true;
            container.classList.add('is-sleepy');
            pickCosmitoHint('Zzz...');
            speak('Zzz... descansando un ratito.', { duration: 3200 });
            target = { lookX: 0, lookY: 0, headTilt: 0, headX: 0, headY: 0 };
            scheduleTick();
        }

        function resetActivity(immediate = false) {
            const now = Date.now();
            if (!immediate && now - lastActivityCheck < 400) return;
            lastActivityCheck = now;
            if (container.classList.contains('is-sleepy')) {
                wakeUpRoutine();
            } else if (isWorkingOut) {
                clearSequence();
                speak('¡Listo! Ya entré en calor, ¿en qué te ayudo?', { duration: 3600, action: 'waving' });
            }
            window.clearTimeout(sleepTimer);
            sleepTimer = window.setTimeout(() => {
                const isClosed = !windowChat || windowChat.classList.contains('hidden');
                if (isCosmitoVisible() && !dragging && !isHovering && isClosed && !container.classList.contains('is-thinking') && !container.classList.contains('is-guiding-auth')) {
                    const mode = idleCycleMode;
                    idleCycleMode = idleCycleMode === 'nap' ? 'workout' : 'nap';
                    if (mode === 'nap') napRoutine();
                    else workoutRoutine();
                } else {
                    resetActivity(true);
                }
            }, IDLE_CYCLE_MS);
        }

        window.addEventListener('pointerdown', () => resetActivity(true), { passive: true });
        window.addEventListener('keydown', () => resetActivity(true), { passive: true });
        resetActivity(true);

        window.setTimeout(() => {
            if (isCosmitoVisible() && !dragging) {
                runOrchestrator();
            }
        }, 2400);
        scheduleIdleAction();
        scheduleOrchestrator();

        bubble.addEventListener('pointerenter', () => {
            isHovering = true;
            resetActivity(true);
            const now = Date.now();
            hoverStamps.push(now);
            hoverStamps = hoverStamps.filter(ts => now - ts < 2200);
            const isClosed = !windowChat || windowChat.classList.contains('hidden');
            if (hoverStamps.length >= 3 && !dragging && isClosed) {
                hoverStamps = [];
                pickCosmitoHint('¡Jeje, cosquillas!');
                triggerCosmitoAction('tickled', 1150);
            } else {
                pickCosmitoHint();
            }
            target.headTilt = 0;
            target.headX = 0;
            target.headY = 0;
            scheduleTick();
        });
        bubble.addEventListener('pointerleave', () => {
            isHovering = false;
        });

        function writeVars() {
            bubble.style.setProperty('--cosmito-look-x', current.lookX.toFixed(3));
            bubble.style.setProperty('--cosmito-look-y', current.lookY.toFixed(3));
            bubble.style.setProperty('--cosmito-head-tilt', current.headTilt.toFixed(2));
            bubble.style.setProperty('--cosmito-head-x', current.headX.toFixed(2));
            bubble.style.setProperty('--cosmito-head-y', current.headY.toFixed(2));
        }

        function tick() {
            const ease = 0.16;
            let active = false;
            for (const key of Object.keys(target)) {
                const diff = target[key] - current[key];
                if (Math.abs(diff) > 0.005) {
                    current[key] += diff * ease;
                    active = true;
                } else {
                    current[key] = target[key];
                }
            }
            writeVars();
            rafId = active ? window.requestAnimationFrame(tick) : 0;
        }

        function scheduleTick() {
            if (!rafId) rafId = window.requestAnimationFrame(tick);
        }

        // Return gaze to straight ahead after 2.5s of stillness
        let gazeResetTimer = 0;
        function scheduleGazeReset() {
            window.clearTimeout(gazeResetTimer);
            gazeResetTimer = window.setTimeout(() => {
                if (isHovering || container.classList.contains('is-sleepy')) return;
                target = { lookX: 0, lookY: 0, headTilt: 0, headX: 0, headY: 0 };
                scheduleTick();
            }, 2500);
        }

        // Watch text being typed in #chatbot-input like the Codex mascot
        if (inputField) {
            const lookAtTyping = () => {
                if (!isCosmitoVisible() || container.classList.contains('is-sleepy')) return;
                resetActivity(false);
                const progress = Math.min(1, (inputField.value || '').length / 36);
                const lx = -0.75 + progress * 1.5;
                target = {
                    lookX: lx,
                    lookY: 0.85,
                    headTilt: lx * 8,
                    headX: lx * 1.8,
                    headY: 2.6,
                };
                scheduleTick();
                scheduleGazeReset();
            };
            inputField.addEventListener('input', lookAtTyping);
            inputField.addEventListener('focus', lookAtTyping);
        }

        window.addEventListener('pointermove', (e) => {
            if (!isCosmitoVisible()) return;
            resetActivity(false);
            if (container.classList.contains('is-sleepy')) return;
            const rect = bubble.getBoundingClientRect();
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;
            const dx = e.clientX - cx;
            const dy = e.clientY - cy;
            const dist = Math.hypot(dx, dy);

            // 2.5D head-only counter-parallax (body stays upright and completely undeformed)
            const strength = Math.min(1, dist / 150);
            const norm = Math.max(dist, 42);
            const nx = (dx / norm) * strength;
            const ny = (dy / norm) * strength;

            target = {
                lookX: isHovering ? nx * 0.35 : nx,
                lookY: isHovering ? ny * 0.35 : ny,
                headTilt: isHovering ? 0 : clamp(nx * 10 + (ny > 0 ? nx * 3 : 0), -11, 11),
                headX: isHovering ? 0 : nx * 2.2,
                headY: isHovering ? 0 : (ny > 0 ? ny * 2.8 : ny * 1.4),
            };
            scheduleTick();
            scheduleGazeReset();
        }, { passive: true });

        document.documentElement.addEventListener('pointerleave', () => {
            target = { lookX: 0, lookY: 0, headTilt: 0, headX: 0, headY: 0 };
            scheduleTick();
        });
    }

    function createRequestId() {
        if (window.crypto && typeof window.crypto.randomUUID === 'function') {
            return window.crypto.randomUUID();
        }
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, char => {
            const value = Math.floor(Math.random() * 16);
            return (char === 'x' ? value : (value & 0x3) | 0x8).toString(16);
        });
    }

    function init() {
        const nextContainer = document.getElementById('chatbot-container');
        if (!nextContainer) return;
        if (initialized && container === nextContainer) return;
        container = nextContainer;
        bubble = document.getElementById('chatbot-bubble');
        windowChat = document.getElementById('chatbot-window');
        messagesContainer = document.getElementById('chatbot-messages');
        inputField = document.getElementById('chatbot-input');
        btnSend = document.getElementById('btn-send-chat');
        btnClose = document.getElementById('btn-close-chatbot');
        initialized = true;

        bindEvents();
        initCosmitoMotion();
        window.addEventListener('spacelab:account-changed', () => {
            chatHistory = [];
            messagesContainer.replaceChildren();
            inputField.value = '';
            windowChat.classList.add('hidden');
            container.classList.remove('is-open');
            bubble?.classList.remove('is-open');
            bubble?.setAttribute('aria-expanded', 'false');
        });
    }

    function bindEvents() {
        // Toggle ventana (ignora el click generado al soltar tras arrastrar)
        bubble.addEventListener('click', (e) => {
            if (justDragged) {
                justDragged = false;
                e.preventDefault();
                return;
            }
            toggleChat();
        });
        btnClose.addEventListener('click', toggleChat);

        // Cerrar con Escape dentro del panel
        windowChat.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !windowChat.classList.contains('hidden')) {
                e.preventDefault();
                toggleChat();
                bubble.focus();
            }
        });

        // Enviar mensaje
        btnSend.addEventListener('click', handleSendMessage);
        inputField.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                handleSendMessage();
            }
        });
    }

    function toggleChat() {
        const willOpen = windowChat.classList.contains('hidden');
        if (willOpen) {
            updatePanelPlacement();
            document.getElementById('cosmito-speech')?.classList.add('hidden');
        }
        windowChat.classList.toggle('hidden', !willOpen);
        container?.classList.toggle('is-open', willOpen);
        bubble?.classList.toggle('is-open', willOpen);
        bubble?.setAttribute('aria-expanded', String(willOpen));
        if (willOpen) {
            inputField.focus();
            // Desplazar al último mensaje
            scrollBottom();
        }
    }

    async function handleSendMessage() {
        const text = inputField.value.trim();
        if (!text) return;

        // Limpiar input
        inputField.value = '';

        // Añadir mensaje de usuario a la UI e historial
        appendMessage('user', text);
        chatHistory.push({ sender: 'user', text: text });
        scrollBottom();

        // Verificar autenticación antes de invocar el servicio de IA
        let user = null;
        try {
            user = window.SupabaseClient ? await window.SupabaseClient.getCurrentUser() : null;
        } catch (authErr) {
            console.warn('[Chatbot] Error al verificar sesión:', authErr);
        }

        if (!user) {
            if (window.AuthUi && typeof window.AuthUi.openModal === 'function') {
                appendMessage('bot', 'Para conversar con el Asistente Pedagógico IA y recibir sugerencias personalizadas, por favor inicia sesión o crea tu cuenta gratuita.');
                scrollBottom();
                window.AuthUi.openModal();
            } else {
                appendMessage('bot', 'Para conversar con Cosmito IA, inicia sesión primero desde Space Lab (index.html#/home).');
                scrollBottom();
            }
            return;
        }

        // Añadir burbuja de cargando (typing indicator)
        const typingId = appendTypingIndicator();
        container?.classList.add('is-thinking');
        scrollBottom();

        try {
            let responseText = '';

            let design = null;
            if (window.AppDesign && typeof window.AppDesign.getCurrent === 'function') {
                const curDesign = window.AppDesign.getCurrent();
                if (curDesign) {
                    design = {
                        preset: curDesign.preset,
                        primaryColor: curDesign.primaryColor,
                        accentColor: curDesign.accentColor,
                        headerBackground: curDesign.headerBackground,
                        fontFamily: curDesign.fontFamily,
                        fontSizePt: curDesign.fontSizePt,
                        cellPadding: curDesign.cellPadding,
                        lineHeight: curDesign.lineHeight
                    };
                }
            }

            // Call the authenticated Supabase Edge Function. API keys stay server-side.
            if (window.SupabaseClient && SupabaseClient.client) {
                let data = null;
                const requestId = createRequestId();
                const historySlice = chatHistory.slice(-6);

                console.log('[Chatbot] Enviando mensaje mediante ai-gateway...');
                data = await SupabaseClient.invokeFunction('ai-gateway', {
                    action: 'chatbot',
                    requestId,
                    quality: 'automatic',
                    input: {
                        history: historySlice,
                        design
                    }
                });

                if (typeof data === 'string') {
                    responseText = data;
                } else if (data && typeof data === 'object') {
                    responseText = data.choices?.[0]?.message?.content || data.response || JSON.stringify(data);
                } else {
                    responseText = 'No pude procesar la respuesta del servidor.';
                }
            } else {
                throw new Error('No se pudo conectar con Supabase.');
            }

            // Procesar y aplicar diseño agéntico si la respuesta contiene el JSON
            responseText = processAgenticDesign(responseText);

            appendMessage('bot', responseText);
            chatHistory.push({ sender: 'bot', text: responseText });
            scrollBottom();
            triggerCosmitoAction('celebrating', 1100);

        } catch (e) {
            console.error('[Chatbot] Error:', e);
            appendMessage('bot', 'Lo siento, ocurrió un error al procesar tu consulta con IA: ' + e.message);
            scrollBottom();
        } finally {
            container?.classList.remove('is-thinking');
            removeTypingIndicator(typingId);
        }
    }

    function processAgenticDesign(text) {
        if (!window.AppDesign) return text;
        
        // Regex para buscar bloque de código JSON
        const jsonBlockRegex = /```json\s*([\s\S]*?)\s*```/i;
        const match = text.match(jsonBlockRegex);
        
        if (match) {
            try {
                const jsonStr = match[1].trim();
                const parsed = JSON.parse(jsonStr);
                
                if (parsed && parsed.action === 'apply_design' && parsed.design) {
                    console.log('[Chatbot] Aplicando diseño agéntico recibido:', parsed.design);
                    window.AppDesign.apply(parsed.design);
                    window.AppDesign.save();
                    
                    if (window.Toast) {
                        Toast.success('Diseño actualizado por el Asistente Copiloto');
                    }
                    
                    // Quitar el bloque JSON de la respuesta final
                    text = text.replace(jsonBlockRegex, '').trim();
                }
            } catch (err) {
                console.warn('[Chatbot] Error al parsear JSON de diseño agéntico:', err);
            }
        } else {
            // Fallback: buscar llaves directamente si no tiene ```json ... ```
            const curlyMatch = text.match(/\{\s*"action"\s*:\s*"apply_design"[\s\S]*?\}/i);
            if (curlyMatch) {
                try {
                    const parsed = JSON.parse(curlyMatch[0]);
                    if (parsed && parsed.action === 'apply_design' && parsed.design) {
                        console.log('[Chatbot] Aplicando diseño agéntico (fallback):', parsed.design);
                        window.AppDesign.apply(parsed.design);
                        window.AppDesign.save();
                        
                        if (window.Toast) {
                            Toast.success('Diseño actualizado por el Asistente Copiloto');
                        }
                        
                        text = text.replace(curlyMatch[0], '').trim();
                    }
                } catch (err) {
                    console.warn('[Chatbot] Fallback parsing falló:', err);
                }
            }
        }
        return text;
    }

    function renderSafeHTML(str) {
        if (!str) return '';
        const div = document.createElement('div');
        div.textContent = str;
        let escaped = div.innerHTML;

        return escaped
            .replace(/&lt;strong&gt;/gi, '<strong>').replace(/&lt;\/strong&gt;/gi, '</strong>')
            .replace(/&lt;b&gt;/gi, '<b>').replace(/&lt;\/b&gt;/gi, '</b>')
            .replace(/&lt;em&gt;/gi, '<em>').replace(/&lt;\/em&gt;/gi, '</em>')
            .replace(/&lt;i&gt;/gi, '<i>').replace(/&lt;\/i&gt;/gi, '</i>')
            .replace(/&lt;ul&gt;/gi, '<ul>').replace(/&lt;\/ul&gt;/gi, '</ul>')
            .replace(/&lt;ol&gt;/gi, '<ol>').replace(/&lt;\/ol&gt;/gi, '</ol>')
            .replace(/&lt;li&gt;/gi, '<li>').replace(/&lt;\/li&gt;/gi, '</li>')
            .replace(/&lt;p&gt;/gi, '<p>').replace(/&lt;\/p&gt;/gi, '</p>')
            .replace(/&lt;br\s*\/?&gt;/gi, '<br>')
            .replace(/\n/g, '<br>');
    }

    function appendMessage(sender, text) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `chat-message ${sender}`;
        
        const cleanText = renderSafeHTML(text);

        renderUi(msgDiv, `
            <div class="message-bubble">
                ${cleanText}
            </div>
        `);
        messagesContainer.appendChild(msgDiv);
    }

    function appendTypingIndicator() {
        const typingId = 'typing_' + Date.now();
        const msgDiv = document.createElement('div');
        msgDiv.className = 'chat-message bot';
        msgDiv.id = typingId;

        renderUi(msgDiv, `
            <div class="message-bubble" style="display: flex; align-items: center; gap: 4px; padding: 0.6rem 1rem;">
                <span class="dot-bounce"></span>
                <span class="dot-bounce" style="animation-delay: 0.2s;"></span>
                <span class="dot-bounce" style="animation-delay: 0.4s;"></span>
            </div>
        `);
        messagesContainer.appendChild(msgDiv);
        return typingId;
    }

    function removeTypingIndicator(id) {
        const el = document.getElementById(id);
        if (el) el.remove();
    }

    function scrollBottom() {
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    return {
        init,
        toggleChat
    };
})();

// Agregar la animación CSS para los puntitos del bot escribiendo
;(function() {
    const style = document.createElement('style');
    style.innerHTML = `
        .dot-bounce {
            width: 6px;
            height: 6px;
            background-color: var(--color-muted-foreground, var(--text-secondary, #4B524A));
            border-radius: 50%;
            display: inline-block;
            animation: bounce-dot 1.4s infinite ease-in-out both;
        }
        @keyframes bounce-dot {
            0%, 80%, 100% { transform: scale(0); }
            40% { transform: scale(1.0); }
        }
    `;
    document.head.appendChild(style);
})();

if (window.__spacelabCosmitoMounted && document.getElementById('chatbot-container')) {
    window.Chatbot.init();
}
