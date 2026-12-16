/** Small read-only AI credit indicator. PostgreSQL remains the source of truth. */
window.SpaceLabAiCreditUi = (() => {
    'use strict';

    let initialized = false;
    let currentPlanCode = null;
    let refreshVersion = 0;

    const PLAN_LABELS = {
        free: 'Gratuito',
        beta_teacher: 'Docente Beta',
        teacher: 'Docente Plus',
        pro: 'Docente Pro'
    };

    function emitCreditsRendered(balance, planDisplay, planCode) {
        if (typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
            window.dispatchEvent(new CustomEvent('spacelab:credits-rendered', {
                detail: { balance, planDisplay, planCode }
            }));
        }
    }

    function render(wallet, planCode) {
        const indicator = document.getElementById('ai-credit-indicator');
        const headerCredits = document.getElementById('header-user-credits');
        const headerPlan = document.getElementById('header-user-plan');

        if (planCode !== undefined) currentPlanCode = planCode;
        const planDisplay = PLAN_LABELS[currentPlanCode] || 'Plan docente';
        if (headerPlan) headerPlan.textContent = planDisplay;

        const indicatorText = document.getElementById('ai-credit-indicator-text');
        if (!wallet) {
            if (indicator) {
                indicator.hidden = true;
                if (indicatorText) indicatorText.textContent = '-- créditos';
                else indicator.textContent = 'IA · -- créditos';
            }
            if (headerCredits) {
                headerCredits.innerHTML = '-- créditos IA';
            }
            emitCreditsRendered(null, planDisplay, currentPlanCode);
            return;
        }

        const balance = Number(wallet.balance) || 0;

        if (indicator) {
            indicator.hidden = false;
            if (indicatorText) indicatorText.textContent = `${balance} créditos`;
            else indicator.textContent = `IA · ${balance} créditos`;
            indicator.title = `Plan ${planDisplay} · ${balance} créditos disponibles`;
        }
        if (headerCredits) {
            headerCredits.innerHTML = `<strong>${balance}</strong> créditos IA disponibles`;
            headerCredits.parentElement.title = `Plan ${planDisplay} · ${balance} créditos disponibles`;
        }
        emitCreditsRendered(balance, planDisplay, currentPlanCode);
    }

    async function refresh() {
        const version = ++refreshVersion;
        if (!window.SupabaseClient?.getAiCreditBalance) return render(null, null);
        try {
            const [wallet, commercialPlan] = await Promise.all([
                window.SupabaseClient.getAiCreditBalance().catch(error => {
                    console.warn('[AI Credits] No se pudo consultar el saldo:', error);
                    return null;
                }),
                (window.SupabaseClient.getCommercialPlan?.(true) ?? Promise.resolve(null)).catch(error => {
                    console.warn('[AI Credits] No se pudo consultar el plan comercial:', error);
                    return null;
                })
            ]);
            if (version !== refreshVersion) return;
            render(wallet, commercialPlan);
        } catch (error) {
            if (version !== refreshVersion) return;
            console.warn('[AI Credits] No se pudo actualizar el resumen:', error);
            render(null, null);
        }
    }

    function init() {
        if (initialized) return;
        initialized = true;
        window.addEventListener('spacelab:aicredits', event => render(event.detail));
        window.SupabaseClient?.client?.auth?.onAuthStateChange?.(() => {
            // Auth holds its session lock while notifying listeners. Defer API
            // calls and return synchronously so reload/sign-out cannot deadlock.
            refreshVersion += 1;
            render(null, null);
            setTimeout(() => { void refresh(); }, 0);
        });
        refresh();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
        init();
    }

    return { init, refresh, render };
})();
