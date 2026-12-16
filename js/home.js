/* Authenticated home for the Space Lab product workspace. */
window.SpaceLabHome = (() => {
    const RECENT_LIMIT = 5;
    let initialized = false;
    let showAllSessions = false;
    let currentPlanCode = null;
    let refreshRequest = 0;
    const REMOTE_SUMMARY_TIMEOUT_MS = 6000;
    const SESSION_USER_TIMEOUT_MS = 3500;

    function withDeadline(promise, fallback = null, timeoutMs = REMOTE_SUMMARY_TIMEOUT_MS) {
        return Promise.race([
            Promise.resolve(promise).catch(() => fallback),
            new Promise(resolve => window.setTimeout(() => resolve(fallback), timeoutMs))
        ]);
    }

    const PLAN_LABELS = {
        free: 'Gratuito',
        beta_teacher: 'Docente Beta',
        teacher: 'Docente Plus',
        pro: 'Docente Pro'
    };

    function byId(id) {
        return document.getElementById(id);
    }

    function escapeHTML(value) {
        return String(value ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function displayName(user, profile) {
        if (profile?.docente && String(profile.docente).trim()) {
            return String(profile.docente).trim();
        }
        const preferred = user?.user_metadata?.docente ||
            user?.user_metadata?.full_name || user?.user_metadata?.username || profile?.username;
        if (preferred && String(preferred).trim()) {
            const raw = String(preferred).trim();
            if (raw.includes(' ') && !raw.includes('.') && !raw.includes('_')) {
                return raw;
            }
            return raw.split(/[\s._-]+/).filter(Boolean)
                .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ');
        }
        const emailPrefix = user?.email?.split('@')[0] || '';
        return emailPrefix ? emailPrefix.charAt(0).toUpperCase() + emailPrefix.slice(1) : 'Docente';
    }

    function initials(name) {
        const parts = String(name || 'D').replace(/^Prof\.\s*/i, '').trim().split(/\s+/).filter(Boolean);
        return parts.length > 1
            ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
            : parts[0].slice(0, 2).toUpperCase();
    }

    function sessionMetadata(session) {
        return session?.metadata || session?.data?.metadata || {};
    }

    function sessionTitle(session) {
        return sessionMetadata(session).titulo || session?.titulo || 'Sesión sin título';
    }

    function sessionDescription(session) {
        const metadata = sessionMetadata(session);
        return [metadata.nivel, metadata.grado, metadata.area].filter(Boolean).join(' · ') || 'Planificación en progreso';
    }

    function formatSavedDate(value) {
        const date = new Date(value || 0);
        if (Number.isNaN(date.getTime())) return 'Sin fecha';
        return new Intl.DateTimeFormat('es-PE', {
            day: '2-digit',
            month: 'short',
            year: date.getFullYear() === new Date().getFullYear() ? undefined : 'numeric'
        }).format(date);
    }

    function getSessions() {
        if (!window.StorageManager?.getAllSessions) return [];
        return window.StorageManager.getAllSessions()
            .slice()
            .sort((a, b) => new Date(b.lastSaved || 0) - new Date(a.lastSaved || 0));
    }

    function renderSessions(sessions) {
        const container = byId('home-session-list');
        const toggle = byId('home-toggle-all-sessions');
        if (!container || !toggle) return;

        byId('home-session-count').textContent = String(sessions.length);
        toggle.classList.toggle('hidden', sessions.length <= RECENT_LIMIT);
        toggle.textContent = showAllSessions ? 'Ver recientes' : `Ver todas (${sessions.length})`;

        const visibleSessions = showAllSessions ? sessions : sessions.slice(0, RECENT_LIMIT);
        window.SpaceLabReactUI?.sessions(visibleSessions.map(session => ({
            id: session.id, title: sessionTitle(session), description: sessionDescription(session),
            lastSaved: session.lastSaved || '', date: formatSavedDate(session.lastSaved)
        })));
    }

    function renderCurrentSession() {
        const current = window.StorageManager?.getCurrentSession?.();
        const fields = window.SpaceLabReactBridge?.getSnapshot()?.fields;
        const pending = !current && ['titulo', 'area', 'competencia', 'activities', 'criteria', 'evidence']
            .some(field => fields?.[field]?.trim());
        const resume = byId('home-resume-wizard');
        resume?.classList.toggle('hidden', !pending);
        const newLabel = byId('home-new-session')?.querySelector('span');
        if (newLabel) newLabel.textContent = current || pending || getSessions().length ? 'Nueva sesión' : 'Crear mi primera sesión';
        const continueButton = byId('home-continue-session');
        if (!continueButton) return;
        continueButton.classList.toggle('hidden', !current);
        if (current) continueButton.title = `Continuar: ${sessionTitle(current)}`;
    }

    function renderWallet(wallet) {
        const credits = byId('home-credit-count');
        if (credits) credits.textContent = wallet ? String(wallet.balance) : '--';
    }

    function renderIdentity(user, profile = null) {
        const name = displayName(user, profile);
        const firstName = name.split(/\s+/)[0];
        byId('home-welcome-title').textContent = `Hola, ${firstName}`;
        byId('home-account-name').textContent = name;
        byId('home-account-name').title = user?.email || '';
        byId('home-account-avatar').textContent = initials(name);
    }

    function isCurrentRefresh(requestId, homeView) {
        return requestId === refreshRequest && !homeView.classList.contains('hidden');
    }

    function hydrateSummary(promise, apply, requestId, homeView, label) {
        const hydration = Promise.resolve(promise)
            .then(value => {
                if (isCurrentRefresh(requestId, homeView)) apply(value);
            })
            .catch(error => console.warn(`[Mi espacio] No se pudo cargar ${label}:`, error));
        return withDeadline(hydration);
    }

    function renderCommercialPlan(planCode) {
        const plan = byId('home-plan-name');
        const accountPlan = byId('home-account-plan');
        const planName = PLAN_LABELS[planCode] || 'Docente';
        currentPlanCode = Object.prototype.hasOwnProperty.call(PLAN_LABELS, planCode) ? planCode : null;
        if (plan) plan.textContent = planName;
        if (accountPlan) accountPlan.textContent = `Plan ${planName}`;
        renderPlanComparison();
    }

    function renderPlanComparison() {
        document.querySelectorAll('#home-plans-dialog [data-plan-code]').forEach(card => {
            const isCurrent = card.dataset.planCode === currentPlanCode;
            card.classList.toggle('is-current', isCurrent);
            if (isCurrent) card.setAttribute('aria-current', 'true');
            else card.removeAttribute('aria-current');

            const badge = card.querySelector('.home-plan-current-badge');
            const status = card.querySelector('.home-plan-status');
            if (badge) badge.hidden = !isCurrent;
            if (status) status.textContent = isCurrent ? 'Plan actual' : 'En desarrollo';
        });
    }

    function openPlansDialog() {
        const dialog = byId('home-plans-dialog');
        if (!dialog) return;
        renderPlanComparison();
        if (typeof dialog.showModal === 'function') {
            if (!dialog.open) dialog.showModal();
            return;
        }
        dialog.setAttribute('open', '');
    }

    function closePlansDialog() {
        const dialog = byId('home-plans-dialog');
        if (!dialog?.open) return;
        if (typeof dialog.close === 'function') dialog.close();
        else dialog.removeAttribute('open');
    }

    async function refresh(options = {}) {
        const requestId = ++refreshRequest;
        const homeView = byId('home-view');
        if (!homeView || homeView.classList.contains('hidden')) return;

        renderSessions(getSessions());
        renderCurrentSession();

        if (options.scrollToSessions) {
            requestAnimationFrame(() => byId('home-sessions-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
        } else {
            homeView.scrollTo({ top: 0 });
        }

        try {
            const client = window.SupabaseClient;
            let user = options.user || client?.getSessionUserSync?.() || await withDeadline(
                client?.getSessionUser?.(),
                null,
                SESSION_USER_TIMEOUT_MS
            );
            if (!user) user = await withDeadline(client?.getCurrentUser?.());
            if (!user || !isCurrentRefresh(requestId, homeView)) return;

            // La identidad local debe aparecer inmediatamente. Perfil, wallet y
            // plan se hidratan por separado para que una consulta lenta no deje
            // todo el encabezado en sus valores genéricos.
            renderIdentity(user);
            await Promise.all([
                hydrateSummary(
                    client.getUserProfile?.(user),
                    profile => renderIdentity(user, profile),
                    requestId,
                    homeView,
                    'el perfil'
                ),
                hydrateSummary(
                    client.getAiCreditBalance?.(user),
                    renderWallet,
                    requestId,
                    homeView,
                    'los créditos'
                ),
                hydrateSummary(
                    client.getCommercialPlan?.(true, user),
                    renderCommercialPlan,
                    requestId,
                    homeView,
                    'el plan'
                ),
                hydrateSummary(
                    client.getUserRole?.(user.id),
                    role => {
                        const adminLink = byId('home-admin-link');
                        if (adminLink) adminLink.hidden = !(role === 'admin' || role === 'superadmin');
                    },
                    requestId,
                    homeView,
                    'el rol'
                )
            ]);
        } catch (error) {
            console.warn('[Mi espacio] No se pudo cargar todo el resumen:', error);
        }

    }

    async function handleLogout() {
        const confirmed = typeof ConfirmDialog !== 'undefined'
            ? await ConfirmDialog.show({
                title: '¿Cerrar sesión?',
                message: 'Tus sesiones guardadas seguirán disponibles cuando vuelvas a ingresar.',
                confirmText: 'Cerrar sesión'
            })
            : true;
        if (!confirmed) return;

        try {
            await window.SupabaseClient.logout();
            await window.AuthUi?.checkSessionState?.();
            if (typeof Toast !== 'undefined') Toast.info('Sesión cerrada');
            window.LandingRouter?.onLogout?.();
        } catch (error) {
            if (typeof Toast !== 'undefined') Toast.error(`No se pudo cerrar la sesión: ${error.message}`);
        }
    }

    function bindEvents() {
        byId('home-view')?.addEventListener('click', event => {
            const actionButton = event.target.closest('[data-home-action]');
            if (actionButton) {
                const action = actionButton.dataset.homeAction;
                if (action === 'new-session') window.LandingRouter?.openNewSession?.();
                if (action === 'resume-wizard') window.SpaceLabReactBridge?.prepare();
                if (action === 'continue-session') window.LandingRouter?.showApp?.(true);
                if (action === 'view-plans') {
                    actionButton.closest('details.command-menu')?.removeAttribute('open');
                    openPlansDialog();
                }
                if (action === 'open-profile') {
                    actionButton.closest('details.command-menu')?.removeAttribute('open');
                    window.AuthUi?.openProfileModal?.();
                }
                if (action === 'close-plans') closePlansDialog();
                return;
            }

            const sessionButton = event.target.closest('[data-session-id]');
            if (sessionButton) window.LandingRouter?.openSession?.(sessionButton.dataset.sessionId);
        });

        byId('home-toggle-all-sessions')?.addEventListener('click', () => {
            showAllSessions = !showAllSessions;
            renderSessions(getSessions());
        });
        byId('home-plans-dialog')?.addEventListener('click', event => {
            if (event.target === event.currentTarget || event.target.closest('[data-home-action="close-plans"]')) {
                closePlansDialog();
            }
        });
        byId('home-logout')?.addEventListener('click', handleLogout);
        window.addEventListener('spacelab:aicredits', event => renderWallet(event.detail));
        window.addEventListener('spacelab:credits-rendered', event => {
            if (event.detail?.planCode) renderCommercialPlan(event.detail.planCode);
        });
        window.addEventListener('spacelab:profile-updated', event => {
            if (event.detail?.user) renderIdentity(event.detail.user, event.detail.profile);
        });
        window.addEventListener('spacelab:auth-state', event => {
            const detail = event.detail || {};
            const adminLink = byId('home-admin-link');
            if (adminLink) adminLink.hidden = !detail.isAdmin;
            if (detail.user && detail.profile) renderIdentity(detail.user, detail.profile);
        });
        window.addEventListener('spacelab:account-changed', () => {
            refreshRequest += 1;
            renderWallet(null);
            renderCommercialPlan(null);
            renderSessions(getSessions());
            closePlansDialog();
        });
        window.addEventListener('spacelab:session-loaded', () => {
            renderSessions(getSessions());
            renderCurrentSession();
        });
        window.SupabaseClient?.onAuthStateChange?.((event, session) => {
            const homeView = byId('home-view');
            if (session?.user) {
                if (homeView && !homeView.classList.contains('hidden')) {
                    refresh({ user: session.user });
                }
            } else if (event === 'SIGNED_OUT') {
                byId('home-welcome-title').textContent = 'Tu planificación';
                byId('home-account-name').textContent = 'Docente';
                byId('home-account-name').title = '';
                byId('home-account-avatar').textContent = 'D';
                const accountPlan = byId('home-account-plan');
                if (accountPlan) accountPlan.textContent = 'Plan docente';
                const adminLink = byId('home-admin-link');
                if (adminLink) adminLink.hidden = true;
                renderWallet(null);
            }
        });
    }

    function init() {
        if (initialized) return;
        initialized = true;
        bindEvents();
    }

    return { init, refresh, openPlansDialog, closePlansDialog };
})();
