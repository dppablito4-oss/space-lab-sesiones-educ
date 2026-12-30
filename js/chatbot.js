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
    let motionController = null;
    let authObserver = null;
    let angerInterval = 0;
    let shipTimer = 0;
    let motionRafId = 0;
    let isSending = false;
    let triggerCosmitoAction = () => {};
    let clearSequence = () => {};
    let hideSpeech = () => {};
    let speakCosmito = () => {};
    let doPetCosmito = () => {};
    let doBonkCosmito = () => {};
    let doTriggerUltimate = () => {};
    const POS_KEY = 'spacelab_cosmito_pos';

    function cleanupMotion() {
        motionController?.abort();
        motionController = null;
        authObserver?.disconnect();
        authObserver = null;
        if (angerInterval) { window.clearInterval(angerInterval); angerInterval = 0; }
        if (shipTimer) { window.clearTimeout(shipTimer); shipTimer = 0; }
        if (motionRafId) { window.cancelAnimationFrame(motionRafId); motionRafId = 0; }
    }

    function getMascotName() {
        return window.CosmitoConfig?.get?.()?.name || 'Cosmito';
    }

    function getBubbleCenter() {
        if (!bubble) return { x: window.innerWidth - 60, y: window.innerHeight - 60 };
        const rect = bubble.getBoundingClientRect();
        return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    }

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
        const SPEECH_ROOM = 148; // keep space below the mascot for dialogs
        const HEAD_TAG_ROOM = 42; // keep space above the mascot for floating name tag
        const maxTop = Math.max(HEAD_TAG_ROOM, window.innerHeight - height - SPEECH_ROOM);
        const clampedLeft = clamp(left, 10, maxLeft);
        const clampedTop = clamp(top, HEAD_TAG_ROOM, maxTop);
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
        container.dataset.speechV = 'below'; // dialogs always sit under the mascot, never over it
    }

    function initCosmitoMotion() {
        if (!container || !bubble) return;
        cleanupMotion();
        motionController = new AbortController();
        const { signal } = motionController;
        let cachedCenter = null;
        let cachedCenterAt = 0;
        const invalidateCenter = () => { cachedCenter = null; };
        const getCachedBubbleCenter = () => {
            const now = performance.now();
            if (!cachedCenter || now - cachedCenterAt > 200) {
                cachedCenter = getBubbleCenter();
                cachedCenterAt = now;
            }
            return cachedCenter;
        };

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
            invalidateCenter();
            if (cosmitoPos) applyCosmitoPosition(cosmitoPos.left, cosmitoPos.top);
            else updatePanelPlacement();
        }, { signal, passive: true });
        window.addEventListener('scroll', invalidateCenter, { signal, passive: true });

        // Free drag-and-stay positioning anywhere on screen + shake-to-anger physics
        let pointerId = null;
        let startX = 0;
        let startY = 0;
        let originLeft = 0;
        let originTop = 0;
        let dragging = false;
        let lastDragX = 0;
        let lastDragY = 0;
        let lastDragTime = 0;
        let lastVxSign = 0;
        let shakeCooldownUntil = 0;
        let lastThrusterAt = 0;

        // Mood & Fury Engine
        let anger = 0;
        let lastUltimateAt = 0;
        let lastMoodSpeechAt = 0;

        function syncMoodVisuals() {
            container.classList.toggle('is-annoyed', anger >= 30 && anger < 65);
            container.classList.toggle('is-angry', anger >= 65);
            window.CosmitoStudio?.updateAngerMeter?.(anger);
        }

        function unleashUltimate(manual = false) {
            const now = Date.now();
            if (!manual && now - lastUltimateAt < 9500) return;
            lastUltimateAt = now;
            const cfg = window.CosmitoConfig?.get?.() || {};
            const ult = window.CosmitoConfig?.getResolvedUltimate?.(cfg) || 'thor';
            const center = getBubbleCenter();
            window.CosmitoFX?.triggerUltimate?.(ult, center.x, center.y);
            const furyLine = window.CosmitoConfig?.pickPhrase?.('fury', cfg) || '¡BASTA YA! ¡Modo tormenta activado!';
            speakCosmito(furyLine, { duration: 4800, force: true });
            triggerCosmitoAction('angry', 1900);
            if (!manual) {
                anger = 38;
                syncMoodVisuals();
            }
        }

        function addAnger(delta, reason = 'shake') {
            anger = clamp(anger + delta, 0, 100);
            syncMoodVisuals();
            const now = Date.now();
            const cfg = window.CosmitoConfig?.get?.() || {};
            if (anger >= 100) {
                unleashUltimate(false);
                return;
            }
            if (anger >= 65) {
                const center = getBubbleCenter();
                window.CosmitoFX?.spawnSparks?.(center.x, center.y, 7, cfg.headgear === 'thor_helmet' ? '#7DD3FC' : '#F97316');
                if (now - lastMoodSpeechAt > 2600) {
                    lastMoodSpeechAt = now;
                    window.CosmitoFX?.playSound?.('angry');
                    speakCosmito(window.CosmitoConfig?.pickPhrase?.('angry', cfg) || '¡Ya basta de sacudirme!', { duration: 3200, force: true });
                }
            } else if (anger >= 30 && reason === 'shake' && now - lastMoodSpeechAt > 3000) {
                lastMoodSpeechAt = now;
                speakCosmito(window.CosmitoConfig?.pickPhrase?.('annoyed', cfg) || '¡Oye, me mareo!', { duration: 2800, force: true });
            }
        }

        function calmDown(delta) {
            anger = clamp(anger - delta, 0, 100);
            syncMoodVisuals();
        }

        angerInterval = window.setInterval(() => {
            if (document.hidden) return;
            if (anger > 0 && !dragging) {
                anger = Math.max(0, anger - 5);
                syncMoodVisuals();
            }
        }, 1200);

        doPetCosmito = () => {
            calmDown(38);
            const center = getBubbleCenter();
            window.CosmitoFX?.spawnHearts?.(center.x, center.y - 8, 8);
            window.CosmitoFX?.playSound?.('pet');
            const cfg = window.CosmitoConfig?.get?.() || {};
            pickCosmitoHint('¡Mmm, qué rico!');
            triggerCosmitoAction('petted', 1400);
            speakCosmito(window.CosmitoConfig?.pickPhrase?.('petted', cfg) || '¡Mmm, qué rico cariñito!', { duration: 3600, force: true });
        };

        doBonkCosmito = () => {
            const center = getBubbleCenter();
            const words = ['¡BONK!', '¡PAF!', '¡AUCH!', '¡TOING!'];
            const word = words[Math.floor(Math.random() * words.length)];
            window.CosmitoFX?.spawnBonk?.(center.x, center.y, word);
            triggerCosmitoAction('bonked', 680);
            const cfg = window.CosmitoConfig?.get?.() || {};
            if (anger + 28 < 100) {
                speakCosmito(window.CosmitoConfig?.pickPhrase?.('bonked', cfg) || '¡AUCH! ¡Oye, eso dolió!', { duration: 2800, force: true });
            }
            addAnger(28, 'bonk');
        };

        // Autonomous spaceship decision: mascot decides on its own when to board or disembark
        let shipBoarded = false;
        let lastKnownVehicle = 'none';

        function setAutonomousShip(boarded, announce = true) {
            const cfg = window.CosmitoConfig?.get?.() || {};
            if (!cfg.vehicle || cfg.vehicle === 'none') {
                shipBoarded = false;
                window.CosmitoStudio?.setShipBoarded?.(false);
                return;
            }
            if (shipBoarded === boarded) return;
            shipBoarded = boarded;
            window.CosmitoStudio?.setShipBoarded?.(boarded);
            if (!announce || !isCosmitoVisible() || dragging) return;
            window.CosmitoFX?.playSound?.('ship');
            const center = getBubbleCenter();
            window.CosmitoFX?.spawnSparks?.(center.x, center.y + 16, 10, '#76F3FF');
            const line = window.CosmitoConfig?.pickPhrase?.(boarded ? 'shipBoard' : 'shipLand', cfg);
            if (line) speakCosmito(line, { duration: 3400, action: 'jumping' });
        }

        function scheduleAutonomousShip() {
            const delay = 28000 + Math.random() * 22000;
            shipTimer = window.setTimeout(() => {
                if (signal.aborted) return;
                const cfg = window.CosmitoConfig?.get?.() || {};
                const isClosed = !windowChat || windowChat.classList.contains('hidden');
                if (!document.hidden && cfg.vehicle && cfg.vehicle !== 'none' && isCosmitoVisible() && !dragging && isClosed && !container.classList.contains('is-sleepy') && !container.classList.contains('is-angry')) {
                    if (Math.random() < 0.65) {
                        setAutonomousShip(!shipBoarded, true);
                    }
                }
                scheduleAutonomousShip();
            }, delay);
        }
        scheduleAutonomousShip();

        window.addEventListener('spacelab:cosmito-config-changed', (e) => {
            const nextVeh = e.detail?.vehicle || 'none';
            if (nextVeh !== lastKnownVehicle) {
                lastKnownVehicle = nextVeh;
                if (nextVeh === 'none') {
                    setAutonomousShip(false, false);
                } else {
                    setAutonomousShip(true, false);
                }
            }
        }, { signal });

        doTriggerUltimate = () => {
            unleashUltimate(true);
        };

        // Right-click (anticlic) = exclusively comic bonks/hits
        bubble.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            e.stopPropagation();
            doBonkCosmito();
        }, { signal });

        bubble.addEventListener('pointerdown', (e) => {
            if (e.button !== 0 && e.pointerType === 'mouse') return;
            pointerId = e.pointerId;
            startX = e.clientX;
            startY = e.clientY;
            lastDragX = e.clientX;
            lastDragY = e.clientY;
            lastDragTime = performance.now();
            lastVxSign = 0;
            const rect = container.getBoundingClientRect();
            originLeft = rect.left;
            originTop = rect.top;
            dragging = false;
            try {
                bubble.setPointerCapture(pointerId);
            } catch (_err) {
                // Ignore unsupported capture
            }
        }, { signal });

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

            // Dynamic tilt, thruster trail & shake-to-anger detection
            const now = performance.now();
            const dt = Math.max(8, now - lastDragTime);
            const stepX = e.clientX - lastDragX;
            const stepY = e.clientY - lastDragY;
            const speed = Math.hypot(stepX, stepY) / dt;
            const tilt = clamp(stepX * 0.65, -22, 22);
            bubble.style.setProperty('--cosmito-move-tilt', `${tilt.toFixed(1)}deg`);

            const cfg = window.CosmitoConfig?.get?.() || {};
            if (((cfg.vehicle !== 'none' && shipBoarded) || cfg.backgear === 'jetpack') && now - lastThrusterAt > 55) {
                lastThrusterAt = now;
                const center = getBubbleCenter();
                window.CosmitoFX?.spawnThruster?.(center.x, center.y, stepX * 14, stepY * 14);
            }

            const vxSign = Math.abs(stepX) > 4 ? Math.sign(stepX) : 0;
            const reversed = vxSign !== 0 && lastVxSign !== 0 && vxSign !== lastVxSign;
            if ((speed > 1.35 || (reversed && speed > 0.65)) && now > shakeCooldownUntil) {
                shakeCooldownUntil = now + 260;
                addAnger(reversed ? 18 : 11, 'shake');
            }
            if (vxSign !== 0) lastVxSign = vxSign;
            lastDragX = e.clientX;
            lastDragY = e.clientY;
            lastDragTime = now;
        }, { signal });

        const endDrag = (e) => {
            if (pointerId === null || e.pointerId !== pointerId) return;
            try {
                bubble.releasePointerCapture(pointerId);
            } catch (_err) {
                // Ignore
            }
            pointerId = null;
            bubble.style.setProperty('--cosmito-move-tilt', '0deg');
            if (dragging) {
                dragging = false;
                invalidateCenter();
                container.classList.remove('is-dragging');
                if (cosmitoPos) {
                    try {
                        sessionStorage.setItem(POS_KEY, JSON.stringify(cosmitoPos));
                    } catch (_err) {
                        // Ignore storage quota errors
                    }
                }
                updatePanelPlacement();
                if (anger >= 65) {
                    triggerCosmitoAction('angry', 900);
                } else {
                    triggerCosmitoAction('jumping', 780);
                }
            }
        };

        bubble.addEventListener('pointerup', endDrag, { signal });
        bubble.addEventListener('pointercancel', endDrag, { signal });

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
            const mName = getMascotName();
            let base;
            if (ctx === 'admin') {
                base = [mName, 'Panel de control', '¿Revisamos la operación?'];
            } else if (ctx === 'downloads') {
                base = [mName, '¿Ayuda para instalar?', 'Motor local PDF y Word'];
            } else if (ctx === 'connection') {
                base = [mName, '¿Enlazamos el motor?', 'Mantén abierto el host'];
            } else if (ctx === 'planning') {
                base = [mName, '¿Armamos una unidad?', 'Ideas para tu secuencia'];
            } else if (ctx === 'landing') {
                base = [mName, '¿Creamos una sesión?', 'Pregúntame lo que quieras'];
            } else if (ctx === 'home') {
                base = [mName, '¿Retomamos una sesión?', '¿Te ayudo a planificar?'];
            } else if (ctx === 'wizard') {
                base = [mName, '¿Ideas de actividades?', 'Puedo afinar tus criterios'];
            } else {
                base = [mName, '¿Ajustamos tu hoja A4?', '¿Creamos una rúbrica?'];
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
        pickCosmitoHint(getMascotName());

        const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        let isHovering = false;
        let actionTimer = 0;
        let lastAction = '';
        let sleepTimer = 0;
        let lastActivityCheck = 0;
        let hoverStamps = [];
        const ACTION_CLASSES = ['is-jumping', 'is-waving', 'is-winking', 'is-celebrating', 'is-tickled', 'is-stretching', 'is-exercising', 'is-burpees', 'is-pushups', 'is-skipping', 'is-bonked', 'is-petted', 'is-thor-juggle', 'is-thor-bifrost', 'is-profe-chalk', 'is-astro-float', 'is-mage-cast'];

        triggerCosmitoAction = (action, durationMs) => {
            if (reducedMotion || !container || dragging) return;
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
                const durMap = { jumping: 780, winking: 1050, waving: 1300, stretching: 1900, exercising: 2100, burpees: 2850, pushups: 2400, skipping: 2200, celebrating: 1200, 'thor-juggle': 2500, 'thor-bifrost': 2800, 'profe-chalk': 2600, 'astro-float': 2600, 'mage-cast': 2500 };
                triggerCosmitoAction(action, durMap[action] || 1100);
            }
            scheduleSpeechHide(duration);
        }
        speakCosmito = speak;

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
        }, { signal });
        speechBox?.addEventListener('pointerleave', () => {
            speechHovered = false;
            scheduleSpeechHide(3500);
        }, { signal });
        speechClose?.addEventListener('click', (e) => {
            e.stopPropagation();
            speechMutedUntil = Date.now() + 90000;
            hideSpeech();
        }, { signal });
        speechCta?.addEventListener('click', (e) => {
            e.stopPropagation();
            const fn = activeCta;
            hideSpeech();
            if (typeof fn === 'function') fn();
        }, { signal });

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
            authObserver = new MutationObserver(syncAuthGuide);
            authObserver.observe(authModal, { attributes: true, attributeFilter: ['class'] });
            const usernameGroup = document.getElementById('auth-group-username');
            const registerTab = document.getElementById('auth-tab-register');
            if (usernameGroup) authObserver.observe(usernameGroup, { attributes: true, attributeFilter: ['class'] });
            if (registerTab) authObserver.observe(registerTab, { attributes: true, attributeFilter: ['class'] });
        }

        if (reducedMotion) return;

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
                    { text: '¡Hola! Estoy aquí en el centro de administración por si necesitas ayuda.', ctaLabel: 'Abrir chat', onCta: () => toggleChat(), action: 'waving' },
                    { text: '¿Quieres volver a tu taller docente? Te llevo en un clic.', ctaLabel: 'Ir a Mi espacio', onCta: () => { window.location.href = 'index.html#/home'; }, action: 'jumping' },
                    { text: window.CosmitoConfig?.pickPhrase?.('idle') || 'Puedes personalizarme desde Mi perfil → Configurar mascota.', action: 'winking' },
                    ...nightPrompt,
                ];
            }
            if (ctx === 'downloads') {
                return [
                    { text: 'Descarga pablitopyhost.exe y comprueba su hash SHA-256 antes de ejecutarlo.', action: 'waving' },
                    { text: 'Cuando tengas el motor abierto y vinculado, vuelve directo al editor.', ctaLabel: 'Ir a Space Lab', onCta: () => { window.location.href = './#/app'; }, action: 'jumping' },
                    { text: '¿Tienes dudas con la instalación? Haz clic en mí y conversamos.', ctaLabel: 'Abrir chat', onCta: () => toggleChat(), action: 'winking' },
                    ...nightPrompt,
                ];
            }
            if (ctx === 'connection') {
                return [
                    { text: 'Mantén abierto pablitopyhost.exe y pulsa «Vincular con Motor Local» para conectar.', ctaLabel: 'Vincular ahora', onCta: () => { document.getElementById('btn-connect')?.click(); }, action: 'waving' },
                    { text: '¿Todavía no tienes el motor instalado? Ve a la página de descargas.', ctaLabel: 'Descargar motor', onCta: () => { window.location.href = 'descargas_landing.html'; }, action: 'jumping' },
                    { text: window.CosmitoConfig?.pickPhrase?.('idle') || 'Frota mi cabeza para darme cariñito.', action: 'winking' },
                    ...nightPrompt,
                ];
            }
            if (ctx === 'planning') {
                return [
                    { text: '¿Armamos una unidad o experiencia de aprendizaje juntos? Cuéntame tu tema.', ctaLabel: 'Abrir chat', onCta: () => toggleChat(), action: 'waving' },
                    { text: window.CosmitoConfig?.pickPhrase?.('idle') || 'Personalízame en Mi perfil → Configurar mascota.', action: 'winking' },
                    ...nightPrompt,
                ];
            }
            if (ctx === 'landing') {
                if (!signedIn) {
                    return [
                        { text: `¡Hola! Soy ${getMascotName()}, tu guía en Space Lab. ¿Creamos tu cuenta gratis para guardar tus sesiones?`, ctaLabel: 'Crear cuenta', onCta: () => window.AuthUi?.openRegister?.(), action: 'waving' },
                        { text: '¿Aún sin cuenta? Aquí puedes crear una gratis y empezar con créditos de IA.', ctaLabel: 'Crear cuenta', onCta: () => window.AuthUi?.openRegister?.(), action: 'jumping' },
                        { text: window.CosmitoConfig?.pickPhrase?.('idle') || 'Configura mi traje o nave desde Mi perfil.', action: 'winking' },
                        { text: '¿Prefieres probar el editor primero? Te llevo directo en un clic.', ctaLabel: 'Ir al editor', onCta: () => window.LandingRouter?.showApp?.(true), action: 'winking' },
                        { text: 'Prueba las pestañas Secundaria, Primaria e Inicial arriba para ver sesiones A4 reales.', action: 'stretching' },
                        ...nightPrompt,
                        { text: '¿Tienes dudas sobre el CNEB o Space Lab? Haz clic en mí y conversamos.', ctaLabel: 'Abrir chat', onCta: () => toggleChat(), action: 'waving' },
                    ];
                }
                return [
                    { text: '¡Ya tienes tu cuenta lista! Vamos a Mi espacio o empecemos una nueva sesión.', ctaLabel: 'Ir a Mi espacio', onCta: () => window.LandingRouter?.showHome?.(true), action: 'waving' },
                    { text: '¿Listo para tu próxima clase? Puedo ayudarte a diseñarla en minutos.', ctaLabel: 'Nueva sesión', onCta: () => window.LandingRouter?.openNewSession?.(), action: 'jumping' },
                    { text: window.CosmitoConfig?.pickPhrase?.('idle') || 'Puedes personalizarme desde Mi perfil → Configurar mascota.', action: 'winking' },
                    ...nightPrompt,
                ];
            }
            if (ctx === 'home') {
                const countText = document.getElementById('home-session-count')?.textContent?.trim();
                if (countText === '0') {
                    return [
                        { text: '¡Tu taller está listo! ¿Creamos tu primera sesión de aprendizaje juntos?', ctaLabel: 'Crear sesión', onCta: () => window.LandingRouter?.openNewSession?.(), action: 'waving' },
                        { text: '¿Te ayudo a planificar tu próxima clase? Estoy aquí si me necesitas.', action: 'jumping' },
                        ...nightPrompt,
                    ];
                }
                return [
                    { text: '¿Retomamos tu última sesión o armamos una unidad de aprendizaje?', ctaLabel: 'Nueva sesión', onCta: () => window.LandingRouter?.openNewSession?.(), action: 'jumping' },
                    { text: window.CosmitoConfig?.pickPhrase?.('idle') || 'Personalízame en Mi perfil → Configurar mascota.', action: 'winking' },
                    ...nightPrompt,
                ];
            }
            if (ctx === 'wizard') {
                const list = [
                    { text: 'Dime el tema o grado y te ayudo a pulir criterios y actividades en el chat.', ctaLabel: `Hablar con ${getMascotName()}`, onCta: () => toggleChat(), action: 'waving' },
                    { text: '¿Te ayudo a planificar tu próxima clase?', action: 'jumping' },
                    ...nightPrompt,
                ];
                if (!signedIn) {
                    list.unshift({
                        text: `Consejo de ${getMascotName()}: crea tu cuenta gratis para no perder este borrador.`,
                        ctaLabel: 'Crear cuenta',
                        onCta: () => window.AuthUi?.openRegister?.(),
                        action: 'jumping',
                    });
                }
                return list;
            }
            return [
                { text: '¿Necesitas una rúbrica, lista de cotejo o mejorar un texto? Pídemelo por aquí.', ctaLabel: 'Abrir chat', onCta: () => toggleChat(), action: 'winking' },
                { text: 'Puedes ajustar tu nombre y colegio predeterminados en tu perfil docente.', ctaLabel: 'Mi perfil', onCta: () => window.AuthUi?.openProfileModal?.() },
                { text: '¿Quieres revisar tus créditos de IA y planes disponibles?', ctaLabel: 'Ver planes', onCta: () => window.SpaceLabHome?.openPlansDialog?.() },
                ...nightPrompt,
            ];
        }

        function runOrchestrator() {
            if (!isCosmitoVisible() || dragging || isHovering) return;
            if (container.classList.contains('is-guiding-auth') || container.classList.contains('is-thinking') || container.classList.contains('is-sleepy') || container.classList.contains('is-angry')) return;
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
            container.classList.remove('is-burpees', 'is-exercising', 'is-pushups', 'is-skipping', 'is-stretching', 'is-thor-juggle', 'is-thor-bifrost', 'is-profe-chalk', 'is-astro-float', 'is-mage-cast');
        };

        function queueStep(delayMs, fn) {
            const id = window.setTimeout(fn, delayMs);
            sequenceTimers.push(id);
        }

        const scheduleIdleAction = () => {
            const delay = 10000 + Math.random() * 4000;
            window.setTimeout(() => {
                const isClosed = !windowChat || windowChat.classList.contains('hidden');
                const isBusy = sequenceActive || container.classList.contains('is-sleepy') || container.classList.contains('is-thinking') || container.classList.contains('is-angry');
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
        window.addEventListener('spacelab:view-changed', handleContextChange, { signal });
        window.addEventListener('spacelab:frontend-navigate', handleContextChange, { signal });
        window.addEventListener('hashchange', handleContextChange, { signal });

        // Celebrations on real app events (save, generate, export Word/PDF)
        window.addEventListener('spacelab:session-saved', () => {
            if (isCosmitoVisible() && !dragging) {
                calmDown(40);
                const c = getBubbleCenter();
                window.CosmitoFX?.spawnConfetti?.(c.x, c.y, 18);
                pickCosmitoHint('¡Genial!');
                speak(window.CosmitoConfig?.pickPhrase?.('saved') || '¡Sesión guardada! Qué buen trabajo, docente.', { duration: 4500, action: 'celebrating' });
            }
        }, { signal });
        window.addEventListener('spacelab:session-generated', () => {
            if (isCosmitoVisible() && !dragging) {
                calmDown(50);
                const c = getBubbleCenter();
                window.CosmitoFX?.spawnConfetti?.(c.x, c.y, 28);
                pickCosmitoHint('¡Listo!');
                speak(window.CosmitoConfig?.pickPhrase?.('generated') || '¡Sesión lista en hoja A4! Revísala y dale tu toque final.', { duration: 5200, action: 'celebrating' });
            }
        }, { signal });
        document.addEventListener('click', (e) => {
            if (e.target.closest?.('#btn-export-word, #btn-export-pdf')) {
                if (isCosmitoVisible() && !dragging) {
                    const c = getBubbleCenter();
                    window.CosmitoFX?.spawnConfetti?.(c.x, c.y, 20);
                    pickCosmitoHint('¡Listo para el aula!');
                    speak('¡Exportando tu documento! Ya casi está listo para el aula.', { duration: 4800, action: 'celebrating' });
                }
            }
        }, { signal });

        const IDLE_CYCLE_MS = 30000;
        let idleCycleMode = 'nap';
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

        let workoutStepIndex = 0;

        function runNextExercise() {
            if (!isWorkingOut || dragging || (windowChat && !windowChat.classList.contains('hidden'))) return;
            const steps = window.CosmitoConfig?.getExercises?.() || [
                { action: 'burpees', dur: 2850, text: '¡1, 2, 3... burpees cósmicos!' },
                { action: 'stretching', dur: 1900, text: '¡Estirando brazos y espalda!' },
            ];
            if (workoutStepIndex >= steps.length) {
                // One lap only: end the routine so the periodic orchestrator dialogs can speak again.
                workoutStepIndex = 0;
                clearSequence();
                resetActivity(true);
                return;
            }
            const step = steps[workoutStepIndex];
            workoutStepIndex += 1;
            if (step.fx) {
                const c = getBubbleCenter();
                if (step.fx === 'bifrost') window.CosmitoFX?.spawnBifrost?.(c.x, c.y);
                else if (step.fx === 'chalk') window.CosmitoFX?.spawnChalkDust?.(c.x, c.y);
                else if (step.fx === 'magic') window.CosmitoFX?.spawnMagic?.(c.x, c.y);
            }
            speak(step.text, { duration: step.dur + 400, action: step.action });
            queueStep(step.dur + 900, runNextExercise);
        }

        function workoutRoutine() {
            clearSequence();
            sequenceActive = true;
            isWorkingOut = true;
            workoutStepIndex = 0;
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
                if (signal.aborted) return;
                const isClosed = !windowChat || windowChat.classList.contains('hidden');
                if (!document.hidden && isCosmitoVisible() && !dragging && !isHovering && isClosed && !container.classList.contains('is-thinking') && !container.classList.contains('is-guiding-auth')) {
                    const mode = idleCycleMode;
                    idleCycleMode = idleCycleMode === 'nap' ? 'workout' : 'nap';
                    if (mode === 'nap') napRoutine();
                    else workoutRoutine();
                } else {
                    resetActivity(true);
                }
            }, IDLE_CYCLE_MS);
        }

        window.addEventListener('pointerdown', () => resetActivity(true), { signal, passive: true });
        window.addEventListener('keydown', () => resetActivity(true), { signal, passive: true });
        resetActivity(true);

        window.setTimeout(() => {
            if (!signal.aborted && isCosmitoVisible() && !dragging) {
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
        }, { signal });

        let petLastX = 0;
        let petLastDir = 0;
        let petRubCount = 0;
        let petResetTimer = 0;
        let lastPetTriggerAt = 0;

        bubble.addEventListener('pointermove', (e) => {
            if (dragging || !isHovering) return;
            const rect = bubble.getBoundingClientRect();
            const relY = (e.clientY - rect.top) / Math.max(1, rect.height);
            if (relY > 0.56) return;
            const dx = e.clientX - petLastX;
            petLastX = e.clientX;
            if (Math.abs(dx) < 3 || Math.abs(dx) > 42) return;
            const dir = Math.sign(dx);
            if (petLastDir !== 0 && dir !== petLastDir) {
                petRubCount += 1;
                window.clearTimeout(petResetTimer);
                petResetTimer = window.setTimeout(() => { petRubCount = 0; }, 1400);
                const now = Date.now();
                if (petRubCount >= 3 && now - lastPetTriggerAt > 2400) {
                    petRubCount = 0;
                    lastPetTriggerAt = now;
                    doPetCosmito();
                }
            }
            petLastDir = dir;
        }, { signal });

        bubble.addEventListener('pointerleave', () => {
            isHovering = false;
            petRubCount = 0;
            petLastDir = 0;
        }, { signal });

        function writeVars() {
            bubble.style.setProperty('--cosmito-look-x', current.lookX.toFixed(3));
            bubble.style.setProperty('--cosmito-look-y', current.lookY.toFixed(3));
            bubble.style.setProperty('--cosmito-head-tilt', current.headTilt.toFixed(2));
            bubble.style.setProperty('--cosmito-head-x', current.headX.toFixed(2));
            bubble.style.setProperty('--cosmito-head-y', current.headY.toFixed(2));
        }

        function tick() {
            if (signal.aborted) { rafId = 0; motionRafId = 0; return; }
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
            motionRafId = rafId;
        }

        function scheduleTick() {
            if (!rafId && !signal.aborted) {
                rafId = window.requestAnimationFrame(tick);
                motionRafId = rafId;
            }
        }

        let gazeResetTimer = 0;
        function scheduleGazeReset() {
            window.clearTimeout(gazeResetTimer);
            gazeResetTimer = window.setTimeout(() => {
                if (signal.aborted || isHovering || container.classList.contains('is-sleepy')) return;
                target = { lookX: 0, lookY: 0, headTilt: 0, headX: 0, headY: 0 };
                scheduleTick();
            }, 2500);
        }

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
            inputField.addEventListener('input', lookAtTyping, { signal });
            inputField.addEventListener('focus', lookAtTyping, { signal });
        }

        let lastPointerAt = 0;
        window.addEventListener('pointermove', (e) => {
            const now = performance.now();
            if (now - lastPointerAt < 32) return;
            lastPointerAt = now;
            if (!isCosmitoVisible()) return;
            resetActivity(false);
            if (container.classList.contains('is-sleepy')) return;
            const center = getCachedBubbleCenter();
            const dx = e.clientX - center.x;
            const dy = e.clientY - center.y;
            const dist = Math.hypot(dx, dy);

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
        }, { signal, passive: true });

        document.documentElement.addEventListener('pointerleave', () => {
            target = { lookX: 0, lookY: 0, headTilt: 0, headX: 0, headY: 0 };
            scheduleTick();
        }, { signal });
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

    function ensureCosmitoEnhancements(targetContainer, handlers) {
        const rawBuild = document.querySelector('meta[name="app-build"]')?.getAttribute('content')?.trim() || '';
        const versionSuffix = (rawBuild && rawBuild !== 'BUILD_ID') ? `?v=${encodeURIComponent(rawBuild)}` : '';
        if (!document.getElementById('cosmito-studio-stylesheet')) {
            const link = document.createElement('link');
            link.id = 'cosmito-studio-stylesheet';
            link.rel = 'stylesheet';
            link.href = 'css/cosmito-studio.css' + versionSuffix;
            document.head.appendChild(link);
        }
        const loadScript = (src) => new Promise((resolve) => {
            if (document.querySelector(`script[data-cosmito-mod="${src}"]`)) {
                resolve();
                return;
            }
            const s = document.createElement('script');
            s.src = src + versionSuffix;
            s.defer = true;
            s.dataset.cosmitoMod = src;
            s.onload = () => resolve();
            s.onerror = () => resolve();
            document.head.appendChild(s);
        });
        Promise.all([
            window.CosmitoConfig ? Promise.resolve() : loadScript('js/cosmito-config.js'),
            window.CosmitoFX ? Promise.resolve() : loadScript('js/cosmito-fx.js'),
            window.CosmitoStudio ? Promise.resolve() : loadScript('js/cosmito-studio.js'),
        ]).then(() => {
            window.CosmitoStudio?.init?.(targetContainer, handlers);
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
        const studioHandlers = {
            pet: () => doPetCosmito(),
            bonk: () => doBonkCosmito(),
            ultimate: () => doTriggerUltimate(),
        };
        if (window.CosmitoStudio && window.CosmitoConfig && window.CosmitoFX) {
            window.CosmitoStudio.init(container, studioHandlers);
        } else {
            ensureCosmitoEnhancements(container, studioHandlers);
        }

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
        // Clic izquierdo abre/cierra chat de inmediato; Shift+Clic o clic derecho = ¡BONK!
        bubble.addEventListener('click', (e) => {
            if (justDragged) {
                justDragged = false;
                e.preventDefault();
                return;
            }
            if (e.shiftKey) {
                e.preventDefault();
                doBonkCosmito();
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
            scrollBottom();
        }
    }

    async function handleSendMessage() {
        if (isSending) return;
        const text = inputField.value.trim();
        if (!text) return;

        isSending = true;
        if (btnSend) btnSend.disabled = true;
        windowChat?.setAttribute('aria-busy', 'true');
        let typingId = null;

        try {
            inputField.value = '';
            appendMessage('user', text);
            chatHistory.push({ sender: 'user', text: text });
            scrollBottom();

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
                    appendMessage('bot', `Para conversar con ${getMascotName()} IA, inicia sesión primero desde Space Lab (index.html#/home).`);
                    scrollBottom();
                }
                return;
            }

            typingId = appendTypingIndicator();
            container?.classList.add('is-thinking');
            scrollBottom();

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
                        design,
                        mascot: window.CosmitoConfig ? {
                            name: window.CosmitoConfig.get().name,
                            personality: window.CosmitoConfig.get().personality,
                            archetype: window.CosmitoConfig.get().archetype,
                        } : undefined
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
            isSending = false;
            if (btnSend) btnSend.disabled = false;
            windowChat?.removeAttribute('aria-busy');
            container?.classList.remove('is-thinking');
            if (typingId) removeTypingIndicator(typingId);
        }
    }

    function processAgenticDesign(text) {
        if (!window.AppDesign) return text;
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
                    if (window.Toast) Toast.success('Diseño actualizado por el Asistente Copiloto');
                    text = text.replace(jsonBlockRegex, '').trim();
                }
            } catch (err) {
                console.warn('[Chatbot] Error al parsear JSON de diseño agéntico:', err);
            }
        } else {
            const curlyMatch = text.match(/\{\s*"action"\s*:\s*"apply_design"[\s\S]*?\}/i);
            if (curlyMatch) {
                try {
                    const parsed = JSON.parse(curlyMatch[0]);
                    if (parsed && parsed.action === 'apply_design' && parsed.design) {
                        console.log('[Chatbot] Aplicando diseño agéntico (fallback):', parsed.design);
                        window.AppDesign.apply(parsed.design);
                        window.AppDesign.save();
                        if (window.Toast) Toast.success('Diseño actualizado por el Asistente Copiloto');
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
