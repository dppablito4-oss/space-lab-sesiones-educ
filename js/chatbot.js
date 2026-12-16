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

    let chatHistory = [];
    let justDragged = false;
    let cosmitoPos = null;
    let triggerCosmitoAction = () => {};
    const POS_KEY = 'spacelab_cosmito_pos';

    function clamp(value, min, max) {
        return Math.min(max, Math.max(min, value));
    }

    function applyCosmitoPosition(left, top) {
        if (!container || !bubble) return;
        const rect = bubble.getBoundingClientRect();
        const width = rect.width || 68;
        const height = rect.height || 76;
        const maxLeft = Math.max(10, window.innerWidth - width - 10);
        const maxTop = Math.max(10, window.innerHeight - height - 10);
        const clampedLeft = clamp(left, 10, maxLeft);
        const clampedTop = clamp(top, 10, maxTop);
        container.style.left = `${clampedLeft}px`;
        container.style.top = `${clampedTop}px`;
        container.style.right = 'auto';
        container.style.bottom = 'auto';
        cosmitoPos = { left: clampedLeft, top: clampedTop };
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

        // Smooth eye gaze + 270° body rotation following cursor + playful idle actions
        const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reducedMotion) return;

        let isHovering = false;
        let actionTimer = 0;
        let lastAction = '';
        const ACTION_CLASSES = ['is-jumping', 'is-waving', 'is-winking'];

        triggerCosmitoAction = (action, durationMs) => {
            if (!container || dragging) return;
            window.clearTimeout(actionTimer);
            container.classList.remove(...ACTION_CLASSES);
            void container.offsetWidth;
            container.classList.add(`is-${action}`);
            lastAction = action;
            actionTimer = window.setTimeout(() => {
                container.classList.remove(`is-${action}`);
            }, durationMs);
        };

        const actions = [
            ['jumping', 780],
            ['winking', 1050],
            ['waving', 1300],
        ];
        const scheduleIdleAction = () => {
            const delay = 5500 + Math.random() * 3500;
            window.setTimeout(() => {
                const isClosed = !windowChat || windowChat.classList.contains('hidden');
                if (container.offsetParent !== null && !dragging && !isHovering && isClosed) {
                    const pool = actions.filter(([name]) => name !== lastAction);
                    const [name, dur] = pool[Math.floor(Math.random() * pool.length)];
                    triggerCosmitoAction(name, dur);
                }
                scheduleIdleAction();
            }, delay);
        };

        window.setTimeout(() => {
            if (container.offsetParent !== null && !dragging) {
                triggerCosmitoAction('waving', 1300);
            }
        }, 1600);
        scheduleIdleAction();

        let target = { eyeX: 0, eyeY: 0, faceX: 0, faceY: 0, turn: 0, yaw: 0, pitch: 0 };
        let current = { eyeX: 0, eyeY: 0, faceX: 0, faceY: 0, turn: 0, yaw: 0, pitch: 0 };
        let rafId = 0;

        bubble.addEventListener('pointerenter', () => {
            isHovering = true;
            target.turn = 0;
            target.yaw = 0;
            target.pitch = 0;
            scheduleTick();
        });
        bubble.addEventListener('pointerleave', () => {
            isHovering = false;
        });

        function writeVars() {
            bubble.style.setProperty('--cosmito-eye-x', current.eyeX.toFixed(2));
            bubble.style.setProperty('--cosmito-eye-y', current.eyeY.toFixed(2));
            bubble.style.setProperty('--cosmito-face-x', current.faceX.toFixed(2));
            bubble.style.setProperty('--cosmito-face-y', current.faceY.toFixed(2));
            bubble.style.setProperty('--cosmito-turn', current.turn.toFixed(2));
            bubble.style.setProperty('--cosmito-yaw', current.yaw.toFixed(2));
            bubble.style.setProperty('--cosmito-pitch', current.pitch.toFixed(2));
        }

        function tick() {
            const ease = 0.16;
            let active = false;
            for (const key of Object.keys(target)) {
                const diff = target[key] - current[key];
                if (Math.abs(diff) > 0.05) {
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

        window.addEventListener('pointermove', (e) => {
            if (container.offsetParent === null) return;
            const rect = bubble.getBoundingClientRect();
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;
            const dx = e.clientX - cx;
            const dy = e.clientY - cy;
            const dist = Math.hypot(dx, dy);

            const strength = Math.min(1, dist / 140);
            const norm = Math.max(dist, 36);
            const eyeX = (dx / norm) * 4.4 * strength;
            const eyeY = (dy / norm) * 3.0 * strength;

            // 270° body sweep (-135° to +135°); stay upright when hovering so cute eyes face the user
            const rawDeg = Math.atan2(dx, -dy) * (180 / Math.PI);
            const turnWeight = Math.min(1, dist / 90);
            const turn = isHovering ? 0 : clamp(rawDeg, -135, 135) * turnWeight;

            target = {
                eyeX: isHovering ? eyeX * 0.45 : eyeX,
                eyeY: isHovering ? eyeY * 0.45 : eyeY,
                faceX: isHovering ? eyeX * 0.25 : eyeX * 0.48,
                faceY: isHovering ? eyeY * 0.25 : eyeY * 0.42,
                turn,
                yaw: isHovering ? 0 : clamp((dx / 240) * 26, -26, 26),
                pitch: isHovering ? 0 : clamp((-dy / 240) * 16, -16, 16),
            };
            scheduleTick();
        }, { passive: true });

        document.documentElement.addEventListener('pointerleave', () => {
            target = { eyeX: 0, eyeY: 0, faceX: 0, faceY: 0, turn: 0, yaw: 0, pitch: 0 };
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
        container = document.getElementById('chatbot-container');
        bubble = document.getElementById('chatbot-bubble');
        windowChat = document.getElementById('chatbot-window');
        messagesContainer = document.getElementById('chatbot-messages');
        inputField = document.getElementById('chatbot-input');
        btnSend = document.getElementById('btn-send-chat');
        btnClose = document.getElementById('btn-close-chatbot');

        if (!container) return;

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
        if (willOpen) updatePanelPlacement();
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
            appendMessage('bot', 'Para conversar con el Asistente Pedagógico IA y recibir sugerencias personalizadas, por favor inicia sesión o crea tu cuenta gratuita.');
            scrollBottom();
            if (window.AuthUi && typeof window.AuthUi.openModal === 'function') {
                window.AuthUi.openModal();
            }
            return;
        }

        // Añadir burbuja de cargando (typing indicator)
        const typingId = appendTypingIndicator();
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
            triggerCosmitoAction(Math.random() < 0.5 ? 'jumping' : 'winking', 820);

        } catch (e) {
            console.error('[Chatbot] Error:', e);
            appendMessage('bot', 'Lo siento, ocurrió un error al procesar tu consulta con IA: ' + e.message);
            scrollBottom();
        } finally {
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
            background-color: var(--text-secondary);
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
