/* Shared interaction behavior for the application shell. */
;(function () {
    'use strict';

    function initCommandMenus() {
        const closeMenus = (except = null) => {
            document.querySelectorAll('details.command-menu[open]').forEach(menu => {
                if (menu !== except) menu.open = false;
            });
        };
        document.addEventListener('toggle', event => {
            const menu = event.target;
            if (menu instanceof HTMLDetailsElement && menu.matches('details.command-menu') && menu.open) {
                closeMenus(menu);
            }
        }, true);

        document.addEventListener('click', event => {
            const menu = event.target.closest('details.command-menu');
            if (!menu) {
                closeMenus();
                return;
            }
            const action = event.target.closest('.command-menu-panel :is(button, a[href])');
            if (!action) return;
            if (document.activeElement === action) menu.querySelector('summary')?.focus();
            menu.open = false;
        });

        document.addEventListener('keydown', event => {
            if (event.key !== 'Escape') return;
            const menu = document.activeElement?.closest('details.command-menu[open]');
            if (!menu) return;
            event.preventDefault();
            menu.open = false;
            menu.querySelector('summary')?.focus();
        }, true);
    }

    function initDesignPopover() {
        const popover = document.getElementById('design-a4-popover');
        const fields = document.getElementById('design-a4-fields');
        const content = document.getElementById('design-a4-popover-content');
        if (!popover || !fields || !content) return;

        const placeholder = document.createComment('Controles de diseño A4');
        popover.addEventListener('beforetoggle', event => {
            if (event.newState === 'open') {
                fields.before(placeholder);
                content.append(fields);
            } else if (placeholder.isConnected) {
                if (fields.parentElement === content) placeholder.replaceWith(fields);
                else placeholder.remove();
            }
        });

        window.addEventListener('spacelab:view-changed', () => popover.hidePopover?.());
    }

    function init() {
        initCommandMenus();
        initDesignPopover();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, {once: true});
    } else {
        init();
    }
})();
