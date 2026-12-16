import type {CSSProperties} from 'react';
import {LogoGallery} from './LogoGallery';
import {RefineText} from './RefineText';
import {SessionLibraryDialog} from './SessionLibraryDialog';

export function EditorOverlays() {
    return <>
{" "}
{"\n"}
<div id="chatbot-container" className="chatbot-container no-print">
{"\n"}
<div id="cosmito-speech" className="cosmito-speech hidden" role="status" aria-live="polite">
    <div className="cosmito-speech-header">
        <span className="cosmito-speech-name">Cosmito</span>
        <button type="button" id="cosmito-speech-close" className="cosmito-speech-close" aria-label="Cerrar mensaje de Cosmito">
            <svg className="ui-icon" aria-hidden="true"><use href="#icon-close"></use></svg>
        </button>
    </div>
    <p id="cosmito-speech-text" className="cosmito-speech-text"></p>
    <div id="cosmito-speech-actions" className="cosmito-speech-actions hidden">
        <button type="button" id="cosmito-speech-cta" className="btn btn-primary btn-sm cosmito-speech-cta"></button>
    </div>
</div>
{"\n"}
{"\n"}
<button type="button" id="chatbot-bubble" className="chatbot-bubble chatbot-mascot-btn" title="Preguntar a Cosmito" aria-label="Preguntar a Cosmito" aria-expanded="false" aria-controls="chatbot-window">
{"\n"}
<span className="chatbot-mascot-hint" aria-hidden="true">Cosmito</span>
{"\n"}
<svg className="chatbot-mascot-svg" viewBox="0 0 64 80" width="82" height="94" fill="none" aria-hidden="true">
    <defs>
        <radialGradient id="cosmito-head-grad" cx="42%" cy="26%" r="72%">
            <stop offset="0%" stopColor="#A8CCFF"/>
            <stop offset="48%" stopColor="#5E8EFF"/>
            <stop offset="100%" stopColor="#2E56D6"/>
        </radialGradient>
        <radialGradient id="cosmito-body-grad" cx="42%" cy="24%" r="76%">
            <stop offset="0%" stopColor="#86B1FF"/>
            <stop offset="52%" stopColor="#4C7CF3"/>
            <stop offset="100%" stopColor="#294BC0"/>
        </radialGradient>
        <linearGradient id="cosmito-visor-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1E2E5E"/>
            <stop offset="100%" stopColor="#0D1532"/>
        </linearGradient>
        <clipPath id="cosmito-visor-clip">
            <rect x="17" y="19.5" width="30" height="19.5" rx="7"/>
        </clipPath>
    </defs>
    <ellipse className="mascot-shadow" cx="32" cy="74.5" rx="15" ry="3.6" fill="#0F172A"/>
    <g className="mascot-float">
        <g className="mascot-action">
            <g className="mascot-fx-zzz" aria-hidden="true">
                <path d="M47 9h5l-5 5h5" stroke="#76F3FF" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M54 3h4l-4 4h4" stroke="#9EC0FF" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
            </g>
            <g className="mascot-fx-sparkles" aria-hidden="true">
                <path className="mascot-sparkle-1" d="M10 8l1.3 3.1 3.1 1.3-3.1 1.3L10 16.8l-1.3-3.1-3.1-1.3 3.1-1.3z" fill="#76F3FF"/>
                <path className="mascot-sparkle-2" d="M54 6l1.4 3.4 3.4 1.4-3.4 1.4L54 15.6l-1.4-3.4-3.4-1.4 3.4-1.4z" fill="#FDE047"/>
                <path className="mascot-sparkle-3" d="M57 24l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1z" fill="#76F3FF"/>
            </g>
            <g className="mascot-torso-group">
                <g className="mascot-arm-left-wrap">
                    <path className="mascot-arm-left" d="M18 46.5c-4.5 1-7.2 4.4-6.2 7.4.8 2.4 3.5 3.1 6.1 1.6 1.5-.9 2.4-2.5 2.7-4.5" fill="url(#cosmito-body-grad)" stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/>
                </g>
                <g className="mascot-arm-right">
                    <path d="M46 46.5c4.5 1 7.2 4.4 6.2 7.4-.8 2.4-3.5 3.1-6.1 1.6-1.5-.9-2.4-2.5-2.7-4.5" fill="url(#cosmito-body-grad)" stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/>
                </g>
                <g className="mascot-legs">
                    <path className="mascot-leg-left" d="M22 54.5v9.2c0 2.7 2 4.6 4.6 4.6s4.4-1.8 4.4-4.6v-7.5" fill="url(#cosmito-body-grad)" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                    <path className="mascot-leg-right" d="M33 56.2v7.5c0 2.8 1.9 4.6 4.4 4.6s4.6-1.9 4.6-4.6v-9.2" fill="url(#cosmito-body-grad)" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M24.6 64.6h3.4M36 64.6h3.4" stroke="#B6D3FF" strokeWidth="1.6" strokeLinecap="round" opacity="0.82"/>
                </g>
                <rect x="20.5" y="42" width="23" height="16.5" rx="7.5" fill="url(#cosmito-body-grad)" stroke="#0F172A" strokeWidth="2.4"/>
                <ellipse cx="32" cy="43.5" rx="10" ry="2.6" fill="#172A6B" opacity="0.45"/>
                <path d="M24 46.8c2.2-1.6 6-2.2 10-1.8" stroke="#B6D3FF" strokeWidth="1.8" strokeLinecap="round" opacity="0.72"/>
                <g className="mascot-chest">
                    <g className="mascot-chest-prompt">
                        <path d="M27.5 48.2l3.8 2.6-3.8 2.6M34.2 53.2h4.2" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
                    </g>
                    <g className="mascot-chest-heart">
                        <path d="M32 54.4s-4.4-2.6-4.4-5.2a2.4 2.4 0 0 1 4.4-1.3 2.4 2.4 0 0 1 4.4 1.3c0 2.6-4.4 5.2-4.4 5.2z" fill="#FF9ED2"/>
                    </g>
                    <g className="mascot-chest-spark">
                        <path d="M32 46.8l1.2 2.8 2.8 1.2-2.8 1.2-1.2 2.8-1.2-2.8-2.8-1.2 2.8-1.2z" fill="#FDE047"/>
                    </g>
                </g>
            </g>
            <g className="mascot-head">
                <g className="mascot-cloud-back">
                    <path d="M18.2 41.2c-5.6-.8-9.2-5.4-8.4-10.8.5-3.4 2.7-6.1 5.7-7.4-.4-5.9 3.7-11.2 9.7-11.9 2.3-.3 4.5.2 6.5 1.3 2.5-3.2 6.7-4.9 11-4.1 5.6 1 9.5 5.9 9.2 11.4 3.4 1.6 5.6 5 5.4 9-.3 5.7-5 10.6-10.8 11.4l-28.3 1.1z" fill="url(#cosmito-head-grad)" stroke="#0F172A" strokeWidth="2.4" strokeLinejoin="round"/>
                    <ellipse cx="26" cy="17.5" rx="7" ry="4.4" fill="#CBE0FF" opacity="0.52"/>
                    <ellipse cx="42" cy="16.5" rx="6.2" ry="3.8" fill="#CBE0FF" opacity="0.45"/>
                    <path d="M19.8 18.4c1.3-3.1 4.1-5.1 7.4-5.3M32.4 11.9c3.2-1.4 6.8-1 9.5 1" stroke="#DCEBFF" strokeWidth="2.4" strokeLinecap="round" opacity="0.82"/>
                </g>
                <g className="mascot-visor">
                    <rect x="17" y="19.5" width="30" height="19.5" rx="7" fill="url(#cosmito-visor-grad)" stroke="#0F172A" strokeWidth="2.4"/>
                    <path d="M21 22.2h16" stroke="#6488D8" strokeWidth="1.4" strokeLinecap="round" opacity="0.42"/>
                    <g clipPath="url(#cosmito-visor-clip)">
                        <g className="mascot-gaze">
                            <g className="mascot-eyes-idle">
                                <rect x="24.2" y="25.8" width="4.4" height="6.8" rx="2.2" fill="#76F3FF"/>
                                <rect x="35.4" y="25.8" width="4.4" height="6.8" rx="2.2" fill="#76F3FF"/>
                                <circle cx="25.6" cy="27.4" r="1" fill="#E0FDFF"/>
                                <circle cx="36.8" cy="27.4" r="1" fill="#E0FDFF"/>
                            </g>
                            <g className="mascot-eyes-happy">
                                <ellipse className="mascot-blush" cx="22.5" cy="33.2" rx="2.4" ry="1.3" fill="#FF8EC7" opacity="0.82"/>
                                <ellipse className="mascot-blush" cx="41.5" cy="33.2" rx="2.4" ry="1.3" fill="#FF8EC7" opacity="0.82"/>
                                <path d="M23.5 30.2c1.2-2.8 4.4-2.8 5.6 0" stroke="#76F3FF" strokeWidth="2.6" strokeLinecap="round"/>
                                <path d="M34.9 30.2c1.2-2.8 4.4-2.8 5.6 0" stroke="#76F3FF" strokeWidth="2.6" strokeLinecap="round"/>
                            </g>
                            <g className="mascot-eyes-wink">
                                <ellipse className="mascot-blush" cx="22.5" cy="33.2" rx="2.4" ry="1.3" fill="#FF8EC7" opacity="0.72"/>
                                <ellipse className="mascot-blush" cx="41.5" cy="33.2" rx="2.4" ry="1.3" fill="#FF8EC7" opacity="0.72"/>
                                <rect x="24.2" y="25.8" width="4.4" height="6.8" rx="2.2" fill="#76F3FF"/>
                                <circle cx="25.6" cy="27.4" r="1" fill="#E0FDFF"/>
                                <path d="M34.5 29.8c1.3-2.5 4.4-2.5 5.7 0" stroke="#76F3FF" strokeWidth="2.6" strokeLinecap="round"/>
                            </g>
                            <g className="mascot-eyes-sleepy">
                                <path d="M23.6 29.4c1.2 2.2 4.2 2.2 5.4 0" stroke="#76F3FF" strokeWidth="2.3" strokeLinecap="round" opacity="0.82"/>
                                <path d="M35 29.4c1.2 2.2 4.2 2.2 5.4 0" stroke="#76F3FF" strokeWidth="2.3" strokeLinecap="round" opacity="0.82"/>
                            </g>
                            <g className="mascot-eyes-surprised">
                                <circle cx="26.4" cy="29.2" r="3.4" fill="#76F3FF"/>
                                <circle cx="37.6" cy="29.2" r="3.4" fill="#76F3FF"/>
                                <circle cx="27.4" cy="28" r="1.2" fill="#FFFFFF"/>
                                <circle cx="38.6" cy="28" r="1.2" fill="#FFFFFF"/>
                            </g>
                            <g className="mascot-eyes-tickled">
                                <ellipse className="mascot-blush" cx="22.5" cy="33.2" rx="2.6" ry="1.4" fill="#FF8EC7" opacity="0.95"/>
                                <ellipse className="mascot-blush" cx="41.5" cy="33.2" rx="2.6" ry="1.4" fill="#FF8EC7" opacity="0.95"/>
                                <path d="M23.8 26.8l4.4 2.4-4.4 2.4" stroke="#76F3FF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                                <path d="M40.2 26.8l-4.4 2.4 4.4 2.4" stroke="#76F3FF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                            </g>
                            <g className="mascot-eyes-thinking">
                                <circle className="thinking-dot-1" cx="24.5" cy="29.2" r="2.1" fill="#76F3FF"/>
                                <circle className="thinking-dot-2" cx="32" cy="29.2" r="2.1" fill="#76F3FF"/>
                                <circle className="thinking-dot-3" cx="39.5" cy="29.2" r="2.1" fill="#76F3FF"/>
                            </g>
                        </g>
                    </g>
                </g>
            </g>
        </g>
    </g>
</svg>
{"\n"}
</button>
{"\n"}
{"\n"}
<div id="chatbot-window" className="chatbot-window glass-card hidden">
{"\n"}
<div className="chatbot-header">
{"\n"}
<div className="chatbot-header-info">
{"\n"}
<span className="chatbot-header-avatar" aria-hidden="true">
    <svg viewBox="0 0 40 36" width="28" height="26" fill="none">
        <path d="M8.5 30.5c-4-.6-6.6-4-6-8 .4-2.5 2-4.4 4.2-5.4-.3-4.3 2.7-8.2 7.1-8.7 1.7-.2 3.3.2 4.8 1 1.8-2.4 4.9-3.6 8.1-3 4.1.7 7 4.3 6.7 8.4 2.5 1.2 4.1 3.7 4 6.6-.2 4.2-3.7 7.8-8 8.4l-20.9.7z" fill="#5B8BFF" stroke="#0F172A" strokeWidth="2.2" strokeLinejoin="round"/>
        <rect x="9.5" y="13.5" width="21" height="13.5" rx="5" fill="#131F42" stroke="#0F172A" strokeWidth="2"/>
        <path d="M14.5 20.6c.8-1.9 2.9-1.9 3.7 0M21.8 20.6c.8-1.9 2.9-1.9 3.7 0" stroke="#76F3FF" strokeWidth="2.2" strokeLinecap="round"/>
    </svg>
    <span className="chatbot-dot"></span>
</span>
{"\n"}
<div>
{"\n"}
<h4 className="chatbot-title">
{"Cosmito"}
</h4>
{"\n"}
<span className="chatbot-subtitle">
{"Copiloto pedagógico de Space Lab"}
</span>
{"\n"}
</div>
{"\n"}
</div>
{"\n"}
<button type="button" id="btn-close-chatbot" className="btn-close-chat" aria-label="Cerrar copiloto">
<svg className="ui-icon" aria-hidden="true">
<use href="#icon-close">

</use>
</svg>
</button>
{"\n"}
</div>
{"\n"}
<div id="chatbot-messages" className="chatbot-messages">
{"\n"}
<div className="chat-message bot">
{"\n"}
<div className="message-bubble">
{"\n                        ¡Hola! Soy Cosmito, tu copiloto pedagógico de Space Lab. ¿En qué puedo ayudarte hoy con tus sesiones o\n                        el Currículo Nacional?\n                    "}
</div>
{"\n"}
</div>
{"\n"}
</div>
{"\n"}
<div className="chatbot-input-container">
{"\n"}
<input type="text" id="chatbot-input" placeholder="Pregunta algo sobre tu sesión..." autoComplete="off"/>
{"\n"}
<button type="button" id="btn-send-chat" className="btn btn-accent btn-icon-only" aria-label="Enviar mensaje al copiloto">
{"\n"}
<svg className="ui-icon" aria-hidden="true">
<use href="#icon-arrow-right">

</use>
</svg>
{"\n"}
</button>
{"\n"}
</div>
{"\n"}
</div>
{"\n"}
</div>
{"\n"}
<SessionLibraryDialog/>
{"\n"}
{"\n"}
<div id="logo-editor-popover" className="logo-editor-popover hidden no-print" style={{"position": "absolute", "display": "none"} as CSSProperties}>
{"\n"}
<div className="popover-header" style={{"display": "flex", "justifyContent": "space-between", "alignItems": "center", "borderBottom": "1px solid var(--color-border)", "paddingBottom": "8px"} as CSSProperties}>
{"\n"}
<h4 style={{"margin": "0", "fontSize": "0.9rem", "color": "var(--color-foreground)", "fontWeight": "600"} as CSSProperties}>
<svg className="ui-icon" aria-hidden="true">
<use href="#icon-image">

</use>
</svg>
{" Ajustes de Logo"}
</h4>
{"\n"}
<button type="button" id="logo-editor-close" className="popover-close-btn" aria-label="Cerrar" style={{"background": "none", "border": "none", "color": "var(--color-muted-foreground)", "cursor": "pointer", "padding": "0", "lineHeight": "1"} as CSSProperties}>
<svg className="ui-icon" aria-hidden="true">
<use href="#icon-close">

</use>
</svg>
</button>
{"\n"}
</div>
{"\n"}
<div className="popover-body" style={{"padding": "12px 0 0 0", "display": "flex", "flexDirection": "column", "gap": "12px"} as CSSProperties}>
{"\n"}
{"\n"}
<div className="popover-action-row" style={{"display": "flex", "gap": "6px", "flexWrap": "wrap"} as CSSProperties}>
{"\n"}
<button type="button" id="logo-editor-gallery-trigger" className="btn btn-ghost btn-sm" style={{"flex": "1.5", "fontSize": "0.75rem", "padding": "4px 8px !important", "minWidth": "100px"} as CSSProperties}>
<svg className="ui-icon" aria-hidden="true">
<use href="#icon-image">

</use>
</svg>
{" Galería / Subir"}
</button>
{"\n"}
<button type="button" id="logo-editor-swap" className="btn btn-ghost btn-sm" style={{"flex": "1", "fontSize": "0.75rem", "padding": "4px 8px !important"} as CSSProperties} title="Mover la posición del logo en la lista">
<svg className="ui-icon" aria-hidden="true">
<use href="#icon-refresh">

</use>
</svg>
{" Mover"}
</button>
{"\n"}
<button type="button" id="logo-editor-delete" className="btn btn-danger-ghost btn-sm" style={{"flex": "1", "fontSize": "0.75rem", "padding": "4px 8px !important", "color": "var(--color-destructive)", "borderColor": "rgba(239, 68, 68, 0.2)"} as CSSProperties}>
<svg className="ui-icon" aria-hidden="true">
<use href="#icon-trash">

</use>
</svg>
{" Quitar"}
</button>
{"\n"}
</div>
{"\n"}
{"\n"}
<div className="popover-control-group" style={{"display": "flex", "flexDirection": "column", "gap": "4px"} as CSSProperties}>
{"\n"}
<div style={{"display": "flex", "justifyContent": "space-between", "fontSize": "0.75rem", "color": "var(--color-muted-foreground)"} as CSSProperties}>
{"\n"}
<span>
{"Ancho:"}
</span>
{"\n"}
<span id="logo-editor-width-val" style={{"fontWeight": "600", "color": "var(--color-primary)"} as CSSProperties}>
{"65px"}
</span>
{"\n"}
</div>
{"\n"}
<input type="range" id="logo-editor-width-slider" min="30" max="200" defaultValue="65" style={{"width": "100%", "height": "4px", "borderRadius": "2px", "accentColor": "var(--color-primary)", "cursor": "pointer"} as CSSProperties}/>
{"\n"}
</div>
{"\n"}
{"\n"}
<div style={{"display": "flex", "alignItems": "center", "gap": "6px", "cursor": "pointer"} as CSSProperties}>
{"\n"}
<input type="checkbox" id="logo-editor-aspect-ratio" defaultChecked={true} style={{"width": "14px", "height": "14px", "cursor": "pointer", "accentColor": "var(--color-primary)"} as CSSProperties}/>
{"\n"}
<label htmlFor="logo-editor-aspect-ratio" style={{"fontSize": "0.75rem", "color": "var(--color-muted-foreground)", "cursor": "pointer", "userSelect": "none"} as CSSProperties}>
{"Mantener proporción (alto auto)"}
</label>
{"\n"}
</div>
{"\n"}
{"\n"}
<div id="logo-editor-height-container" className="popover-control-group hidden" style={{"display": "none", "flexDirection": "column", "gap": "4px"} as CSSProperties}>
{"\n"}
<div style={{"display": "flex", "justifyContent": "space-between", "fontSize": "0.75rem", "color": "var(--color-muted-foreground)"} as CSSProperties}>
{"\n"}
<span>
{"Alto:"}
</span>
{"\n"}
<span id="logo-editor-height-val" style={{"fontWeight": "600", "color": "var(--color-primary)"} as CSSProperties}>
{"65px"}
</span>
{"\n"}
</div>
{"\n"}
<input type="range" id="logo-editor-height-slider" min="30" max="200" defaultValue="65" style={{"width": "100%", "height": "4px", "borderRadius": "2px", "accentColor": "var(--color-primary)", "cursor": "pointer"} as CSSProperties}/>
{"\n"}
</div>
{"\n"}
{"\n"}
<div id="logo-editor-fit-container" className="popover-control-group hidden" style={{"display": "none", "flexDirection": "column", "gap": "4px"} as CSSProperties}>
{"\n"}
<span style={{"fontSize": "0.75rem", "color": "var(--color-muted-foreground)"} as CSSProperties}>
{"Ajuste de imagen:"}
</span>
{"\n"}
<div className="fit-btn-group" style={{"display": "flex", "gap": "4px"} as CSSProperties}>
{"\n"}
<button type="button" className="btn btn-ghost btn-xs btn-fit active" data-fit="contain" style={{"flex": "1", "fontSize": "0.65rem", "padding": "2px 4px !important"} as CSSProperties}>
{"Ajustar"}
</button>
{"\n"}
<button type="button" className="btn btn-ghost btn-xs btn-fit" data-fit="cover" style={{"flex": "1", "fontSize": "0.65rem", "padding": "2px 4px !important"} as CSSProperties}>
{"Recortar"}
</button>
{"\n"}
<button type="button" className="btn btn-ghost btn-xs btn-fit" data-fit="fill" style={{"flex": "1", "fontSize": "0.65rem", "padding": "2px 4px !important"} as CSSProperties}>
{"Estirar"}
</button>
{"\n"}
</div>
{"\n"}
</div>
{"\n"}
{"\n"}
<div style={{"borderTop": "1px solid var(--color-border)", "paddingTop": "10px", "marginTop": "2px"} as CSSProperties}>
{"\n"}
<button type="button" id="logo-editor-reset" className="btn btn-ghost btn-full" style={{"fontSize": "0.75rem", "padding": "6px 12px", "height": "auto"} as CSSProperties}>
{"Restablecer valores"}
</button>
{"\n"}
</div>
{"\n"}
</div>
{"\n"}
</div>
{"\n"}
<RefineText/>
{"\n"}
<LogoGallery/>
{"\n"}
{"\n"}
<div id="editor-context-menu" className="editor-context-menu hidden no-print" style={{"position": "absolute", "display": "none", "zIndex": "10000"} as CSSProperties}>
{"\n"}
<ul className="context-menu-list">
{"\n"}
<li id="menu-item-bold" className="context-menu-item">
<strong>
{"Negrita"}
</strong>
{" "}
<span className="shortcut">
{"Ctrl+B"}
</span>
</li>
{"\n"}
<li id="menu-item-italic" className="context-menu-item">
<em>
{"Cursiva"}
</em>
{" "}
<span className="shortcut">
{"Ctrl+I"}
</span>
</li>
{"\n"}
<li id="menu-item-underline" className="context-menu-item">
<span style={{"textDecoration": "underline"} as CSSProperties}>
{"Subrayado"}
</span>
{" "}
<span className="shortcut">
{"Ctrl+U"}
</span>
</li>
{"\n"}
<li className="context-menu-divider">

</li>
{"\n"}
<li id="menu-item-cut" className="context-menu-item">
{"Cortar "}
<span className="shortcut">
{"Ctrl+X"}
</span>
</li>
{"\n"}
<li id="menu-item-copy" className="context-menu-item">
{"Copiar "}
<span className="shortcut">
{"Ctrl+C"}
</span>
</li>
{"\n"}
<li id="menu-item-paste" className="context-menu-item">
{"Pegar "}
<span className="shortcut">
{"Ctrl+V"}
</span>
</li>
{"\n"}
<li className="context-menu-divider">

</li>
{"\n"}
<li id="menu-item-ai-improve" className="context-menu-item">
{"Refinar con IA"}
</li>
{"\n"}
<li id="menu-item-ai-rubrica" className="context-menu-item">
{"Rúbrica con IA"}
</li>
{"\n"}
<li id="menu-item-edit-logo" className="context-menu-item hidden">
{"Ajustes de Logo"}
</li>
{"\n"}
<li id="menu-item-swap-logos" className="context-menu-item hidden">
{"Intercambiar Lado"}
</li>
{"\n"}
</ul>
{"\n"}
</div>
{"\n"}
    </>;
}
