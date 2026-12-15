/** Modal "Mi perfil" para editar el nombre de entrada y datos predeterminados del docente. */
window.SpaceLabProfileModal = (() => {
    'use strict';

    let dialogEl = null;
    let isSaving = false;

    function getInitials(name) {
        const clean = String(name || 'D').replace(/^Prof\.\s*/i, '').trim();
        const parts = clean.split(/\s+/).filter(Boolean);
        if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
        return clean.slice(0, 2).toUpperCase() || 'D';
    }

    function ensureDialog() {
        if (dialogEl && document.body.contains(dialogEl)) return dialogEl;
        const existing = document.getElementById('profile-modal');
        if (existing) {
            dialogEl = existing;
            return dialogEl;
        }

        const dialog = document.createElement('dialog');
        dialog.id = 'profile-modal';
        dialog.className = 'profile-dialog';
        dialog.setAttribute('aria-labelledby', 'profile-modal-title');
        dialog.setAttribute('aria-describedby', 'profile-modal-desc');
        dialog.innerHTML = `
            <div class="profile-dialog-shell">
                <header class="profile-dialog-header">
                    <div class="profile-dialog-identity">
                        <span id="profile-modal-avatar" class="profile-dialog-avatar" aria-hidden="true">D</span>
                        <div>
                            <h2 id="profile-modal-title">Mi perfil</h2>
                            <p id="profile-modal-desc" class="profile-dialog-email">docente@spacelab</p>
                        </div>
                    </div>
                    <button type="button" class="btn btn-ghost profile-dialog-close" data-profile-close aria-label="Cerrar perfil">
                        <svg class="ui-icon" aria-hidden="true"><use href="#icon-close"></use></svg>
                    </button>
                </header>

                <div class="profile-dialog-meta">
                    <span id="profile-modal-plan" class="profile-meta-pill">Plan docente</span>
                    <span id="profile-modal-role" class="profile-meta-pill profile-meta-admin" hidden>
                        <svg class="ui-icon" aria-hidden="true"><use href="#icon-shield"></use></svg>
                        Administrador
                    </span>
                    <a id="profile-modal-admin-link" class="btn btn-secondary btn-sm account-admin-link" href="admin.html" hidden>
                        <svg class="ui-icon" aria-hidden="true"><use href="#icon-shield"></use></svg>
                        Abrir panel Admin
                    </a>
                </div>

                <form id="profile-modal-form" class="profile-dialog-form" novalidate>
                    <div class="profile-field">
                        <label for="profile-input-docente">Nombre de entrada / Nombre visible</label>
                        <input id="profile-input-docente" name="docente" type="text" maxlength="120" autocomplete="name" placeholder="Ej. Prof. Samuel Pablo" required>
                        <small>Se muestra en el saludo inicial, tu menú de cuenta y como docente predeterminado en nuevas sesiones.</small>
                    </div>

                    <div class="profile-field-grid">
                        <div class="profile-field">
                            <label for="profile-input-username">Usuario (opcional)</label>
                            <input id="profile-input-username" name="username" type="text" maxlength="60" autocomplete="username" placeholder="ej. samuel.pablo">
                        </div>
                        <div class="profile-field">
                            <label for="profile-input-nivel">Nivel predeterminado</label>
                            <select id="profile-input-nivel" name="nivel">
                                <option value="">Sin definir</option>
                                <option value="Inicial">Inicial</option>
                                <option value="Primaria">Primaria</option>
                                <option value="Secundaria">Secundaria</option>
                            </select>
                        </div>
                    </div>

                    <div class="profile-field">
                        <label for="profile-input-institucion">Institución Educativa (I.E.)</label>
                        <input id="profile-input-institucion" name="institucion" type="text" maxlength="160" placeholder="Ej. I.E. N.º 32004 San Pedro">
                    </div>

                    <div class="profile-field-grid">
                        <div class="profile-field">
                            <label for="profile-input-dre">DRE</label>
                            <input id="profile-input-dre" name="dre" type="text" maxlength="80" placeholder="Ej. Huánuco">
                        </div>
                        <div class="profile-field">
                            <label for="profile-input-ugel">UGEL</label>
                            <input id="profile-input-ugel" name="ugel" type="text" maxlength="80" placeholder="Ej. Huánuco">
                        </div>
                    </div>

                    <div class="profile-field">
                        <label for="profile-input-director">Director(a)</label>
                        <input id="profile-input-director" name="director" type="text" maxlength="120" placeholder="Nombre del director o directora">
                    </div>

                    <p id="profile-modal-error" class="profile-form-error" role="alert" hidden></p>

                    <footer class="profile-dialog-actions">
                        <button type="button" class="btn btn-secondary" data-profile-close>Cancelar</button>
                        <button type="submit" id="profile-modal-submit" class="btn btn-primary">
                            <svg class="ui-icon" aria-hidden="true"><use href="#icon-check"></use></svg>
                            Guardar cambios
                        </button>
                    </footer>
                </form>
            </div>
        `;

        dialog.addEventListener('click', event => {
            if (event.target === dialog || event.target.closest('[data-profile-close]')) {
                close();
            }
        });

        const docenteInput = dialog.querySelector('#profile-input-docente');
        const avatarEl = dialog.querySelector('#profile-modal-avatar');
        docenteInput?.addEventListener('input', () => {
            if (avatarEl) avatarEl.textContent = getInitials(docenteInput.value || 'D');
        });

        dialog.querySelector('#profile-modal-form')?.addEventListener('submit', handleSubmit);
        document.body.appendChild(dialog);
        dialogEl = dialog;
        return dialog;
    }

    function setError(message) {
        const el = dialogEl?.querySelector('#profile-modal-error');
        if (!el) return;
        el.textContent = message || '';
        el.hidden = !message;
    }

    async function open() {
        const user = window.SupabaseClient?.getSessionUserSync?.() || await window.SupabaseClient?.getCurrentUser?.();
        if (!user) {
            window.AuthUi?.openModal?.();
            return;
        }

        const dialog = ensureDialog();
        setError('');

        const state = window.AuthUi?.getAccountState?.() || {};
        let profile = state.profile || null;
        if (!profile && window.SupabaseClient?.getUserProfile) {
            profile = await window.SupabaseClient.getUserProfile(user).catch(() => null);
        }

        const currentName = profile?.docente || state.displayName || user.user_metadata?.docente || user.user_metadata?.full_name || '';
        const isAdmin = Boolean(state.isAdmin);
        const planText = document.getElementById('header-user-plan')?.textContent?.trim()
            || document.getElementById('home-account-plan')?.textContent?.trim()
            || 'Plan docente';

        dialog.querySelector('#profile-modal-avatar').textContent = getInitials(currentName || user.email || 'D');
        dialog.querySelector('#profile-modal-desc').textContent = user.email || '';
        dialog.querySelector('#profile-modal-plan').textContent = planText;
        dialog.querySelector('#profile-modal-role').hidden = !isAdmin;
        dialog.querySelector('#profile-modal-admin-link').hidden = !isAdmin;

        dialog.querySelector('#profile-input-docente').value = currentName;
        dialog.querySelector('#profile-input-username').value = profile?.username || user.user_metadata?.username || '';
        dialog.querySelector('#profile-input-nivel').value = profile?.nivel || '';
        dialog.querySelector('#profile-input-institucion').value = profile?.institucion || '';
        dialog.querySelector('#profile-input-dre').value = profile?.dre || '';
        dialog.querySelector('#profile-input-ugel').value = profile?.ugel || '';
        dialog.querySelector('#profile-input-director').value = profile?.director || '';

        if (typeof dialog.showModal === 'function') {
            if (!dialog.open) dialog.showModal();
        } else {
            dialog.setAttribute('open', '');
        }
        dialog.querySelector('#profile-input-docente')?.focus();
    }

    function close() {
        if (!dialogEl) return;
        if (typeof dialogEl.close === 'function' && dialogEl.open) dialogEl.close();
        else dialogEl.removeAttribute('open');
    }

    async function handleSubmit(event) {
        event.preventDefault();
        if (isSaving) return;

        const form = event.currentTarget;
        const docente = form.querySelector('#profile-input-docente').value.trim();
        if (!docente) {
            setError('Ingresa tu nombre visible para continuar.');
            form.querySelector('#profile-input-docente')?.focus();
            return;
        }

        const payload = {
            docente,
            username: form.querySelector('#profile-input-username').value.trim(),
            nivel: form.querySelector('#profile-input-nivel').value.trim(),
            institucion: form.querySelector('#profile-input-institucion').value.trim(),
            dre: form.querySelector('#profile-input-dre').value.trim(),
            ugel: form.querySelector('#profile-input-ugel').value.trim(),
            director: form.querySelector('#profile-input-director').value.trim()
        };

        const submitBtn = form.querySelector('#profile-modal-submit');
        isSaving = true;
        setError('');
        if (submitBtn) submitBtn.disabled = true;

        try {
            if (!window.SupabaseClient?.updateUserProfile) {
                throw new Error('La actualización de perfil no está disponible en este momento.');
            }
            const saved = await window.SupabaseClient.updateUserProfile(payload);
            if (saved === false) {
                throw new Error('No se pudo guardar el perfil. Verifica tu sesión e inténtalo nuevamente.');
            }
            window.AuthUi?.applyProfileUpdate?.(payload);

            const fieldMap = {
                docente: 'input-docente',
                institucion: 'input-institucion',
                dre: 'input-dre',
                ugel: 'input-ugel',
                director: 'input-director'
            };
            Object.entries(fieldMap).forEach(([key, id]) => {
                const input = document.getElementById(id);
                if (input && payload[key] && !input.value.trim()) {
                    input.value = payload[key];
                    input.dispatchEvent(new Event('input', { bubbles: true }));
                    input.dispatchEvent(new Event('change', { bubbles: true }));
                }
            });

            if (typeof Toast !== 'undefined') Toast.success('Perfil actualizado');
            close();
        } catch (error) {
            setError(error?.message || 'No se pudo guardar el perfil. Inténtalo nuevamente.');
        } finally {
            isSaving = false;
            if (submitBtn) submitBtn.disabled = false;
        }
    }

    return { open, close };
})();
