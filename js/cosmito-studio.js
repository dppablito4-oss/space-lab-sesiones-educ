/* ═══════════════════════════════════════════════════
   COSMITO STUDIO — Capas SVG, Etiqueta en Frente y Taller de Personalización
   Space Lab — Sesiones Educativas
   ═══════════════════════════════════════════════════ */

window.CosmitoStudio = (() => {
    'use strict';

    const SVG_NS = 'http://www.w3.org/2000/svg';
    const escapeAttr = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    let activeContainer = null;
    let studioModal = null;
    let studioHandlers = null;
    let activeTab = 'identity';
    let liveShipBoarded = false;
    let previousFocus = null;

    const PRESET_ICONS = Object.freeze({
        cloud: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>',
        bolt: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/></svg>',
        ufo: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="14" rx="9" ry="4"/><path d="M8 12a4 4 0 0 1 8 0"/></svg>',
        glasses: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="15" r="4"/><circle cx="18" cy="15" r="4"/><path d="M14 15a2 2 0 0 0-4 0"/><path d="M2.5 13 5 7c.7-1.3 1.4-2 3-2"/><path d="M21.5 13 19 7c-.7-1.3-1.4-2-3-2"/></svg>',
        rocket: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/></svg>',
        sparkle: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 9.5 9.5 3 12l6.5 2.5L12 21l2.5-6.5L21 12l-6.5-2.5L12 3z"/></svg>',
    });

    function svgFromMarkup(markup) {
        const wrapper = document.createElementNS(SVG_NS, 'svg');
        wrapper.innerHTML = markup.trim();
        return wrapper.firstElementChild;
    }

    function buildAddonLayers() {
        return {
            aura: `
                <g class="mascot-anger-aura" aria-hidden="true">
                    <circle cx="32" cy="36" r="31" fill="none" stroke="#38BDF8" stroke-width="1.8" stroke-dasharray="6 5" opacity="0.85"/>
                    <path d="M7 18l5 3-3 5M57 18l-5 3 3 5M9 50l4-4 3 4M55 50l-4-4-3 4" stroke="#FDE047" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </g>
            `,
            vehicleBack: `
                <g class="mascot-slot-vehicle-back" aria-hidden="true">
                    <g class="cosmito-veh-ufo">
                        <ellipse cx="32" cy="60" rx="28" ry="8.5" fill="#334155" stroke="#0F172A" stroke-width="2.2"/>
                        <path d="M12 58c4-14 36-14 40 0" fill="rgba(186,230,253,0.18)" stroke="#7DD3FC" stroke-width="1.5"/>
                    </g>
                    <g class="cosmito-veh-rocket">
                        <path d="M14 58l-7 11 11-3zM50 58l7 11-11-3z" fill="#EF4444" stroke="#0F172A" stroke-width="2" stroke-linejoin="round"/>
                        <path class="cosmito-flame" d="M25 69c2 9 5 13 7 15 2-2 5-6 7-15z" fill="#F97316"/>
                        <path class="cosmito-flame-inner" d="M28.5 69c1 5 2.5 8 3.5 9.5 1-1.5 2.5-4.5 3.5-9.5z" fill="#FEF08A"/>
                    </g>
                    <g class="cosmito-veh-cloud_nimbus">
                        <path d="M8 65c-5 0-7-4-5-7.5 1.5-2.5 5-3.2 8-2.2 2.5-4.5 9-6.5 15-4.8 4-3.5 12-3.5 16 0 6-1.7 12.5.3 15 4.8 3-1 6.5-.3 8 2.2 2 3.5 0 7.5-5 7.5H8z" fill="#FEF08A" stroke="#CA8A04" stroke-width="2" stroke-linejoin="round"/>
                    </g>
                </g>
            `,
            vehicleFront: `
                <g class="mascot-slot-vehicle-front" aria-hidden="true">
                    <g class="cosmito-veh-ufo">
                        <path d="M6 61c6 7 46 7 52 0-4-4-48-4-52 0z" fill="#64748B" stroke="#0F172A" stroke-width="2.2"/>
                        <path d="M10 62c8 4.2 36 4.2 44 0" stroke="#94A3B8" stroke-width="1.6" stroke-linecap="round"/>
                        <circle class="ufo-light-1" cx="15" cy="61.5" r="2.2" fill="#76F3FF"/>
                        <circle class="ufo-light-2" cx="26" cy="63.2" r="2.2" fill="#FDE047"/>
                        <circle class="ufo-light-3" cx="38" cy="63.2" r="2.2" fill="#FF6B9D"/>
                        <circle class="ufo-light-4" cx="49" cy="61.5" r="2.2" fill="#32C86A"/>
                        <path d="M22 66.5h20l-4 5.5H26z" fill="#38BDF8" opacity="0.65"/>
                    </g>
                    <g class="cosmito-veh-rocket">
                        <path d="M17 55h30l-3 14H20z" fill="#E2E8F0" stroke="#0F172A" stroke-width="2.2" stroke-linejoin="round"/>
                        <rect x="20" y="55" width="24" height="4" rx="1.5" fill="#EF4444"/>
                        <circle cx="32" cy="62.5" r="3.4" fill="#38BDF8" stroke="#0F172A" stroke-width="1.6"/>
                    </g>
                </g>
            `,
            back: `
                <g class="mascot-slot-back" aria-hidden="true">
                    <g class="cosmito-back-cape">
                        <path d="M21 43c-6 6-12 16-13 24 8 2 16 1 24 0 8 1 16 2 24 0-1-8-7-18-13-24z" fill="#DC2626" stroke="#0F172A" stroke-width="2.2" stroke-linejoin="round"/>
                        <path d="M24 46c-4 6-8 13-9 19" stroke="#FCA5A5" stroke-width="1.6" stroke-linecap="round" opacity="0.55"/>
                    </g>
                    <g class="cosmito-back-jetpack">
                        <rect x="11" y="42" width="8.5" height="17" rx="3.5" fill="#64748B" stroke="#0F172A" stroke-width="2"/>
                        <rect x="44.5" y="42" width="8.5" height="17" rx="3.5" fill="#64748B" stroke="#0F172A" stroke-width="2"/>
                        <path class="cosmito-flame" d="M12.5 59l2.7 8.5L18 59zM46 59l2.7 8.5L51.5 59z" fill="#F97316"/>
                        <path class="cosmito-flame-inner" d="M13.8 59l1.4 5L16.7 59zM47.3 59l1.4 5L50.2 59z" fill="#FEF08A"/>
                    </g>
                </g>
            `,
            torsoOverlay: `
                <g class="mascot-archetype-torso" aria-hidden="true">
                    <g class="cosmito-arch-superheroe">
                        <rect x="20.5" y="54" width="23" height="3.6" rx="1.5" fill="#FACC15" stroke="#0F172A" stroke-width="1.4"/>
                        <rect x="29.5" y="53.4" width="5" height="4.8" rx="1" fill="#EF4444" stroke="#0F172A" stroke-width="1.2"/>
                    </g>
                    <g class="cosmito-arch-humano">
                        <path d="M27 42.5l5 5 5-5" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.5" stroke-linejoin="round"/>
                        <path d="M32 47.5l-2.3 7 2.3 2.5 2.3-2.5z" fill="#0F5C4A" stroke="#0F172A" stroke-width="1.3" stroke-linejoin="round"/>
                    </g>
                    <g class="cosmito-arch-astronauta">
                        <rect x="23" y="44.5" width="18" height="11.5" rx="3" fill="#F8FAFC" stroke="#0F172A" stroke-width="1.6"/>
                        <circle cx="27.5" cy="49" r="1.7" fill="#EF4444"/>
                        <circle cx="32" cy="49" r="1.7" fill="#32C86A"/>
                        <circle cx="36.5" cy="49" r="1.7" fill="#38BDF8"/>
                        <rect x="26" y="52.4" width="12" height="1.8" rx="0.9" fill="#64748B"/>
                    </g>
                </g>
            `,
            head: `
                <g class="mascot-slot-head" aria-hidden="true">
                    <g class="cosmito-arch-humano-hair">
                        <path d="M13 21c2-9 10-14 19-14 10 0 18 5 19 14-4-4-9-5-14-4-4-3-10-3-15 0-4-1-7 1-9 4z" fill="#3B2F2F" stroke="#0F172A" stroke-width="2" stroke-linejoin="round"/>
                    </g>
                    <g class="cosmito-head-space_helmet">
                        <circle cx="32" cy="27" r="23.5" fill="rgba(186,230,253,0.16)" stroke="#CBD5E1" stroke-width="2.4"/>
                        <path d="M15 17c3.5-6 9.5-9.5 16.5-9.8" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" opacity="0.72"/>
                        <path d="M32 3.5V-3" stroke="#94A3B8" stroke-width="2.2" stroke-linecap="round"/>
                        <circle cx="32" cy="-4.5" r="2.6" fill="#38BDF8" stroke="#0F172A" stroke-width="1.4"/>
                    </g>
                    <g class="cosmito-head-thor_helmet">
                        <path d="M15 21c1-9 8-14 17-14s16 5 17 14z" fill="#94A3B8" stroke="#0F172A" stroke-width="2.2" stroke-linejoin="round"/>
                        <path d="M29.5 7h5v13h-5z" fill="#CBD5E1" stroke="#0F172A" stroke-width="1.6"/>
                        <path d="M15 18L4 7l3 9-4 3 11 2z" fill="#F8FAFC" stroke="#0F172A" stroke-width="1.8" stroke-linejoin="round"/>
                        <path d="M49 18L60 7l-3 9 4 3-11 2z" fill="#F8FAFC" stroke="#0F172A" stroke-width="1.8" stroke-linejoin="round"/>
                        <circle cx="32" cy="13.5" r="2.2" fill="#38BDF8"/>
                    </g>
                    <g class="cosmito-head-glasses">
                        <rect x="19" y="23.5" width="11" height="9.5" rx="3" fill="rgba(255,255,255,0.18)" stroke="#0F172A" stroke-width="2"/>
                        <rect x="34" y="23.5" width="11" height="9.5" rx="3" fill="rgba(255,255,255,0.18)" stroke="#0F172A" stroke-width="2"/>
                        <path d="M30 28h4M19 27.5l-3-1M45 27.5l3-1" stroke="#0F172A" stroke-width="2" stroke-linecap="round"/>
                    </g>
                    <g class="cosmito-head-crown">
                        <path d="M19 13l3-11 7 6 3-8 3 8 7-6 3 11z" fill="#FACC15" stroke="#0F172A" stroke-width="2" stroke-linejoin="round"/>
                        <circle cx="32" cy="9" r="1.8" fill="#EF4444"/>
                        <circle cx="24" cy="10" r="1.4" fill="#38BDF8"/>
                        <circle cx="40" cy="10" r="1.4" fill="#32C86A"/>
                    </g>
                    <g class="cosmito-head-cap">
                        <path d="M16 17c1-8 8-12 16-12s15 4 16 12z" fill="#0F5C4A" stroke="#0F172A" stroke-width="2" stroke-linejoin="round"/>
                        <path d="M14 17h38c3 0 5 2 3 4H14z" fill="#10B981" stroke="#0F172A" stroke-width="2" stroke-linejoin="round"/>
                    </g>
                    <g class="cosmito-head-wizard_hat">
                        <path d="M12 16h40c-3-4-8-5-11-5L33 -9 22 11c-3 0-8 1-10 5z" fill="#581C87" stroke="#0F172A" stroke-width="2" stroke-linejoin="round"/>
                        <path d="M21 11h22" stroke="#FACC15" stroke-width="3" stroke-linecap="round"/>
                        <path d="M32 -1l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1z" fill="#FDE047"/>
                    </g>
                </g>
            `,
            foreheadTag: `
                <g class="mascot-forehead-wrap" aria-hidden="true">
                    <text class="mascot-forehead-tag" x="32" y="18.6" text-anchor="middle">Cosmo AI</text>
                </g>
            `,
            hand: `
                <g class="mascot-slot-hand" aria-hidden="true">
                    <g class="cosmito-hand-stormbreaker">
                        <path d="M51 34c-1 7 1 14-1 23" stroke="#92400E" stroke-width="3.2" stroke-linecap="round"/>
                        <path d="M44 26h14l4 8-5 5H45z" fill="#94A3B8" stroke="#0F172A" stroke-width="1.9" stroke-linejoin="round"/>
                        <path d="M58 26l4 8-5 5" fill="#E2E8F0" stroke="#0F172A" stroke-width="1.6" stroke-linejoin="round"/>
                        <path d="M44 29h6v7h-6z" fill="#64748B" stroke="#0F172A" stroke-width="1.5"/>
                        <path class="mjolnir-spark" d="M44 23l3-4M62 28l4-3M61 39l4 2" stroke="#38BDF8" stroke-width="1.7" stroke-linecap="round"/>
                    </g>
                    <g class="cosmito-hand-mjolnir">
                        <rect x="50" y="39" width="3.2" height="17" rx="1.4" fill="#92400E" stroke="#0F172A" stroke-width="1.6"/>
                        <rect x="44" y="30" width="15" height="10.5" rx="2.4" fill="#94A3B8" stroke="#0F172A" stroke-width="2"/>
                        <path d="M47 35h9" stroke="#38BDF8" stroke-width="1.8" stroke-linecap="round"/>
                        <path class="mjolnir-spark" d="M43 29l3-4M60 31l4-3M58 42l3 3" stroke="#7DD3FC" stroke-width="1.6" stroke-linecap="round"/>
                    </g>
                    <g class="cosmito-hand-chalk">
                        <rect x="51" y="36" width="3.4" height="14" rx="1.4" transform="rotate(22 52.7 43)" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.6"/>
                        <rect x="47" y="48" width="10" height="5.5" rx="1.5" fill="#D97706" stroke="#0F172A" stroke-width="1.5"/>
                        <rect x="47" y="51.5" width="10" height="2" fill="#334155"/>
                    </g>
                    <g class="cosmito-hand-coffee">
                        <rect x="48" y="45" width="10" height="10" rx="2" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.8"/>
                        <path d="M58 47.5c3 0 3 5 0 5" fill="none" stroke="#0F172A" stroke-width="1.8"/>
                        <path d="M51 42c0-2 2-2 2-4M55 42c0-2 2-2 2-4" stroke="#94A3B8" stroke-width="1.4" stroke-linecap="round"/>
                    </g>
                    <g class="cosmito-hand-wand">
                        <path d="M49 54l10-16" stroke="#7C3AED" stroke-width="2.6" stroke-linecap="round"/>
                        <path d="M59 33l1.5 3.6 3.6 1.5-3.6 1.5L59 43.2l-1.5-3.6-3.6-1.5 3.6-1.5z" fill="#FDE047" stroke="#0F172A" stroke-width="1"/>
                    </g>
                    <g class="cosmito-hand-pointer">
                        <path d="M49 52l12-13" stroke="#CBD5E1" stroke-width="2.2" stroke-linecap="round"/>
                        <circle cx="62" cy="38" r="2.6" fill="#EF4444"/>
                    </g>
                </g>
            `,
            extraEyes: `
                <g class="mascot-eyes-annoyed">
                    <rect x="24" y="27.5" width="4.8" height="4.4" rx="1.6" fill="#FDE047"/>
                    <rect x="35.2" y="27.5" width="4.8" height="4.4" rx="1.6" fill="#FDE047"/>
                    <path d="M22.5 26.2l7.5 1.8M41.5 26.2l-7.5 1.8" stroke="#0F172A" stroke-width="2.4" stroke-linecap="round"/>
                </g>
                <g class="mascot-eyes-angry">
                    <path d="M23 26l6.8 3.2-1.2 3.2-5.6-1.4z" fill="#FF5A5F"/>
                    <path d="M41 26l-6.8 3.2 1.2 3.2 5.6-1.4z" fill="#FF5A5F"/>
                    <path d="M22.2 24.8l8.2 3.6M41.8 24.8l-8.2 3.6" stroke="#FEF08A" stroke-width="2" stroke-linecap="round"/>
                </g>
                <g class="mascot-eyes-bonked">
                    <path d="M23.5 26.5l5.5 5.5M29 26.5l-5.5 5.5" stroke="#FDE047" stroke-width="2.4" stroke-linecap="round"/>
                    <path d="M35 26.5l5.5 5.5M40.5 26.5l-5.5 5.5" stroke="#FDE047" stroke-width="2.4" stroke-linecap="round"/>
                </g>
            `,
        };
    }

    function enhanceSvgElement(svg, idPrefix = 'cosmito') {
        if (!svg || svg.dataset.cosmitoEnhanced === '1') return;
        svg.dataset.cosmitoEnhanced = '1';
        svg.setAttribute('viewBox', '-14 -18 92 108');

        const layers = buildAddonLayers();
        const actionGroup = svg.querySelector('.mascot-action');
        const torsoGroup = svg.querySelector('.mascot-torso-group');
        const armRight = svg.querySelector('.mascot-arm-right');
        const headGroup = svg.querySelector('.mascot-head');
        const gazeGroup = svg.querySelector('.mascot-gaze');

        if (actionGroup && torsoGroup) {
            actionGroup.insertBefore(svgFromMarkup(layers.aura), actionGroup.firstChild);
            actionGroup.insertBefore(svgFromMarkup(layers.vehicleBack), torsoGroup);
            actionGroup.insertBefore(svgFromMarkup(layers.back), torsoGroup);
            actionGroup.appendChild(svgFromMarkup(layers.vehicleFront));
        }
        if (torsoGroup) {
            torsoGroup.appendChild(svgFromMarkup(layers.torsoOverlay));
        }
        if (armRight) {
            armRight.appendChild(svgFromMarkup(layers.hand));
        }
        if (headGroup) {
            headGroup.appendChild(svgFromMarkup(layers.head));
            headGroup.appendChild(svgFromMarkup(layers.foreheadTag));
        }
        if (gazeGroup) {
            const tmp = document.createElementNS(SVG_NS, 'svg');
            tmp.innerHTML = layers.extraEyes.trim();
            while (tmp.firstElementChild) {
                gazeGroup.appendChild(tmp.firstElementChild);
            }
        }

        if (idPrefix !== 'cosmito') {
            ['head-grad', 'body-grad', 'visor-grad', 'visor-clip'].forEach(suffix => {
                const oldId = `cosmito-${suffix}`;
                const newId = `${idPrefix}-${suffix}`;
                const el = svg.querySelector(`#${oldId}`);
                if (el) el.id = newId;
            });
            svg.innerHTML = svg.innerHTML
                .replace(/url\(#cosmito-head-grad\)/g, `url(#${idPrefix}-head-grad)`)
                .replace(/url\(#cosmito-body-grad\)/g, `url(#${idPrefix}-body-grad)`)
                .replace(/url\(#cosmito-visor-grad\)/g, `url(#${idPrefix}-visor-grad)`)
                .replace(/url\(#cosmito-visor-clip\)/g, `url(#${idPrefix}-visor-clip)`);
        }
    }

    function applyVisualConfigToSvg(svg, cfg, idPrefix = 'cosmito', options = {}) {
        if (!svg || !cfg) return;
        const { forceShowVehicle = false } = options;
        const pal = window.CosmitoConfig?.getResolvedPalette?.(cfg) || {
            headTop: '#A8CCFF',
            headMid: '#5E8EFF',
            headBot: '#2E56D6',
            eye: '#76F3FF',
            accent: '#FDE047',
        };

        const headStops = svg.querySelectorAll(`#${idPrefix}-head-grad stop`);
        if (headStops.length >= 3) {
            headStops[0].setAttribute('stop-color', pal.headTop);
            headStops[1].setAttribute('stop-color', pal.headMid);
            headStops[2].setAttribute('stop-color', pal.headBot);
        }
        const bodyStops = svg.querySelectorAll(`#${idPrefix}-body-grad stop`);
        if (bodyStops.length >= 3) {
            if (cfg.archetype === 'astronauta') {
                bodyStops[0].setAttribute('stop-color', '#FFFFFF');
                bodyStops[1].setAttribute('stop-color', '#E2E8F0');
                bodyStops[2].setAttribute('stop-color', '#94A3B8');
            } else if (cfg.archetype === 'humano') {
                bodyStops[0].setAttribute('stop-color', '#334155');
                bodyStops[1].setAttribute('stop-color', '#1E293B');
                bodyStops[2].setAttribute('stop-color', '#0F172A');
            } else {
                bodyStops[0].setAttribute('stop-color', pal.headTop);
                bodyStops[1].setAttribute('stop-color', pal.headMid);
                bodyStops[2].setAttribute('stop-color', pal.headBot);
            }
        }

        svg.style.setProperty('--cosmito-eye-color', pal.eye);
        svg.querySelectorAll('.mascot-eyes-idle rect, .mascot-eyes-surprised circle:nth-child(-n+2), .mascot-eyes-thinking circle').forEach(el => {
            el.setAttribute('fill', pal.eye);
        });
        svg.querySelectorAll('.mascot-eyes-happy path, .mascot-eyes-wink path, .mascot-eyes-sleepy path, .mascot-eyes-tickled path').forEach(el => {
            el.setAttribute('stroke', pal.eye);
        });

        const capePath = svg.querySelector('.cosmito-back-cape path');
        if (capePath) {
            const capeColors = {
                asgard: '#DC2626',
                nebula: '#7C3AED',
                botanico: '#0F5C4A',
                iron: '#B91C1C',
                solar: '#D97706',
                sakura: '#DB2777',
            };
            capePath.setAttribute('fill', capeColors[cfg.palette] || '#DC2626');
        }

        // Forehead name label (e.g., "Cosmo AI", "Thorcito AI")
        const foreheadTag = svg.querySelector('.mascot-forehead-tag');
        if (foreheadTag) {
            const label = window.CosmitoConfig?.getForeheadLabel?.(cfg) || `${cfg.name || 'Cosmo'} AI`;
            foreheadTag.textContent = label;
            const len = label.length;
            const fontSize = len <= 8 ? 4.8 : len <= 12 ? 4.1 : 3.4;
            foreheadTag.style.fontSize = `${fontSize}px`;
        }

        svg.dataset.archetype = cfg.archetype;
        svg.dataset.headgear = cfg.headgear;
        svg.dataset.backgear = cfg.backgear;
        svg.dataset.handgear = cfg.handgear;
        svg.dataset.vehicle = cfg.vehicle;
        svg.dataset.shipBoarded = (forceShowVehicle || liveShipBoarded) && cfg.vehicle !== 'none' ? '1' : '0';
    }

    function setShipBoarded(boarded) {
        liveShipBoarded = Boolean(boarded);
        applyConfigToLiveDom();
    }

    function isShipBoarded() {
        const cfg = window.CosmitoConfig?.get?.();
        return Boolean(liveShipBoarded && cfg && cfg.vehicle !== 'none');
    }

    function applyConfigToLiveDom(cfg = window.CosmitoConfig?.get?.()) {
        if (!activeContainer || !cfg) return;
        const svg = activeContainer.querySelector('.chatbot-mascot-svg');
        applyVisualConfigToSvg(svg, cfg, 'cosmito', { forceShowVehicle: false });

        activeContainer.dataset.archetype = cfg.archetype;
        activeContainer.dataset.headgear = cfg.headgear;
        activeContainer.dataset.backgear = cfg.backgear;
        activeContainer.dataset.handgear = cfg.handgear;
        activeContainer.dataset.vehicle = cfg.vehicle;
        activeContainer.classList.toggle('is-in-ship', Boolean(liveShipBoarded && cfg.vehicle !== 'none'));

        const label = window.CosmitoConfig?.getForeheadLabel?.(cfg) || `${cfg.name || 'Cosmo'} AI`;
        let floatName = activeContainer.querySelector('.cosmito-name-float');
        if (!floatName) {
            floatName = document.createElement('div');
            floatName.className = 'cosmito-name-float';
            floatName.setAttribute('aria-hidden', 'true');
            activeContainer.appendChild(floatName);
        }
        floatName.textContent = label;
        const speechName = activeContainer.querySelector('.cosmito-speech-name');
        if (speechName) speechName.textContent = label;
        const titleEl = activeContainer.querySelector('.chatbot-title');
        if (titleEl) titleEl.textContent = label;
        const bubble = activeContainer.querySelector('#chatbot-bubble');
        if (bubble) {
            bubble.setAttribute('title', `${label} — Clic para conversar, clic derecho para golpe`);
            bubble.setAttribute('aria-label', `Conversar con ${label}`);
        }
        const hintEl = activeContainer.querySelector('.chatbot-mascot-hint');
        if (hintEl && (hintEl.textContent === 'Cosmito' || !hintEl.textContent)) {
            hintEl.textContent = label;
        }
    }

    function updateAngerMeter(anger) {
        if (!activeContainer) return;
        const meter = activeContainer.querySelector('.cosmito-anger-meter');
        const fill = activeContainer.querySelector('.cosmito-anger-fill');
        if (!meter || !fill) return;
        const pct = Math.max(0, Math.min(100, Math.round(anger)));
        meter.classList.toggle('is-visible', pct >= 22);
        fill.style.width = `${pct}%`;
        meter.dataset.level = pct >= 70 ? 'high' : pct >= 40 ? 'mid' : 'low';
    }

    function injectHeaderCustomizeButton(container) {
        const header = container.querySelector('#chatbot-window .chatbot-header');
        const closeBtn = container.querySelector('#btn-close-chatbot');
        if (!header || !closeBtn || header.querySelector('#btn-cosmito-customize')) return;

        const actionsWrap = document.createElement('div');
        actionsWrap.className = 'cosmito-header-actions';

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'btn-cosmito-customize';
        btn.className = 'btn-close-chat cosmito-customize-btn';
        btn.title = 'Configurar mascota';
        btn.setAttribute('aria-label', 'Configurar mascota');
        btn.innerHTML = `
            <svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="13.5" cy="6.5" r="0.5" fill="currentColor"/>
                <circle cx="17.5" cy="10.5" r="0.5" fill="currentColor"/>
                <circle cx="8.5" cy="7.5" r="0.5" fill="currentColor"/>
                <circle cx="6.5" cy="12.5" r="0.5" fill="currentColor"/>
                <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.9 0 1.6-.7 1.6-1.6 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.7-1.6 1.6-1.6H16c3.3 0 6-2.7 6-6 0-4.9-4.5-8.6-10-8.6z"/>
            </svg>
        `;
        btn.addEventListener('click', () => openStudioModal());

        closeBtn.parentNode.insertBefore(actionsWrap, closeBtn);
        actionsWrap.appendChild(btn);
        actionsWrap.appendChild(closeBtn);
    }

    function injectAngerMeter(container) {
        if (container.querySelector('.cosmito-anger-meter')) return;
        const meter = document.createElement('div');
        meter.className = 'cosmito-anger-meter';
        meter.setAttribute('aria-hidden', 'true');
        meter.innerHTML = `<div class="cosmito-anger-fill"></div>`;
        const bubble = container.querySelector('#chatbot-bubble');
        if (bubble) bubble.appendChild(meter);
    }

    function renderChoiceChips(items, field, currentVal) {
        return items.map(item => `
            <button type="button" class="cosmito-chip ${item.id === currentVal ? 'is-active' : ''}" data-field="${field}" data-value="${item.id}" aria-pressed="${item.id === currentVal ? 'true' : 'false'}">
                ${escapeAttr(item.label)}
            </button>
        `).join('');
    }

    function getThemeLabel(cfg) {
        const map = {
            thor: 'Mitología nórdica',
            profe: 'Modo docente',
            astronauta: 'Exploración espacial',
            mago: 'Hechicero del CNEB',
            cosmito: 'Cosmito clásico',
        };
        const theme = window.CosmitoConfig?.getCharacterTheme?.(cfg) || 'cosmito';
        return map[theme] || 'Cosmito clásico';
    }

    function setActiveTab(tabId) {
        activeTab = tabId;
        if (!studioModal) return;
        studioModal.querySelectorAll('[data-studio-tab]').forEach(btn => {
            const selected = btn.dataset.studioTab === tabId;
            btn.classList.toggle('is-active', selected);
            btn.setAttribute('aria-selected', selected ? 'true' : 'false');
        });
        studioModal.querySelectorAll('[data-studio-panel]').forEach(panel => {
            panel.hidden = panel.dataset.studioPanel !== tabId;
        });
    }

    function buildStudioModal() {
        if (studioModal && document.body.contains(studioModal)) return studioModal;
        const cfg = window.CosmitoConfig.get();
        const modal = document.createElement('div');
        modal.id = 'cosmito-studio-modal';
        modal.className = 'cosmito-studio-backdrop hidden no-print';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-labelledby', 'cosmito-studio-title');

        const presetsHtml = window.CosmitoConfig.PRESETS.map(p => `
            <button type="button" class="cosmito-preset-chip" data-preset="${p.id}">
                ${PRESET_ICONS[p.icon] || ''}
                <span>${escapeAttr(p.label)}</span>
            </button>
        `).join('');

        const palettesHtml = window.CosmitoConfig.PALETTES.map(p => `
            <button type="button" class="cosmito-swatch ${p.id === cfg.palette && !cfg.customColor ? 'is-active' : ''}" data-field="palette" data-value="${p.id}" title="${escapeAttr(p.label)}" aria-label="Paleta ${escapeAttr(p.label)}" style="--swatch-a:${p.headTop};--swatch-b:${p.headMid};--swatch-c:${p.headBot};"></button>
        `).join('');

        const foreheadLabel = window.CosmitoConfig.getForeheadLabel(cfg);

        modal.innerHTML = `
            <div class="cosmito-studio-card">
                <header class="cosmito-studio-header">
                    <div class="cosmito-studio-title-wrap">
                        <h3 id="cosmito-studio-title">Configurar mascota</h3>
                        <p class="cosmito-studio-sub">Define su nombre, vestuario, nave y personalidad.</p>
                    </div>
                    <button type="button" class="cosmito-studio-close" id="cosmito-studio-close" aria-label="Cerrar configuración"><svg class="ui-icon" aria-hidden="true"><use href="#icon-close"></use></svg></button>
                </header>

                <div class="cosmito-studio-body">
                    <aside class="cosmito-studio-stage-col">
                        <div class="cosmito-studio-stage" id="cosmito-studio-stage"></div>
                        <div class="cosmito-stage-caption">
                            <strong id="cosmito-stage-name">${escapeAttr(foreheadLabel)}</strong>
                            <span id="cosmito-stage-theme">${escapeAttr(getThemeLabel(cfg))}</span>
                        </div>
                        <div class="cosmito-stage-actions">
                            <button type="button" class="cosmito-stage-btn" id="cosmito-btn-test-power">Probar poder</button>
                            <button type="button" class="cosmito-stage-btn" id="cosmito-btn-random">Aleatorio</button>
                            <button type="button" class="cosmito-stage-btn" id="cosmito-btn-pet">Cariñito</button>
                            <button type="button" class="cosmito-stage-btn" id="cosmito-btn-bonk">Dar golpe</button>
                        </div>
                        <p class="cosmito-stage-guide">
                            Usa estos botones o interactúa directo con la mascota para darle cariñito o golpe.
                        </p>
                    </aside>

                    <section class="cosmito-studio-config-col">
                        <div class="cosmito-studio-tabs" role="tablist" aria-label="Secciones de configuración">
                            <button type="button" role="tab" class="cosmito-tab is-active" data-studio-tab="identity" aria-selected="true">Identidad</button>
                            <button type="button" role="tab" class="cosmito-tab" data-studio-tab="gear" aria-selected="false">Traje y nave</button>
                            <button type="button" role="tab" class="cosmito-tab" data-studio-tab="powers" aria-selected="false">Poderes y audio</button>
                        </div>

                        <div class="cosmito-tab-panel" data-studio-panel="identity">
                            <div class="cosmito-field">
                                <label class="cosmito-field-label">Personajes listos</label>
                                <div class="cosmito-presets-row">${presetsHtml}</div>
                            </div>

                            <div class="cosmito-field">
                                <label class="cosmito-field-label" for="cosmito-name-input">Nombre en la frente</label>
                                <div class="cosmito-name-input-row">
                                    <input type="text" id="cosmito-name-input" class="cosmito-text-input" maxlength="18" placeholder="Ej: Thorcito, Cosmo, Profe..." value="${escapeAttr(cfg.name)}"/>
                                    <span class="cosmito-name-suffix" aria-hidden="true">AI</span>
                                </div>
                            </div>

                            <div class="cosmito-field">
                                <label class="cosmito-field-label">Arquetipo</label>
                                <div class="cosmito-chips-wrap" data-group="archetype">${renderChoiceChips(window.CosmitoConfig.ARCHETYPES, 'archetype', cfg.archetype)}</div>
                            </div>

                            <div class="cosmito-field">
                                <label class="cosmito-field-label">Estilo de diálogos</label>
                                <div class="cosmito-chips-wrap" data-group="personality">${renderChoiceChips(window.CosmitoConfig.PERSONALITIES, 'personality', cfg.personality)}</div>
                            </div>
                        </div>

                        <div class="cosmito-tab-panel" data-studio-panel="gear" hidden>
                            <div class="cosmito-field">
                                <label class="cosmito-field-label">Color</label>
                                <div class="cosmito-swatches-row">
                                    ${palettesHtml}
                                    <label class="cosmito-custom-color-wrap" title="Elegir color personalizado">
                                        <input type="color" id="cosmito-custom-color" value="${escapeAttr(cfg.customColor || '#5E8EFF')}" aria-label="Elegir color personalizado"/>
                                        <span>Libre</span>
                                    </label>
                                </div>
                            </div>

                            <div class="cosmito-field">
                                <label class="cosmito-field-label">Casco o cabeza</label>
                                <div class="cosmito-chips-wrap" data-group="headgear">${renderChoiceChips(window.CosmitoConfig.HEADGEAR, 'headgear', cfg.headgear)}</div>
                            </div>

                            <div class="cosmito-field">
                                <label class="cosmito-field-label">Espalda y objeto en mano</label>
                                <div class="cosmito-chips-wrap" data-group="backgear">${renderChoiceChips(window.CosmitoConfig.BACKGEAR, 'backgear', cfg.backgear)}</div>
                                <div class="cosmito-chips-wrap cosmito-chips-sub" data-group="handgear">${renderChoiceChips(window.CosmitoConfig.HANDGEAR, 'handgear', cfg.handgear)}</div>
                            </div>

                            <div class="cosmito-field">
                                <label class="cosmito-field-label">Nave espacial</label>
                                <div class="cosmito-chips-wrap" data-group="vehicle">${renderChoiceChips(window.CosmitoConfig.VEHICLES, 'vehicle', cfg.vehicle)}</div>
                                <p class="cosmito-field-hint">Cuando tiene nave asignada, tu mascota decide sola cuándo subir o bajar.</p>
                            </div>
                        </div>

                        <div class="cosmito-tab-panel" data-studio-panel="powers" hidden>
                            <div class="cosmito-field">
                                <label class="cosmito-field-label">Poder especial al enojarse</label>
                                <div class="cosmito-chips-wrap" data-group="ultimate">${renderChoiceChips(window.CosmitoConfig.ULTIMATES, 'ultimate', cfg.ultimate)}</div>
                                <p class="cosmito-field-hint">Se activa si la sacudes o le das varios golpes seguidos con clic derecho.</p>
                            </div>

                            <div class="cosmito-field">
                                <label class="cosmito-switch-row">
                                    <input type="checkbox" id="cosmito-sound-checkbox" ${cfg.soundEnabled !== false ? 'checked' : ''}/>
                                    <span>
                                        <strong>Efectos de sonido</strong>
                                        <small>Truenos, Bifrost, cariñitos y golpes cómicos.</small>
                                    </span>
                                </label>
                            </div>

                            <div class="cosmito-field">
                                <button type="button" class="cosmito-reset-link" id="cosmito-btn-reset">Restablecer a Cosmo clásico</button>
                            </div>
                        </div>
                    </section>
                </div>

                <footer class="cosmito-studio-footer">
                    <span class="cosmito-studio-status">Se guarda automáticamente en tu perfil</span>
                    <button type="button" class="cosmito-studio-done-btn" id="cosmito-studio-done">Listo</button>
                </footer>
            </div>
        `;

        const stage = modal.querySelector('#cosmito-studio-stage');
        const liveSvg = activeContainer?.querySelector('.chatbot-mascot-svg');
        if (stage && liveSvg) {
            const clone = liveSvg.cloneNode(true);
            clone.dataset.cosmitoEnhanced = '0';
            clone.classList.add('cosmito-preview-svg');
            clone.querySelectorAll('.mascot-anger-aura, .mascot-slot-vehicle-back, .mascot-slot-vehicle-front, .mascot-slot-back, .mascot-archetype-torso, .mascot-slot-head, .mascot-forehead-wrap, .mascot-slot-hand, .mascot-eyes-annoyed, .mascot-eyes-angry, .mascot-eyes-bonked').forEach(n => n.remove());
            enhanceSvgElement(clone, 'cosmito-preview');
            applyVisualConfigToSvg(clone, cfg, 'cosmito-preview', { forceShowVehicle: true });
            stage.appendChild(clone);
        }

        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeStudioModal();
            const tabBtn = e.target.closest('[data-studio-tab]');
            if (tabBtn) {
                setActiveTab(tabBtn.dataset.studioTab);
                return;
            }
            const presetBtn = e.target.closest('[data-preset]');
            if (presetBtn) {
                window.CosmitoConfig.applyPreset(presetBtn.dataset.preset);
                window.CosmitoFX?.playSound?.('celebrate');
                return;
            }
            const fieldBtn = e.target.closest('[data-field]');
            if (fieldBtn) {
                const { field, value } = fieldBtn.dataset;
                const patch = { [field]: value };
                if (field === 'palette') patch.customColor = '';
                window.CosmitoConfig.save(patch);
            }
        });

        const nameInput = modal.querySelector('#cosmito-name-input');
        nameInput?.addEventListener('input', () => {
            window.CosmitoConfig.save({ name: nameInput.value });
        });

        const customColor = modal.querySelector('#cosmito-custom-color');
        customColor?.addEventListener('input', () => {
            window.CosmitoConfig.save({ customColor: customColor.value });
        });

        const soundCheck = modal.querySelector('#cosmito-sound-checkbox');
        soundCheck?.addEventListener('change', () => {
            window.CosmitoConfig.save({ soundEnabled: soundCheck.checked });
        });

        modal.querySelector('#cosmito-studio-close')?.addEventListener('click', closeStudioModal);
        modal.querySelector('#cosmito-studio-done')?.addEventListener('click', closeStudioModal);
        modal.querySelector('#cosmito-btn-random')?.addEventListener('click', () => {
            window.CosmitoConfig.randomize();
            window.CosmitoFX?.playSound?.('celebrate');
        });
        modal.querySelector('#cosmito-btn-reset')?.addEventListener('click', () => {
            window.CosmitoConfig.reset();
        });
        modal.querySelector('#cosmito-btn-test-power')?.addEventListener('click', () => {
            const cur = window.CosmitoConfig.get();
            const ult = window.CosmitoConfig.getResolvedUltimate(cur);
            const rect = stage?.getBoundingClientRect();
            const ox = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
            const oy = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
            window.CosmitoFX?.triggerUltimate?.(ult, ox, oy);
        });
        modal.querySelector('#cosmito-btn-pet')?.addEventListener('click', () => {
            studioHandlers?.pet?.();
        });
        modal.querySelector('#cosmito-btn-bonk')?.addEventListener('click', () => {
            studioHandlers?.bonk?.();
        });

        document.body.appendChild(modal);
        studioModal = modal;
        return modal;
    }

    function syncStudioModal(cfg = window.CosmitoConfig?.get?.()) {
        if (!studioModal || !cfg) return;
        const previewSvg = studioModal.querySelector('.cosmito-preview-svg');
        if (previewSvg) applyVisualConfigToSvg(previewSvg, cfg, 'cosmito-preview', { forceShowVehicle: true });

        const stageName = studioModal.querySelector('#cosmito-stage-name');
        if (stageName) stageName.textContent = window.CosmitoConfig.getForeheadLabel(cfg);
        const stageTheme = studioModal.querySelector('#cosmito-stage-theme');
        if (stageTheme) stageTheme.textContent = getThemeLabel(cfg);

        const nameInput = studioModal.querySelector('#cosmito-name-input');
        if (nameInput && document.activeElement !== nameInput) {
            nameInput.value = cfg.name;
        }
        const customColor = studioModal.querySelector('#cosmito-custom-color');
        if (customColor && cfg.customColor) {
            customColor.value = cfg.customColor;
        }
        const soundCheck = studioModal.querySelector('#cosmito-sound-checkbox');
        if (soundCheck) soundCheck.checked = cfg.soundEnabled !== false;

        studioModal.querySelectorAll('[data-field]').forEach(btn => {
            const { field, value } = btn.dataset;
            const active = field === 'palette'
                ? (!cfg.customColor && cfg.palette === value)
                : cfg[field] === value;
            btn.classList.toggle('is-active', active);
            if (btn.classList.contains('cosmito-chip')) {
                btn.setAttribute('aria-pressed', active ? 'true' : 'false');
            }
        });
    }

    function openStudioModal() {
        const modal = buildStudioModal();
        previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        setActiveTab(activeTab || 'identity');
        syncStudioModal();
        modal.classList.remove('hidden');
        const closeBtn = modal.querySelector('#cosmito-studio-close');
        closeBtn?.focus?.();
    }

    function closeStudioModal() {
        if (!studioModal || studioModal.classList.contains('hidden')) return;
        studioModal.classList.add('hidden');
        const focusTarget = previousFocus;
        previousFocus = null;
        focusTarget?.focus?.();
    }

    function init(container, handlers = {}) {
        if (!container || !window.CosmitoConfig) return;
        activeContainer = container;
        studioHandlers = handlers;

        const svg = container.querySelector('.chatbot-mascot-svg');
        enhanceSvgElement(svg, 'cosmito');
        injectHeaderCustomizeButton(container);
        injectAngerMeter(container);

        applyConfigToLiveDom(window.CosmitoConfig.get());
        window.CosmitoConfig.syncFromAccount?.();

        if (!window.__cosmitoStudioBound) {
            window.__cosmitoStudioBound = true;
            window.addEventListener('spacelab:cosmito-config-changed', (e) => {
                applyConfigToLiveDom(e.detail);
                syncStudioModal(e.detail);
            });
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && studioModal && !studioModal.classList.contains('hidden')) {
                    e.preventDefault();
                    e.stopPropagation();
                    closeStudioModal();
                }
            });
        }
    }

    return {
        init,
        applyConfigToLiveDom,
        setShipBoarded,
        isShipBoarded,
        updateAngerMeter,
        openStudioModal,
        closeStudioModal,
    };
})();
