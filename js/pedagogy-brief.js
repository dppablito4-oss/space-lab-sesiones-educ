/* ═══════════════════════════════════════════════════
   PEDAGOGY BRIEF — Mini-chat pedagógico autónomo
   Space Lab — Sesiones Educativas
   ═══════════════════════════════════════════════════ */

const PedagogyBrief = (() => {
    'use strict';
    function renderUi(element, markup) {
        if (window.SpaceLabReactUI?.region) return window.SpaceLabReactUI.region(element, markup);
        element.innerHTML = markup; // Recovery and isolated domain tests.
        return markup;
    }


    // ─── STATE ───
    let _formData = null;       // datos del formulario al abrir
    let _messages = [];         // historial: [{role, content}]
    let _summary = null;        // resumen compacto final (lo que se inyecta al prompt)
    let _isFinished = false;    // true cuando la IA ya pidió confirmación final
    let _isGenerating = false;  // evita doble submit
    let _dialogVersion = 0;

    function _captureDialog() {
        return { version: _dialogVersion, ownerId: window.SupabaseClient?.getSessionUserSync?.()?.id || null };
    }

    function _isCurrent(operation) {
        return operation.version === _dialogVersion
            && operation.ownerId === (window.SupabaseClient?.getSessionUserSync?.()?.id || null)
            && Boolean(document.getElementById('pedagogy-brief-modal'));
    }

    function _createRequestId() {
        if (window.crypto && typeof window.crypto.randomUUID === 'function') {
            return window.crypto.randomUUID();
        }
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, char => {
            const value = Math.floor(Math.random() * 16);
            return (char === 'x' ? value : (value & 0x3) | 0x8).toString(16);
        });
    }

    // ─── PUBLIC: OPEN MODAL ───
    function open(formData) {
        _dialogVersion += 1;
        _formData = formData;
        _messages = [];
        _summary = null;
        _isFinished = false;
        _isGenerating = false;

        _buildModal();
        _showModal();
        _startConversation(_captureDialog());
    }

    // ─── PUBLIC: GET SUMMARY ───
    function getSummary() {
        return _summary || null;
    }

    // ─── PUBLIC: CLEAR ───
    function clear() {
        _dialogVersion += 1;
        _formData = null;
        _summary = null;
        _messages = [];
        _isFinished = false;
        _isGenerating = false;
    }
    window.addEventListener('spacelab:account-changed', () => {
        clear();
        document.getElementById('pedagogy-brief-modal')?.remove();
    });

    // ─────────────────────────────────────────────────────────────
    // UI BUILDING
    // ─────────────────────────────────────────────────────────────

    function _buildModal() {
        const existing = document.getElementById('pedagogy-brief-modal');
        if (existing) existing.remove();

        const areaLabel = _formData.area || 'Área';
        const temaLabel = _formData.titulo || 'Tema de la sesión';

        const modal = document.createElement('div');
        modal.id = 'pedagogy-brief-modal';
        modal.className = 'pb-overlay';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-labelledby', 'pb-title');
        renderUi(modal, `
            <div class="pb-panel">
                <div class="pb-header">
                    <div class="pb-header-left">
                        <span class="pb-header-icon"><svg class="ui-icon" aria-hidden="true"><use href="#icon-sparkles"></use></svg></span>
                        <div>
                            <div id="pb-title" class="pb-title">Afinar Enfoque Pedagógico</div>
                            <div class="pb-subtitle">${_escHtml(areaLabel)} &middot; ${_escHtml(temaLabel)}</div>
                        </div>
                    </div>
                    <button id="pb-close-btn" class="pb-close-btn" title="Cerrar" aria-label="Cerrar panel"><svg class="ui-icon" aria-hidden="true"><use href="#icon-close"></use></svg></button>
                </div>

                <div class="pb-messages" id="pb-messages">
                    <div class="pb-thinking" id="pb-thinking">
                        <span></span><span></span><span></span>
                    </div>
                </div>

                <div class="pb-footer">
                    <textarea
                        id="pb-input"
                        class="pb-textarea"
                        placeholder="Escribe tu respuesta... (Enter para enviar)"
                        rows="2"
                        disabled
                        aria-label="Tu respuesta al asesor pedagógico"
                    ></textarea>
                    <div class="pb-btn-row">
                        <button id="pb-send-btn" class="pb-btn pb-btn-send" disabled aria-label="Enviar respuesta">
                            Enviar ↵
                        </button>
                        <button id="pb-generate-btn" class="pb-btn pb-btn-generate pb-hidden" aria-label="Generar sesión con este enfoque">
                            <svg class="ui-icon" aria-hidden="true"><use href="#icon-sparkles"></use></svg> Generar Sesión
                        </button>
                    </div>
                </div>
            </div>
        `);

        document.body.appendChild(modal);

        // ── Events ──
        document.getElementById('pb-close-btn').addEventListener('click', _closeModal);
        modal.addEventListener('click', (e) => { if (e.target === modal) _closeModal(); });
        document.getElementById('pb-send-btn').addEventListener('click', _handleSend);
        document.getElementById('pb-generate-btn').addEventListener('click', _handleFinish);

        document.getElementById('pb-input').addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                _handleSend();
            }
        });
    }

    let _previousFocus = null;
    function _onEscape(e) {
        if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            _closeModal();
        }
    }

    function _showModal() {
        const modal = document.getElementById('pedagogy-brief-modal');
        if (modal) {
            _previousFocus = typeof HTMLElement === 'function' && document.activeElement instanceof HTMLElement ? document.activeElement : null;
            document.addEventListener?.('keydown', _onEscape);
            // Force reflow before adding visible class for CSS transition
            modal.getBoundingClientRect();
            modal.classList.add('pb-visible');
            document.getElementById('pb-close-btn')?.focus?.();
        }
    }

    function _closeModal() {
        _dialogVersion += 1;
        _isGenerating = false;
        document.removeEventListener?.('keydown', _onEscape);
        const modal = document.getElementById('pedagogy-brief-modal');
        if (modal) {
            modal.classList.remove('pb-visible');
            setTimeout(() => { if (modal.parentNode) modal.remove(); }, 300);
        }
        const focusTarget = _previousFocus;
        _previousFocus = null;
        focusTarget?.focus?.();
    }

    function _appendMessage(role, htmlText) {
        const container = document.getElementById('pb-messages');
        if (!container) return;

        const bubble = document.createElement('div');
        bubble.className = `pb-bubble pb-bubble-${role}`;
        const content = String(htmlText || '').replace(/\n/g, '<br>');
        if (window.SpaceLabSanitizer) {
            renderUi(bubble, window.SpaceLabSanitizer.sanitizeFragment(content));
        } else {
            bubble.textContent = String(htmlText || '');
            bubble.style.whiteSpace = 'pre-wrap';
        }
        container.appendChild(bubble);
        container.scrollTop = container.scrollHeight;
    }

    function _showThinking(show) {
        const el = document.getElementById('pb-thinking');
        if (el) el.style.display = show ? 'flex' : 'none';
        const container = document.getElementById('pb-messages');
        if (container && show) container.scrollTop = container.scrollHeight;
    }

    function _setInputEnabled(enabled) {
        const input = document.getElementById('pb-input');
        const sendBtn = document.getElementById('pb-send-btn');
        if (input) {
            input.disabled = !enabled;
            if (enabled) setTimeout(() => {
                if (input.isConnected && !input.disabled) input.focus();
            }, 50);
        }
        if (sendBtn) sendBtn.disabled = !enabled;
    }

    function _showGenerateButton() {
        const btn = document.getElementById('pb-generate-btn');
        if (btn) btn.classList.remove('pb-hidden');
    }

    function _escHtml(str) {
        return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    }

    // ─────────────────────────────────────────────────────────────
    // CONVERSATION FLOW
    // ─────────────────────────────────────────────────────────────

    async function _startConversation(operation) {
        _showThinking(true);
        _setInputEnabled(false);

        const contextBlock = [
            `Área: ${_formData.area || '—'}`,
            `Grado: ${_formData.grado || '—'}`,
            _formData.titulo  ? `Tema: "${_formData.titulo}"`     : '',
            _formData.methodology ? `Metodología: ${window.SpaceLabMethodologyCodes.getMethodologyDisplayName(_formData.methodology)}` : '',
            _formData.sourceFile  ? '(El docente tiene un archivo de referencia adjunto)' : ''
        ].filter(Boolean).join('\n');

        const userPrompt = `${contextBlock}\n\nInicia la conversación con las preguntas pedagógicas más relevantes para entender el enfoque que desea el docente.`;

        try {
            const aiResponse = await _callAI(userPrompt);
            if (!_isCurrent(operation)) return;
            _showThinking(false);
            if (_checkIfReady(aiResponse)) return;
            _appendMessage('ai', aiResponse);
            _messages.push({ role: 'assistant', content: aiResponse });
            _setInputEnabled(true);
        } catch (err) {
            if (!_isCurrent(operation)) return;
            _showThinking(false);
            _appendMessage('ai', 'No se pudo conectar con la IA en este momento. Puedes escribir tu enfoque aquí abajo y hacer clic en <strong>Generar Sesión</strong> directamente.');
            _setInputEnabled(true);
            _isFinished = true;
            _showGenerateButton();
            console.error('[PedagogyBrief] start error:', err);
        }
    }

    async function _handleSend() {
        if (_isGenerating) return;
        const operation = _captureDialog();
        const input = document.getElementById('pb-input');
        if (!input) return;
        const text = input.value.trim();
        if (!text) return;

        input.value = '';
        _appendMessage('user', _escHtml(text));
        _messages.push({ role: 'user', content: text });

        // If the "Listo?" question was already asked and teacher adds more info → generate
        if (_isFinished) {
            _summary = null; // will be re-built from updated history
            _handleFinish();
            return;
        }

        _setInputEnabled(false);
        _showThinking(true);

        try {
            const userPrompt = _buildHistoryPrompt();
            const aiResponse = await _callAI(userPrompt);
            if (!_isCurrent(operation)) return;
            _showThinking(false);
            if (_checkIfReady(aiResponse)) return;
            _appendMessage('ai', aiResponse);
            _messages.push({ role: 'assistant', content: aiResponse });
            _setInputEnabled(true);
        } catch (err) {
            if (!_isCurrent(operation)) return;
            _showThinking(false);
            _appendMessage('ai', 'Error de conexión. Intenta de nuevo o haz clic en <strong>Generar Sesión</strong>.');
            _setInputEnabled(true);
            _isFinished = true;
            _showGenerateButton();
            console.error('[PedagogyBrief] send error:', err);
        }
    }

    function _checkIfReady(aiText) {
        if (aiText.includes('[LISTO_PARA_GENERAR]')) {
            _isFinished = true;
            const cleanText = aiText.replace('[LISTO_PARA_GENERAR]', '').trim();
            if (cleanText) _appendMessage('ai', cleanText);
            _appendMessage('ai', 'Perfecto. Haz clic en <strong>Generar Sesión</strong> cuando estés listo, o escribe algo más si quieres agregar algún detalle.');
            _messages.push({ role: 'assistant', content: cleanText || 'Listo para generar.' });
            _showGenerateButton();
            _setInputEnabled(true);
            return true;
        }
        return false;
    }

    async function _handleFinish() {
        if (_isGenerating) return;
        const operation = _captureDialog();
        _isGenerating = true;
        _setInputEnabled(false);

        const genBtn = document.getElementById('pb-generate-btn');
        if (genBtn) genBtn.disabled = true;

        _appendMessage('ai', '⏳ Resumiendo tu enfoque pedagógico...');
        _showThinking(true);

        let summary;
        try {
            summary = _messages.length > 0 ? await _generateSummary() : null;
        } catch (err) {
            if (!_isCurrent(operation)) return;
            console.error('[PedagogyBrief] summary error:', err);
            summary = _buildFallbackSummary();
        }

        if (!_isCurrent(operation)) return;
        _summary = summary;

        _showThinking(false);
        _closeModal();

        // Dispatch event so app.js can proceed
        document.dispatchEvent(new CustomEvent('pedagogy-brief-ready', {
            detail: { summary: _summary }
        }));
    }

    // ─────────────────────────────────────────────────────────────
    // AI CALLS
    // ─────────────────────────────────────────────────────────────

    function _buildHistoryPrompt() {
        return _messages
            .map(m => `${m.role === 'user' ? 'Docente' : 'Asesor'}: ${m.content}`)
            .join('\n\n');
    }

    async function _callAI(userPrompt) {
        return await _runLightPrompt('pedagogy_brief', userPrompt);
    }

    async function _generateSummary() {
        const conversationText = _messages
            .map(m => `${m.role === 'user' ? 'Docente' : 'Asesor'}: ${m.content}`)
            .join('\n\n');

        return await _runLightPrompt('summarize_brief', `Historial:\n\n${conversationText}`);
    }

    function _buildFallbackSummary() {
        const userParts = _messages
            .filter(m => m.role === 'user')
            .map(m => m.content)
            .join('. ');
        return userParts.trim() || null;
    }

    async function _runLightPrompt(action, userPrompt) {
        if (!window.SupabaseClient || !SupabaseClient.client) {
            throw new Error('No se pudo conectar con Supabase.');
        }
        const data = await SupabaseClient.invokeFunction('ai-gateway', {
            action,
            requestId: _createRequestId(),
            quality: 'automatic',
            input: { conversation: userPrompt }
        });
        const text = _extractText(data);
        if (!text || !text.trim()) throw new Error('El servicio de IA no devolvió contenido.');
        return text.trim();
    }

    function _extractText(data) {
        if (!data) return '';
        if (typeof data === 'string') {
            const trimmed = data.trim();
            if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
                try {
                    const parsed = JSON.parse(trimmed);
                    return _extractText(parsed);
                } catch {
                    return trimmed;
                }
            }
            return trimmed;
        }
        if (typeof data === 'object') {
            if (data.choices && data.choices[0]?.message?.content) {
                return data.choices[0].message.content;
            }
            if (data.choices && data.choices[0]?.text) {
                return data.choices[0].text;
            }
            if (data.messages && Array.isArray(data.messages) && data.messages[0]) {
                const m = data.messages[0];
                return m.content || m.text || JSON.stringify(m);
            }
            if (data.content) return data.content;
            if (data.response) return data.response;
            if (data.text) return data.text;
            return JSON.stringify(data);
        }
        return String(data);
    }


    // ─── EXPORTS ───
    return { open, getSummary, clear };
})();

window.PedagogyBrief = PedagogyBrief;
