/* ═══════════════════════════════════════════════════
   AUTH UI — Interfaz y Lógica de Autenticación
   Space Lab — Sesiones Educativas
   ═══════════════════════════════════════════════════ */

window.AuthUi = (() => {
    let initialized = false;
    
    // referencias DOM
    let modal = null;
    let authForm = null;
    let inputEmail = null;
    let inputPassword = null;
    let inputConfirmPassword = null;
    let inputUsername = null;
    let checkboxTerms = null;
    let btnSubmit = null;
    let btnToggle = null;
    let btnClose = null;
    let authHeaderContainer = null;
    
    // T&C DOM references
    let termsModal = null;
    let btnCloseTerms = null;
    let btnAcceptTermsModal = null;
    let linkTermsTrigger = null;
    
    let authTitle = null;
    let authSubtitle = null;
    let groupUsername = null;
    let groupConfirmPassword = null;
    let groupTerms = null;
    let toggleText = null;

    let isLoginMode = true;
    let currentUser = null;
    let currentRole = 'user';
    let currentProfile = null;
    let currentIsAdmin = false;
    let currentDisplayName = 'Docente';
    let currentInitials = 'D';
    let globalActionsBound = false;

    function syncAccountDomVisibility(signedIn, isAdmin) {
        document.querySelectorAll('[data-admin-only]').forEach(el => {
            el.hidden = !isAdmin;
        });
        ['btn-editor-profile', 'btn-editor-plans'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.hidden = !signedIn;
        });
    }

    function emitAuthState() {
        if (typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
            window.dispatchEvent(new CustomEvent('spacelab:auth-state', {
                detail: getAccountState()
            }));
        }
    }

    function getAccountState() {
        return {
            signedIn: Boolean(currentUser),
            user: currentUser,
            role: currentRole,
            isAdmin: currentIsAdmin,
            profile: currentProfile,
            displayName: currentDisplayName,
            initials: currentInitials
        };
    }

    function openProfileModal() {
        document.querySelectorAll('details.command-menu[open]').forEach(el => { el.open = false; });
        window.SpaceLabProfileModal?.open?.();
    }

    function applyProfileUpdate(updatedFields) {
        if (!currentUser || !updatedFields) return;
        currentProfile = { ...(currentProfile || {}), ...updatedFields };
        const formattedName = formatDisplayName(currentUser, currentProfile);
        currentDisplayName = formattedName;
        currentInitials = getInitials(formattedName);

        const headerAvatar = document.getElementById('header-user-avatar');
        const headerName = document.getElementById('header-user-name');
        if (headerAvatar) headerAvatar.textContent = currentInitials;
        if (headerName) headerName.textContent = formattedName;

        if (typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
            window.dispatchEvent(new CustomEvent('spacelab:profile-updated', {
                detail: { user: currentUser, profile: currentProfile, displayName: currentDisplayName, initials: currentInitials }
            }));
        }
        emitAuthState();
    }

    async function logout() {
        const confirmed = typeof ConfirmDialog !== 'undefined'
            ? await ConfirmDialog.show({
                title: '¿Cerrar sesión?',
                message: 'Volverás a trabajar en modo offline con almacenamiento local.',
                confirmText: 'Cerrar Sesión'
            })
            : true;

        if (confirmed) {
            try {
                await SupabaseClient.logout();
                Toast.info('Sesión cerrada');
                checkSessionState();
                if (window.appReloadSessions) {
                    window.appReloadSessions();
                }
                window.LandingRouter?.onLogout?.();
            } catch (e) {
                Toast.error('Error al cerrar sesión: ' + e.message);
            }
        }
    }

    function bindGlobalAccountActions() {
        if (globalActionsBound) return;
        globalActionsBound = true;
        document.addEventListener('click', event => {
            const trigger = event.target.closest('[data-action="open-profile"], [data-action="open-plans"]');
            if (!trigger) return;
            const menu = trigger.closest('details.command-menu');
            if (menu) menu.open = false;
            if (trigger.dataset.action === 'open-profile') {
                openProfileModal();
            } else if (trigger.dataset.action === 'open-plans') {
                window.SpaceLabHome?.openPlansDialog?.();
            }
        });
    }
    let recoveryMode = null;
    let sessionStateRequest = 0;
    let previousFocus = null;

    function init() {
        if (initialized) return;
        modal = document.getElementById('auth-modal');
        authForm = document.getElementById('auth-form');
        inputEmail = document.getElementById('auth-email');
        inputPassword = document.getElementById('auth-password');
        inputConfirmPassword = document.getElementById('auth-confirm-password');
        inputUsername = document.getElementById('auth-username');
        checkboxTerms = document.getElementById('auth-terms');
        btnSubmit = document.getElementById('btn-submit-auth');
        btnToggle = document.getElementById('auth-toggle-mode');
        btnClose = document.getElementById('btn-close-auth');
        authHeaderContainer = document.getElementById('auth-header-container');

        authTitle = document.getElementById('auth-title');
        authSubtitle = document.getElementById('auth-subtitle');
        groupUsername = document.getElementById('auth-group-username');
        groupConfirmPassword = document.getElementById('auth-group-confirm-password');
        groupTerms = document.getElementById('auth-group-terms');
        toggleText = document.getElementById('auth-toggle-text');

        // T&C DOM bindings
        termsModal = document.getElementById('terms-modal');
        btnCloseTerms = document.getElementById('btn-close-terms');
        btnAcceptTermsModal = document.getElementById('btn-accept-terms-modal');
        linkTermsTrigger = document.querySelector('#auth-group-terms a');

        if (!authHeaderContainer) {
            console.warn('[AuthUi] #auth-header-container no encontrado en el DOM');
            return;
        }

        initialized = true;
        bindEvents();
        checkSessionState();
        if (window.SupabaseClient?.isPasswordRecoveryPending?.()) showRecovery(true);
    }

    function bindEvents() {
        // Alternar modo (si existe el disparador antiguo)
        if (btnToggle) {
            btnToggle.addEventListener('click', (e) => {
                e.preventDefault();
                setMode(!isLoginMode);
            });
        }

        // Pestañas de Autenticación Premium
        const tabLogin = document.getElementById('auth-tab-login');
        const tabRegister = document.getElementById('auth-tab-register');
        const btnCancel = document.getElementById('btn-cancel-auth');

        if (tabLogin) {
            tabLogin.addEventListener('click', () => setMode(true));
        }
        if (tabRegister) {
            tabRegister.addEventListener('click', () => setMode(false));
        }
        if (btnCancel) {
            btnCancel.addEventListener('click', closeModal);
        }

        // Enviar formulario
        authForm.addEventListener('submit', handleAuthSubmit);
        document.getElementById('btn-forgot-password')?.addEventListener('click', () => showRecovery(false));

        // Cerrar modal
        btnClose.addEventListener('click', closeModal);
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal && !modal.classList.contains('hidden')) {
                e.preventDefault();
                e.stopPropagation();
                closeModal();
            }
        });

        // Términos y Condiciones modal events
        if (linkTermsTrigger) {
            linkTermsTrigger.addEventListener('click', (e) => {
                e.preventDefault();
                openTermsModal();
            });
        }
        const linkTermsFooter = document.getElementById('link-terms-footer');
        if (linkTermsFooter) {
            linkTermsFooter.addEventListener('click', (e) => {
                e.preventDefault();
                openTermsModal();
            });
        }
        if (btnCloseTerms) {
            btnCloseTerms.addEventListener('click', () => {
                if (termsModal) termsModal.classList.add('hidden');
            });
        }
        if (btnAcceptTermsModal) {
            btnAcceptTermsModal.addEventListener('click', () => {
                if (termsModal) termsModal.classList.add('hidden');
                if (checkboxTerms) checkboxTerms.checked = true;
            });
        }
        if (termsModal) {
            termsModal.addEventListener('click', (e) => {
                if (e.target === termsModal) termsModal.classList.add('hidden');
            });
        }

        window.SupabaseClient?.onAuthStateChange?.((event, session) => {
            checkSessionState(session?.user);
            if (event === 'PASSWORD_RECOVERY') setTimeout(() => showRecovery(true), 0);
        });
    }

    function setMode(isLogin) {
        recoveryMode = null;
        isLoginMode = isLogin;
        inputEmail.closest('.form-group').classList.remove('hidden');
        inputPassword.closest('.form-group').classList.remove('hidden');
        inputEmail.required = true;
        inputPassword.required = true;
        inputPassword.autocomplete = isLogin ? 'current-password' : 'new-password';
        document.getElementById('auth-recovery-description')?.classList.add('hidden');
        document.getElementById('btn-forgot-password')?.classList.toggle('hidden', !isLogin);
        
        // Limpiar inputs
        inputEmail.value = '';
        inputPassword.value = '';
        inputConfirmPassword.value = '';
        inputUsername.value = '';
        checkboxTerms.checked = false;

        const tabLogin = document.getElementById('auth-tab-login');
        const tabRegister = document.getElementById('auth-tab-register');

        if (isLogin) {
            inputPassword.minLength = 1;
            if (tabLogin) tabLogin.classList.add('active');
            if (tabRegister) tabRegister.classList.remove('active');

            if (authTitle) authTitle.textContent = 'Iniciar Sesión';
            if (authSubtitle) authSubtitle.textContent = 'Ingresa a tu cuenta Space Lab para gestionar tus créditos de IA y sincronizar tus sesiones.';
            btnSubmit.textContent = 'INICIAR SESIÓN';
            if (toggleText) toggleText.textContent = '¿No tienes una cuenta?';
            if (btnToggle) btnToggle.textContent = 'Créala aquí';

            groupUsername.classList.add('hidden');
            groupConfirmPassword.classList.add('hidden');
            groupTerms.classList.add('hidden');

            inputUsername.removeAttribute('required');
            inputConfirmPassword.removeAttribute('required');
        } else {
            inputPassword.minLength = 8;
            if (tabLogin) tabLogin.classList.remove('active');
            if (tabRegister) tabRegister.classList.add('active');

            if (authTitle) authTitle.textContent = 'Crear Cuenta';
            if (authSubtitle) authSubtitle.textContent = 'Crea tu cuenta para acceder a la generación de sesiones con IA (incluye créditos iniciales y planes de suscripción).';
            btnSubmit.textContent = 'CREAR CUENTA GRATIS';
            if (toggleText) toggleText.textContent = '¿Ya tienes una cuenta?';
            if (btnToggle) btnToggle.textContent = 'Inicia sesión aquí';

            groupUsername.classList.remove('hidden');
            groupConfirmPassword.classList.remove('hidden');
            groupTerms.classList.remove('hidden');

            inputUsername.setAttribute('required', 'required');
            inputConfirmPassword.setAttribute('required', 'required');
        }
        
        setTimeout(() => inputEmail.focus(), 50);
    }

    function openModal() {
        if (!initialized) init();
        if (!modal) return;
        previousFocus = typeof HTMLElement === 'function' && document.activeElement instanceof HTMLElement ? document.activeElement : null;
        setMode(true); // Empezar por defecto en Login
        modal.classList.remove('hidden');
    }

    function openRegister() {
        if (!initialized) init();
        if (!modal) return;
        previousFocus = typeof HTMLElement === 'function' && document.activeElement instanceof HTMLElement ? document.activeElement : null;
        setMode(false); // Empezar por defecto en Registro
        modal.classList.remove('hidden');
    }

    function closeModal() {
        // The router may close login before the editor has initialized AuthUi.
        const password = inputPassword || document.getElementById('auth-password');
        const confirmation = inputConfirmPassword || document.getElementById('auth-confirm-password');
        if (password) password.value = '';
        if (confirmation) confirmation.value = '';
        const targetModal = modal || document.getElementById('auth-modal');
        const wasOpen = Boolean(targetModal && !targetModal.classList.contains('hidden'));
        targetModal?.classList.add('hidden');
        if (wasOpen) {
            const focusTarget = previousFocus;
            previousFocus = null;
            focusTarget?.focus?.();
        }
    }

    function showRecovery(updating) {
        setMode(true);
        recoveryMode = updating ? 'update' : 'request';
        const description = document.getElementById('auth-recovery-description');
        description.classList.remove('hidden');
        description.textContent = updating
            ? 'Elige una nueva contraseña de al menos 8 caracteres.'
            : 'Ingresa tu correo para recibir un enlace de recuperación.';
        inputEmail.closest('.form-group').classList.toggle('hidden', updating);
        inputEmail.required = !updating;
        inputPassword.closest('.form-group').classList.toggle('hidden', !updating);
        inputPassword.required = updating;
        inputPassword.autocomplete = 'new-password';
        inputPassword.minLength = updating ? 8 : 1;
        groupConfirmPassword.classList.toggle('hidden', !updating);
        inputConfirmPassword.required = updating;
        inputConfirmPassword.autocomplete = 'new-password';
        document.getElementById('btn-forgot-password').classList.add('hidden');
        btnSubmit.textContent = updating ? 'Guardar nueva contraseña' : 'Enviar enlace';
        modal.classList.remove('hidden');
        (updating ? inputPassword : inputEmail).focus();
    }

    async function submitRecovery() {
        const updating = recoveryMode === 'update';
        if (updating && (inputPassword.value.length < 8 || inputPassword.value !== inputConfirmPassword.value)) {
            Toast.warning('Escribe la misma contraseña de al menos 8 caracteres en ambos campos.');
            return;
        }
        if (!updating && !validateEmail(inputEmail.value.trim())) {
            Toast.warning('Ingresa un correo electrónico válido.');
            return;
        }
        btnSubmit.disabled = true;
        try {
            if (updating) {
                await SupabaseClient.updateRecoveredPassword(inputPassword.value);
                Toast.success('Contraseña actualizada.');
                closeModal();
                setMode(true);
            } else {
                await SupabaseClient.requestPasswordReset(inputEmail.value.trim());
                document.getElementById('auth-recovery-description').textContent =
                    'Si el correo está registrado, recibirás un enlace. Revisa también la carpeta de spam.';
            }
        } catch (error) {
            Toast.error(error.message || 'No se pudo completar la recuperación. Inténtalo nuevamente.');
        } finally {
            btnSubmit.disabled = false;
        }
    }

    async function handleAuthSubmit(e) {
        e.preventDefault();
        if (recoveryMode) { await submitRecovery(); return; }
        const entryRoute = window.location.hash;
        
        const email = inputEmail.value.trim();
        const password = inputPassword.value;

        if (!email || !validateEmail(email)) {
            Toast.warning('Por favor ingresa un correo electrónico válido');
            return;
        }

        if (!isLoginMode && password.length < 8) {
            Toast.warning('La contraseña debe tener al menos 8 caracteres');
            return;
        }

        btnSubmit.disabled = true;

        if (isLoginMode) {
            btnSubmit.textContent = 'Iniciando sesión...';
            try {
                const result = await SupabaseClient.signIn(email, password);
                if (result.user) {
                    Toast.success('¡Sesión iniciada correctamente en la nube!');
                    closeModal();
                    await afterSuccessAuth(entryRoute, result.user.id);
                } else {
                    Toast.error('Credenciales incorrectas');
                }
            } catch (err) {
                Toast.error('Error al iniciar sesión: ' + err.message);
            } finally {
                btnSubmit.disabled = false;
                btnSubmit.textContent = 'Iniciar Sesión';
            }
        } else {
            // Modo Registro
            const username = inputUsername.value.trim();
            const confirmPassword = inputConfirmPassword.value;
            const acceptedTerms = checkboxTerms.checked;

            if (username.length < 3) {
                Toast.warning('El apodo debe tener al menos 3 caracteres');
                btnSubmit.disabled = false;
                return;
            }

            if (/\s/.test(username)) {
                Toast.warning('El apodo no puede tener espacios. Usa guiones (ej. mi-apodo)');
                btnSubmit.disabled = false;
                return;
            }

            if (password !== confirmPassword) {
                Toast.warning('Las contraseñas no coinciden');
                btnSubmit.disabled = false;
                return;
            }

            if (!acceptedTerms) {
                Toast.warning('Debes aceptar los Términos y Condiciones');
                btnSubmit.disabled = false;
                return;
            }

            btnSubmit.textContent = 'Creando cuenta...';
            try {
                const result = await SupabaseClient.signUp(email, password, username);
                if (result.user) {
                    Toast.success('¡Cuenta creada con éxito!');
                    
                    // Auto-login instantáneo si confirmación de correo está apagada
                    try {
                        const loginResult = await SupabaseClient.signIn(email, password);
                        if (loginResult.user) {
                            Toast.success('¡Sesión iniciada automáticamente!');
                            closeModal();
                            await afterSuccessAuth(entryRoute, loginResult.user.id);
                        } else {
                            setMode(true);
                        }
                    } catch (loginErr) {
                        Toast.info('Por favor inicia sesión con tu nueva cuenta');
                        setMode(true);
                    }
                } else {
                    Toast.error('No se pudo registrar la cuenta');
                }
            } catch (err) {
                Toast.error('Error al registrar cuenta: ' + err.message);
            } finally {
                btnSubmit.disabled = false;
                btnSubmit.textContent = 'Crear Cuenta';
            }
        }
    }

    async function afterSuccessAuth(entryRoute, userId) {
        // Ejecutar sincronización de sesiones locales a la nube
        if (window.StorageManager && typeof window.StorageManager.syncSessions === 'function') {
            await window.StorageManager.syncSessions();
        }
        if (window.SupabaseClient.getSessionUserSync()?.id !== userId) return;
        
        // Recargar cabecera y lista
        await checkSessionState();
        if (window.SupabaseClient.getSessionUserSync()?.id !== userId) return;
        const currentRoute = window.location.hash;
        const editorActive = /^#\/(?:app|editor|sessions\/new|sessions\/[^/]+\/edit)$/.test(currentRoute);
        
        // Disparar recarga de sesiones en la UI principal
        if (window.appReloadSessions) {
            window.appReloadSessions({preserveEditor:editorActive});
        }

        // Después del acceso, presentar el centro de trabajo antes del editor.
        if (!editorActive && currentRoute === entryRoute && window.LandingRouter && typeof window.LandingRouter.showHome === 'function') {
            window.LandingRouter.showHome(true);
        }
    }

    function formatDisplayName(user, profile) {
        if (!user) return 'Docente';
        if (profile && profile.docente && profile.docente.trim()) {
            return profile.docente.trim();
        }
        const meta = user.user_metadata || {};
        if (meta.docente && String(meta.docente).trim()) {
            return String(meta.docente).trim();
        }
        if (meta.full_name && String(meta.full_name).trim()) {
            return String(meta.full_name).trim();
        }
        if (meta.username && String(meta.username).trim()) {
            const raw = String(meta.username).trim();
            return raw.split(/[._-]/)
                .filter(Boolean)
                .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
                .join(' ');
        }
        if (profile && profile.username && profile.username.trim()) {
            const raw = String(profile.username).trim();
            return raw.split(/[._-]/)
                .filter(Boolean)
                .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
                .join(' ');
        }
        if (user.email) {
            const prefix = user.email.split('@')[0];
            return prefix.charAt(0).toUpperCase() + prefix.slice(1);
        }
        return 'Docente';
    }

    function getInitials(name) {
        if (!name) return 'D';
        const clean = name.replace(/^Prof\.\s*/i, '').trim();
        const parts = clean.split(/\s+/).filter(Boolean);
        if (parts.length >= 2) {
            return (parts[0][0] + parts[1][0]).toUpperCase();
        }
        return clean.slice(0, 2).toUpperCase();
    }

    async function checkSessionState(existingUser = null) {
        const requestId = ++sessionStateRequest;
        const user = existingUser || window.SupabaseClient?.getSessionUserSync?.() || await SupabaseClient.getCurrentUser();
        if (requestId !== sessionStateRequest) return;
        
        bindGlobalAccountActions();
        if (user) {
            const accountChanged = currentUser?.id !== user.id;
            currentUser = user;
            if (accountChanged) {
                currentRole = 'user';
                currentProfile = null;
                currentIsAdmin = false;
            }
            // Renderizar inmediatamente la identidad con la información local sin esperar la red
            const earlyFormattedName = formatDisplayName(user, currentProfile);
            currentDisplayName = earlyFormattedName;
            currentInitials = getInitials(earlyFormattedName);
            const emailTitle = user.email || '';
            syncAccountDomVisibility(true, currentIsAdmin);
            if (accountChanged) emitAuthState();

            const headerBadge = document.getElementById('header-user-badge');
            const headerAvatar = document.getElementById('header-user-avatar');
            const headerName = document.getElementById('header-user-name');
            const homeNavButton = document.getElementById('btn-home-nav');
            if (headerBadge) {
                headerBadge.hidden = false;
                if (headerAvatar) headerAvatar.textContent = currentInitials;
                if (headerName) {
                    headerName.textContent = earlyFormattedName;
                    headerName.title = emailTitle;
                }
            }
            if (homeNavButton) homeNavButton.hidden = false;

            // Hidratar rol y perfil en segundo plano
            const [role, profile] = await Promise.all([
                SupabaseClient.getUserRole(user.id).catch(() => 'user'),
                (SupabaseClient.getUserProfile ? SupabaseClient.getUserProfile(user).catch(() => null) : null)
            ]);
            if (requestId !== sessionStateRequest) return;
            const isAdmin = role === 'superadmin' || role === 'admin';
            currentRole = role || 'user';
            currentProfile = profile || null;
            currentIsAdmin = isAdmin;
            const formattedName = formatDisplayName(user, profile);
            currentDisplayName = formattedName;
            currentInitials = getInitials(formattedName);
            syncAccountDomVisibility(true, isAdmin);
            emitAuthState();

            // Actualizar Badge en la parte superior izquierda con el perfil final
            if (headerBadge) {
                headerBadge.hidden = false;
                if (headerAvatar) headerAvatar.textContent = currentInitials;
                if (headerName) {
                    headerName.textContent = formattedName;
                    headerName.title = emailTitle;
                }
            }
            if (homeNavButton) homeNavButton.hidden = false;

            window.SpaceLabReactUI?.auth({signedIn: true, isAdmin, onLogin: openModal, onLogout: logout});

        } else {
            currentUser = null;
            currentRole = 'user';
            currentProfile = null;
            currentIsAdmin = false;
            currentDisplayName = 'Docente';
            currentInitials = 'D';
            syncAccountDomVisibility(false, false);
            emitAuthState();

            const headerBadge = document.getElementById('header-user-badge');
            const homeNavButton = document.getElementById('btn-home-nav');
            if (headerBadge) headerBadge.hidden = true;
            if (homeNavButton) homeNavButton.hidden = true;

            window.SpaceLabReactUI?.auth({signedIn: false, isAdmin: false, onLogin: openModal});
        }
    }

    // utilidades sencillas
    function validateEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function escapeHTML(value) {
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function truncateEmail(email) {
        if (email.length <= 18) return email;
        const [user, domain] = email.split('@');
        if (user.length > 8) {
            return user.slice(0, 6) + '...' + '@' + domain;
        }
        return email;
    }

    function openTermsModal() {
        if (!initialized) init();
        if (termsModal) termsModal.classList.remove('hidden');
    }

    return {
        init,
        openModal,
        openRegister,
        openTermsModal,
        openProfileModal,
        applyProfileUpdate,
        getAccountState,
        logout,
        closeModal,
        checkSessionState
    };
})();

window.AuthUI = window.AuthUi;
