import {Moon, Sun} from 'lucide-react';

export function ThemeToggle() {
    return <button className="btn btn-ghost theme-toggle" type="button" data-theme-toggle="" aria-label="Cambiar tema">
        <Moon className="theme-toggle-moon" size={19} aria-hidden="true"/>
        <Sun className="theme-toggle-sun" size={19} aria-hidden="true"/>
    </button>;
}
