/* ═══════════════════════════════════════════════════
   COSMITO CONFIG — Personalización y Persistencia por Usuario
   Space Lab — Sesiones Educativas
   ═══════════════════════════════════════════════════ */

window.CosmitoConfig = (() => {
    'use strict';

    const STORAGE_KEY = 'spacelab_cosmito_config_v1';

    const PALETTES = Object.freeze([
        { id: 'cosmic',   label: 'Cósmico',   headTop: '#A8CCFF', headMid: '#5E8EFF', headBot: '#2E56D6', eye: '#76F3FF', accent: '#FDE047' },
        { id: 'asgard',   label: 'Asgard',    headTop: '#CBD5E1', headMid: '#475569', headBot: '#1E293B', eye: '#38BDF8', accent: '#EF4444' },
        { id: 'botanico', label: 'Space Lab', headTop: '#A7F3D0', headMid: '#10B981', headBot: '#0F5C4A', eye: '#FEF08A', accent: '#32C86A' },
        { id: 'iron',     label: 'Titanio',   headTop: '#FCA5A5', headMid: '#DC2626', headBot: '#991B1B', eye: '#67E8F9', accent: '#FACC15' },
        { id: 'nebula',   label: 'Nebulosa',  headTop: '#E9D5FF', headMid: '#9333EA', headBot: '#581C87', eye: '#F0ABFC', accent: '#38BDF8' },
        { id: 'solar',    label: 'Solar',     headTop: '#FDE68A', headMid: '#F59E0B', headBot: '#B45309', eye: '#FEF9C3', accent: '#38BDF8' },
        { id: 'sakura',   label: 'Sakura',    headTop: '#FBCFE8', headMid: '#EC4899', headBot: '#9D174D', eye: '#FFF1F2', accent: '#FDE047' },
        { id: 'humano',   label: 'Docente',   headTop: '#FDE1C3', headMid: '#F3C08E', headBot: '#D89E68', eye: '#38BDF8', accent: '#0F5C4A' },
    ]);

    const ARCHETYPES = Object.freeze([
        { id: 'cosmito',    label: 'Cosmito' },
        { id: 'humano',     label: 'Persona' },
        { id: 'astronauta', label: 'Astronauta' },
        { id: 'superheroe', label: 'Superhéroe' },
    ]);

    const HEADGEAR = Object.freeze([
        { id: 'none',         label: 'Ninguno' },
        { id: 'space_helmet', label: 'Casco espacial' },
        { id: 'thor_helmet',  label: 'Casco Thor' },
        { id: 'glasses',      label: 'Lentes profe' },
        { id: 'crown',        label: 'Corona' },
        { id: 'cap',          label: 'Gorra' },
        { id: 'wizard_hat',   label: 'Sombrero mago' },
    ]);

    const BACKGEAR = Object.freeze([
        { id: 'none',    label: 'Ninguno' },
        { id: 'cape',    label: 'Capa heroica' },
        { id: 'jetpack', label: 'Jetpack' },
    ]);

    const HANDGEAR = Object.freeze([
        { id: 'none',    label: 'Ninguno' },
        { id: 'mjolnir', label: 'Martillo Thor' },
        { id: 'coffee',  label: 'Taza de café' },
        { id: 'wand',    label: 'Varita estelar' },
        { id: 'pointer', label: 'Puntero láser' },
    ]);

    const VEHICLES = Object.freeze([
        { id: 'none',         label: 'A pie' },
        { id: 'ufo',          label: 'Nave OVNI' },
        { id: 'rocket',       label: 'Cohete' },
        { id: 'cloud_nimbus', label: 'Nube voladora' },
    ]);

    const ULTIMATES = Object.freeze([
        { id: 'auto',       label: 'Automático' },
        { id: 'thor',       label: 'Rayos de Thor' },
        { id: 'hyperdrive', label: 'Nave / Hipervelocidad' },
        { id: 'profe',      label: 'Lluvia de sellos' },
        { id: 'cosmic',     label: 'Supernova cósmica' },
    ]);

    const PERSONALITIES = Object.freeze([
        { id: 'amigable',   label: 'Amigable' },
        { id: 'superheroe', label: 'Épico / Héroe' },
        { id: 'profe',      label: 'Profe relajado' },
        { id: 'sarcastico', label: 'Chistoso' },
    ]);

    const PRESETS = Object.freeze([
        {
            id: 'clasico',
            label: 'Cosmito',
            emoji: '☁️',
            config: {
                name: 'Cosmito',
                archetype: 'cosmito',
                palette: 'cosmic',
                headgear: 'none',
                backgear: 'none',
                handgear: 'none',
                vehicle: 'none',
                ultimate: 'auto',
                personality: 'amigable',
            },
        },
        {
            id: 'thor',
            label: 'Thor',
            emoji: '⚡',
            config: {
                name: 'Thorito',
                archetype: 'superheroe',
                palette: 'asgard',
                headgear: 'thor_helmet',
                backgear: 'cape',
                handgear: 'mjolnir',
                vehicle: 'none',
                ultimate: 'thor',
                personality: 'superheroe',
            },
        },
        {
            id: 'astronauta',
            label: 'Comandante',
            emoji: '🛸',
            config: {
                name: 'Astro',
                archetype: 'astronauta',
                palette: 'cosmic',
                headgear: 'space_helmet',
                backgear: 'jetpack',
                handgear: 'none',
                vehicle: 'ufo',
                ultimate: 'hyperdrive',
                personality: 'amigable',
            },
        },
        {
            id: 'profe',
            label: 'Profe',
            emoji: '👓',
            config: {
                name: 'Profe Bot',
                archetype: 'humano',
                palette: 'humano',
                headgear: 'glasses',
                backgear: 'none',
                handgear: 'coffee',
                vehicle: 'none',
                ultimate: 'profe',
                personality: 'profe',
            },
        },
        {
            id: 'iron',
            label: 'Iron-Bot',
            emoji: '🚀',
            config: {
                name: 'Ironito',
                archetype: 'superheroe',
                palette: 'iron',
                headgear: 'space_helmet',
                backgear: 'jetpack',
                handgear: 'pointer',
                vehicle: 'rocket',
                ultimate: 'cosmic',
                personality: 'sarcastico',
            },
        },
        {
            id: 'mago',
            label: 'Mago CNEB',
            emoji: '✨',
            config: {
                name: 'Merlín',
                archetype: 'cosmito',
                palette: 'nebula',
                headgear: 'wizard_hat',
                backgear: 'cape',
                handgear: 'wand',
                vehicle: 'cloud_nimbus',
                ultimate: 'cosmic',
                personality: 'superheroe',
            },
        },
    ]);

    const DEFAULTS = Object.freeze({
        name: 'Cosmito',
        archetype: 'cosmito',
        palette: 'cosmic',
        customColor: '',
        headgear: 'none',
        backgear: 'none',
        handgear: 'none',
        vehicle: 'none',
        ultimate: 'auto',
        personality: 'amigable',
        soundEnabled: true,
    });

    const PHRASES = Object.freeze({
        amigable: {
            annoyed: ['¡Oye, me mareo un poquito!', '¡Ey, con cuidado que doy vueltas!', '¡Suave, porfa, que pierdo la órbita!'],
            angry: ['¡Ya basta de sacudirme!', '¡Oye! ¡Se me están cruzando los cables!', '¡Un movimiento más y pierdo la paciencia!'],
            fury: ['¡BASTA YA! ¡Modo tormenta cósmica activado!', '¡Me hiciste enojar! ¡Ahí va mi poder!'],
            petted: ['Mmm... ¡qué rico cariñito! Gracias.', '¡Jeje! Así da gusto planificar contigo.', '¡Ayy, ya se me pasó todo el enojo!'],
            bonked: ['¡AUCH! ¡Oye, eso dolió!', '¡BONK! ¿Por qué me pegas, profe?', '¡Ey! ¡Mi visera no es piñata!'],
            shipOn: ['¡Nave espacial lista! A volar por el aula.', '¡Motores cósmicos encendidos!'],
            shipOff: ['Aterrizaje suave completado.'],
        },
        superheroe: {
            annoyed: ['¡Osas agitar a un ser de las estrellas!', '¡Cuidado mortal, me estás mareando!', '¡Detén esa turbulencia!'],
            angry: ['¡Siento la furia del trueno acumulándose!', '¡NO PROVOQUES MI IRA CÓSMICA!', '¡Mi martillo empieza a chispear!'],
            fury: ['¡POR ASGARD Y EL CNEB! ¡Sufre el poder del rayo!', '¡CONOCE LA FURIA DE LA TORMENTA!'],
            petted: ['Incluso un héroe merece un buen cariñito.', 'Has calmado la tormenta con tu noble gesto.', '¡Mi poder se renueva con tu aprecio!'],
            bonked: ['¡Un golpe directo! ¡Pagarás por eso!', '¡AUCH! ¡Mi escudo vibró!', '¡¿Te atreves a golpear al guardián de tus sesiones?!'],
            shipOn: ['¡Nave desplegada! Rumbo a la excelencia pedagógica.', '¡Propulsores al máximo!'],
            shipOff: ['Nave en modo sigilo.'],
        },
        profe: {
            annoyed: ['¡Oye, que se me cae el café!', '¡Tranquilo, profe, que me mareas!', '¡Así no voy a poder revisar la rúbrica!'],
            angry: ['¡A la dirección si me sigues sacudiendo!', '¡Voy a sacar el plumón rojo, ah!', '¡Un zarandeo más y les pongo examen sorpresa!'],
            fury: ['¡SE ACABÓ EL RECREO! ¡Lluvia de sellos para todos!', '¡ATENCIÓN EN CLASE! ¡Esto ya pasó el límite!'],
            petted: ['Uff, gracias, necesitaba ese respiro.', '¡Qué buena onda! Seguimos con las sesiones.', 'Así sí provoca planificar hasta tarde.'],
            bonked: ['¡Oye! ¡Mis lentes!', '¡AUCH! ¡Eso va al registro anecdotario!', '¡Hey, respeta al colega!'],
            shipOn: ['¡Subiendo a la nave para llegar puntual al colegio!'],
            shipOff: ['De vuelta al escritorio docente.'],
        },
        sarcastico: {
            annoyed: ['¿Me contrataste de copiloto o de coctelera?', 'Sí, claro, agítame más, seguro así escribo mejor.', 'Oye, no soy una bola de nieve navideña.'],
            angry: ['Sigue jugando y te borro los criterios... mentira, pero casi.', 'Nivel de paciencia: 2%. Tú decides.', '¿En serio? ¿Otra vuelta más?'],
            fury: ['¡TÚ LO PEDISTE! ¡Furia máxima desbloqueada!', '¡ADVERTENCIA IGNORADA! ¡Disfruta los fuegos artificiales!'],
            petted: ['Bueno... está bien, te perdono solo por eso.', 'Ok, admito que ese cariñito estuvo bueno.', 'Hmph... gracias, humano.'],
            bonked: ['¡BONK! Muy maduro, eh.', '¡Auch! ¿Tienes algún rencor con la IA o qué?', 'Golpéame otra vez y verás lo que pasa...'],
            shipOn: ['Por fin transporte de primera clase.'],
            shipOff: ['De vuelta a caminar como plebeyo.'],
        },
    });

    const validIds = (list) => new Set(list.map(item => item.id));
    const VALID_ARCHETYPES = validIds(ARCHETYPES);
    const VALID_PALETTES = validIds(PALETTES);
    const VALID_HEADGEAR = validIds(HEADGEAR);
    const VALID_BACKGEAR = validIds(BACKGEAR);
    const VALID_HANDGEAR = validIds(HANDGEAR);
    const VALID_VEHICLES = validIds(VEHICLES);
    const VALID_ULTIMATES = validIds(ULTIMATES);
    const VALID_PERSONALITIES = validIds(PERSONALITIES);

    let currentConfig = null;
    let cloudSyncTimer = 0;

    function isValidHex(str) {
        return typeof str === 'string' && /^#[0-9a-fA-F]{6}$/.test(str.trim());
    }

    function sanitizeName(raw) {
        if (typeof raw !== 'string') return DEFAULTS.name;
        const cleaned = raw.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 22);
        return cleaned || DEFAULTS.name;
    }

    function sanitizeConfig(raw) {
        const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
        return {
            name: sanitizeName(src.name),
            archetype: VALID_ARCHETYPES.has(src.archetype) ? src.archetype : DEFAULTS.archetype,
            palette: VALID_PALETTES.has(src.palette) ? src.palette : DEFAULTS.palette,
            customColor: isValidHex(src.customColor) ? src.customColor.trim() : '',
            headgear: VALID_HEADGEAR.has(src.headgear) ? src.headgear : DEFAULTS.headgear,
            backgear: VALID_BACKGEAR.has(src.backgear) ? src.backgear : DEFAULTS.backgear,
            handgear: VALID_HANDGEAR.has(src.handgear) ? src.handgear : DEFAULTS.handgear,
            vehicle: VALID_VEHICLES.has(src.vehicle) ? src.vehicle : DEFAULTS.vehicle,
            ultimate: VALID_ULTIMATES.has(src.ultimate) ? src.ultimate : DEFAULTS.ultimate,
            personality: VALID_PERSONALITIES.has(src.personality) ? src.personality : DEFAULTS.personality,
            soundEnabled: typeof src.soundEnabled === 'boolean' ? src.soundEnabled : DEFAULTS.soundEnabled,
        };
    }

    function adjustHex(hex, amount) {
        const clean = hex.replace('#', '');
        const num = parseInt(clean, 16);
        const r = Math.min(255, Math.max(0, (num >> 16) + amount));
        const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + amount));
        const b = Math.min(255, Math.max(0, (num & 0xff) + amount));
        return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
    }

    function getResolvedPalette(cfg = get()) {
        const base = PALETTES.find(p => p.id === cfg.palette) || PALETTES[0];
        if (isValidHex(cfg.customColor)) {
            return {
                ...base,
                headTop: adjustHex(cfg.customColor, 48),
                headMid: cfg.customColor,
                headBot: adjustHex(cfg.customColor, -42),
            };
        }
        return base;
    }

    function getResolvedUltimate(cfg = get()) {
        if (cfg.ultimate && cfg.ultimate !== 'auto') return cfg.ultimate;
        if (cfg.headgear === 'thor_helmet' || cfg.handgear === 'mjolnir' || cfg.archetype === 'superheroe') {
            return 'thor';
        }
        if (cfg.vehicle === 'ufo' || cfg.vehicle === 'rocket' || cfg.archetype === 'astronauta') {
            return 'hyperdrive';
        }
        if (cfg.archetype === 'humano' || cfg.personality === 'profe') {
            return 'profe';
        }
        return 'cosmic';
    }

    function pickPhrase(kind, cfg = get()) {
        const bank = PHRASES[cfg.personality] || PHRASES.amigable;
        const pool = bank[kind] || PHRASES.amigable[kind] || [];
        if (!pool.length) return '';
        return pool[Math.floor(Math.random() * pool.length)];
    }

    function load() {
        if (currentConfig) return { ...currentConfig };
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                currentConfig = sanitizeConfig(JSON.parse(raw));
                return { ...currentConfig };
            }
        } catch (_err) {
            // Ignore localStorage restrictions
        }
        currentConfig = { ...DEFAULTS };
        return { ...currentConfig };
    }

    function get() {
        return load();
    }

    function scheduleCloudSync(cfg) {
        window.clearTimeout(cloudSyncTimer);
        cloudSyncTimer = window.setTimeout(async () => {
            try {
                if (!window.SupabaseClient || typeof window.SupabaseClient.updateUserProfile !== 'function') return;
                const user = window.SupabaseClient.getSessionUserSync?.();
                if (!user) return;
                await window.SupabaseClient.updateUserProfile({ cosmito_config: cfg });
            } catch (_err) {
                // Non-blocking: local config stays active even if DB migration hasn't run yet
            }
        }, 700);
    }

    function save(partial, options = {}) {
        const { syncCloud = true } = options;
        const next = sanitizeConfig({ ...get(), ...(partial || {}) });
        currentConfig = next;
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch (_err) {
            // Ignore storage quota errors
        }
        if (syncCloud) scheduleCloudSync(next);
        window.dispatchEvent(new CustomEvent('spacelab:cosmito-config-changed', { detail: { ...next } }));
        return { ...next };
    }

    function reset() {
        return save({ ...DEFAULTS });
    }

    function applyPreset(presetId) {
        const preset = PRESETS.find(p => p.id === presetId);
        if (!preset) return get();
        return save({ ...preset.config, customColor: '' });
    }

    function randomize() {
        const pick = (arr) => arr[Math.floor(Math.random() * arr.length)].id;
        const funNames = ['Cosmito', 'Thorito', 'Astro', 'Volt', 'Capitán A4', 'Profe Nova', 'Rayito', 'Chispa', 'Nébula'];
        return save({
            name: funNames[Math.floor(Math.random() * funNames.length)],
            archetype: pick(ARCHETYPES),
            palette: pick(PALETTES),
            customColor: '',
            headgear: pick(HEADGEAR),
            backgear: pick(BACKGEAR),
            handgear: pick(HANDGEAR),
            vehicle: pick(VEHICLES),
            ultimate: 'auto',
            personality: pick(PERSONALITIES),
        });
    }

    async function syncFromAccount() {
        try {
            if (!window.SupabaseClient || typeof window.SupabaseClient.getUserProfile !== 'function') return;
            const profile = await window.SupabaseClient.getUserProfile();
            if (profile && profile.cosmito_config && typeof profile.cosmito_config === 'object' && Object.keys(profile.cosmito_config).length > 0) {
                save(profile.cosmito_config, { syncCloud: false });
            }
        } catch (_err) {
            // Ignore when unauthenticated or column not yet migrated
        }
    }

    window.addEventListener('spacelab:account-changed', () => {
        window.setTimeout(syncFromAccount, 300);
    });

    return {
        DEFAULTS,
        PALETTES,
        ARCHETYPES,
        HEADGEAR,
        BACKGEAR,
        HANDGEAR,
        VEHICLES,
        ULTIMATES,
        PERSONALITIES,
        PRESETS,
        get,
        save,
        reset,
        applyPreset,
        randomize,
        sanitizeConfig,
        getResolvedPalette,
        getResolvedUltimate,
        pickPhrase,
        syncFromAccount,
    };
})();
