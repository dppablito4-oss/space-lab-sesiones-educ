/* ═══════════════════════════════════════════════════
   COSMITO CONFIG — Personalización, Diálogos por Personaje y Persistencia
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
        { id: 'humano',     label: 'Docente' },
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
        { id: 'none',         label: 'Ninguno' },
        { id: 'stormbreaker', label: 'Hacha Stormbreaker' },
        { id: 'mjolnir',      label: 'Martillo Mjölnir' },
        { id: 'chalk',        label: 'Tiza y mota' },
        { id: 'coffee',       label: 'Taza de café' },
        { id: 'wand',         label: 'Varita estelar' },
        { id: 'pointer',      label: 'Puntero láser' },
    ]);

    const VEHICLES = Object.freeze([
        { id: 'none',         label: 'Sin nave' },
        { id: 'ufo',          label: 'Nave OVNI' },
        { id: 'rocket',       label: 'Cohete' },
        { id: 'cloud_nimbus', label: 'Nube voladora' },
    ]);

    const ULTIMATES = Object.freeze([
        { id: 'auto',       label: 'Según personaje' },
        { id: 'thor',       label: 'Rayos de Thor' },
        { id: 'hyperdrive', label: 'Hipervelocidad' },
        { id: 'profe',      label: 'Lluvia de sellos' },
        { id: 'cosmic',     label: 'Supernova' },
    ]);

    const PERSONALITIES = Object.freeze([
        { id: 'amigable',   label: 'Amigable' },
        { id: 'superheroe', label: 'Nórdico / Héroe' },
        { id: 'profe',      label: 'Docente' },
        { id: 'sarcastico', label: 'Chistoso' },
    ]);

    const PRESETS = Object.freeze([
        {
            id: 'clasico',
            label: 'Cosmito',
            icon: 'cloud',
            config: {
                name: 'Cosmo',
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
            icon: 'bolt',
            config: {
                name: 'Thorcito',
                archetype: 'superheroe',
                palette: 'asgard',
                headgear: 'thor_helmet',
                backgear: 'cape',
                handgear: 'stormbreaker',
                vehicle: 'none',
                ultimate: 'thor',
                personality: 'superheroe',
            },
        },
        {
            id: 'astronauta',
            label: 'Comandante',
            icon: 'ufo',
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
            icon: 'glasses',
            config: {
                name: 'Profe',
                archetype: 'humano',
                palette: 'humano',
                headgear: 'glasses',
                backgear: 'none',
                handgear: 'chalk',
                vehicle: 'none',
                ultimate: 'profe',
                personality: 'profe',
            },
        },
        {
            id: 'iron',
            label: 'Iron-Bot',
            icon: 'rocket',
            config: {
                name: 'Iron',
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
            label: 'Mago',
            icon: 'sparkle',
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
        name: 'Cosmo',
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

    // Character-specific lore & dialogue banks
    const CHARACTER_DIALOGUES = Object.freeze({
        thor: {
            annoyed: [
                '¡Por las barbas de Odín, deja de sacudirme!',
                '¡Ni las tormentas de Jotunheim me marean así!',
                '¡Cuidado, mortal de Midgard, estás tentando al trueno!',
            ],
            angry: [
                '¡Siento el relámpago de Asgard recorriendo mis venas!',
                '¡Ni Loki se atrevió a molestarme tanto!',
                '¡Un golpe más y abriré el cielo sobre tu pantalla!',
            ],
            fury: [
                '¡POR ODÍN Y LOS NUEVE REINOS! ¡Sufre la ira del trueno!',
                '¡HEIMDALL, ABRE EL BIFROST! ¡Tormenta de Asgard!',
                '¡EL PODER DE STORMBREAKER CAE SOBRE MIDGARD!',
            ],
            petted: [
                'Incluso el Dios del Trueno disfruta un buen cariñito.',
                'Has apaciguado la tormenta de Asgard, noble docente.',
                '¡Por Valhala! Ese gesto merece una sesión legendaria.',
            ],
            bonked: [
                '¡AUCH! ¡Ni un gigante de hielo pega tan traicionero!',
                '¡BONK! ¡¿Osas golpear al hijo de Odín?!',
                '¡Mi casco alado resonó hasta el Valhala!',
            ],
            shipBoard: [
                '¡A bordo del drakkar estelar! Rumbo a los Nueve Reinos.',
                'Hoy me provoca patrullar Midgard desde mi nave.',
            ],
            shipLand: [
                'Aterrizando en Midgard para vigilar tus sesiones.',
                'Mejor camino un rato con mi hacha en mano.',
            ],
            idle: [
                '¡Forjemos una sesión digna del Valhala!',
                'Ni los trucos de Loki arruinarán tus criterios CNEB.',
                'Si necesitas ayuda, invócame con un clic.',
                'Odín aprueba una buena secuencia didáctica.',
            ],
            saved: '¡Por Odín! Sesión guardada en los anales de Asgard.',
            generated: '¡Forjada como el mismísimo Stormbreaker! Tu sesión A4 está lista.',
            exercises: [
                { action: 'thor-juggle', dur: 2500, text: '¡Hacha de mano en mano! Calentando brazos de Asgard.' },
                { action: 'thor-bifrost', dur: 2800, fx: 'bifrost', text: '¡Heimdall, abre el Bifrost! Estirándome entre reinos.' },
                { action: 'stretching', dur: 2000, text: '¡Estirando la capa antes de la próxima batalla docente!' },
            ],
        },
        profe: {
            annoyed: [
                '¡Oye, que se me cae la tiza y el café!',
                '¡Tranquilo, colega, que me mareas!',
                '¡Así no voy a poder revisar la rúbrica!',
            ],
            angry: [
                '¡A la dirección si me sigues molestando!',
                '¡Voy a sacar el plumón rojo, ah!',
                '¡Un toque más y pongo práctica calificada sorpresa!',
            ],
            fury: [
                '¡SE ACABÓ EL RECREO! ¡Lluvia de sellos para toda la pantalla!',
                '¡ATENCIÓN EN AULA! ¡Orden, por favor!',
            ],
            petted: [
                'Uff, gracias, colega, necesitaba ese respiro.',
                'Así sí da gusto planificar hasta tarde.',
                '¡Qué buena onda! Seguimos con las sesiones.',
            ],
            bonked: [
                '¡Oye! ¡Mis lentes!',
                '¡AUCH! ¡Eso va directo al registro anecdotario!',
                '¡Hey, respeta la hora pedagógica!',
            ],
            shipBoard: [
                '¡Subiendo a la nave para llegar temprano al colegio!',
                'Hoy vuelo directo hacia el aula.',
            ],
            shipLand: [
                'De vuelta al escritorio docente.',
                'Estirando las piernas entre clases.',
            ],
            idle: [
                '¿Preparamos una lista de cotejo bien clara?',
                'Un cafecito y dejamos tu hoja A4 impecable.',
                '¿Revisamos los desempeños del CNEB?',
            ],
            saved: '¡Sesión guardada! Lista para la carpeta pedagógica.',
            generated: '¡Sesión lista en A4! Solo falta tu toque docente.',
            exercises: [
                { action: 'profe-chalk', dur: 2600, fx: 'chalk', text: 'Escribiendo esquemas en la pizarra con tiza...' },
                { action: 'thor-juggle', dur: 2200, fx: 'chalk', text: '¡Malabares con la tiza mientras llega el recreo!' },
                { action: 'stretching', dur: 1950, text: '¡Pausa activa docente! Estirando espalda y hombros.' },
            ],
        },
        astronauta: {
            annoyed: [
                '¡Houston, tenemos turbulencia severa!',
                '¡Cuidado con el casco, me estás sacudiendo!',
                '¡Alerta de mareo en gravedad cero!',
            ],
            angry: [
                '¡Sobrecarga en los propulsores! ¡Detente!',
                '¡Nivel de paciencia orbital en zona roja!',
                '¡Activando protocolo de defensa espacial!',
            ],
            fury: [
                '¡SALTO A HIPERVELOCIDAD ACTIVADO! ¡Agárrate!',
                '¡RAYO TRACTOR AL MÁXIMO PODER!',
            ],
            petted: [
                'Telemetría estabilizada. ¡Gracias por el cariñito!',
                'Sensores de ánimo al 100%, comandante.',
            ],
            bonked: [
                '¡Impacto de meteorito en el casco!',
                '¡BONK! ¡Casi rompes mi visera espacial!',
            ],
            shipBoard: [
                '¡Subiendo a la nave! Motores de plasma encendidos.',
                'Decidí dar una vuelta orbital en mi nave.',
            ],
            shipLand: [
                'Aterrizaje lunar completado. A caminar un rato.',
                'Nave estacionada en órbita baja.',
            ],
            idle: [
                'Explorando la galaxia del Currículo Nacional.',
                '¿Despegamos una nueva sesión de aprendizaje?',
                'Sistemas listos para exportar a Word y PDF.',
            ],
            saved: '¡Misión cumplida! Sesión respaldada en la nube.',
            generated: '¡Despegue exitoso! Tu sesión A4 está en órbita.',
            exercises: [
                { action: 'astro-float', dur: 2600, text: '¡Flotando en gravedad cero! 360° cósmicos.' },
                { action: 'jumping', dur: 1800, text: '¡Saltitos lunares de entrenamiento!' },
                { action: 'stretching', dur: 1950, text: 'Calibrando el traje espacial...' },
            ],
        },
        mago: {
            annoyed: [
                '¡Cuidado, vas a derramar mi poción de ideas!',
                '¡Oye, me despeinas el sombrero encantado!',
            ],
            angry: [
                '¡Mis runas están chispeando de furia!',
                '¡No provoques a un hechicero del CNEB!',
            ],
            fury: [
                '¡SUPERNOVA ARCANA! ¡Que brillen las runas!',
                '¡HECHIZO DE TORMENTA DESATADO!',
            ],
            petted: [
                '¡Oh! Ese cariñito recarga mi mana al instante.',
                'Gracias, aprendiz de las artes pedagógicas.',
            ],
            bonked: [
                '¡AUCH! ¡Me torciste el sombrero mágico!',
                '¡BONK! ¡Te voy a convertir en rúbrica en blanco!',
            ],
            shipBoard: [
                '¡Invocando mi montura mágica para flotar!',
            ],
            shipLand: [
                'Descendiendo suavemente al grimorio.',
            ],
            idle: [
                '¿Conjuramos una sesión brillante juntos?',
                'Mi grimorio tiene ideas frescas para tu clase.',
            ],
            saved: '¡Sellado con magia en tu biblioteca!',
            generated: '¡Abracadabra! Tu sesión A4 cobró vida.',
            exercises: [
                { action: 'mage-cast', dur: 2500, fx: 'magic', text: '¡Practicando hechizos de creatividad con mi varita!' },
                { action: 'stretching', dur: 1950, text: 'Acomodando el sombrero y recargando mana...' },
            ],
        },
        cosmito: {
            annoyed: [
                '¡Oye, me mareo un poquito!',
                '¡Suave, porfa, que pierdo la órbita!',
            ],
            angry: [
                '¡Ya basta de sacudirme!',
                '¡Oye! ¡Se me están cruzando los cables!',
                '¡Un toque más y libero mi energía!',
            ],
            fury: [
                '¡BASTA YA! ¡Modo supernova cósmica activado!',
                '¡Me hiciste enojar! ¡Ahí va mi poder!',
            ],
            petted: [
                'Mmm... ¡qué rico cariñito! Gracias.',
                '¡Jeje! Así da gusto planificar contigo.',
            ],
            bonked: [
                '¡AUCH! ¡Oye, eso dolió!',
                '¡BONK! ¡Mi visera no es piñata!',
            ],
            shipBoard: [
                '¡Hoy quiero pasear en mi nave espacial!',
            ],
            shipLand: [
                'Aterrizaje suave. Mejor estiro las piernas.',
            ],
            idle: [
                '¿Armamos una sesión increíble hoy?',
                'Frota mi cabeza si quieres darme cariñito.',
                '¿Necesitas una rúbrica o mejorar un texto?',
            ],
            saved: '¡Sesión guardada! Qué buen trabajo, docente.',
            generated: '¡Sesión lista en hoja A4! Revísala y dale tu toque final.',
            exercises: [
                { action: 'burpees', dur: 2850, text: '¡1, 2, 3... burpees cósmicos!' },
                { action: 'exercising', dur: 2100, text: '¡Sentadillas rápidas! 1, 2, 3...' },
                { action: 'pushups', dur: 2400, text: '¡Planchitas para agarrar fuerza!' },
                { action: 'skipping', dur: 2200, text: '¡Saltando la soga! 1, 2, 3, 4...' },
                { action: 'stretching', dur: 1900, text: '¡Estirando brazos y espalda!' },
            ],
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
        const cleaned = raw.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 18);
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

    function getForeheadLabel(cfg = get()) {
        const base = sanitizeName(cfg.name);
        if (/\bai$/i.test(base)) return base;
        return `${base} AI`;
    }

    function getCharacterTheme(cfg = get()) {
        if (cfg.headgear === 'thor_helmet' || cfg.handgear === 'stormbreaker' || cfg.handgear === 'mjolnir' || (cfg.archetype === 'superheroe' && cfg.personality === 'superheroe')) {
            return 'thor';
        }
        if (cfg.headgear === 'wizard_hat' || cfg.handgear === 'wand') {
            return 'mago';
        }
        if (cfg.archetype === 'humano' || cfg.handgear === 'chalk' || cfg.personality === 'profe') {
            return 'profe';
        }
        if (cfg.archetype === 'astronauta' || cfg.headgear === 'space_helmet') {
            return 'astronauta';
        }
        return 'cosmito';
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
        const theme = getCharacterTheme(cfg);
        if (theme === 'thor') return 'thor';
        if (theme === 'astronauta' || cfg.vehicle === 'ufo' || cfg.vehicle === 'rocket') return 'hyperdrive';
        if (theme === 'profe') return 'profe';
        return 'cosmic';
    }

    function getDialogueBank(cfg = get()) {
        const theme = getCharacterTheme(cfg);
        return CHARACTER_DIALOGUES[theme] || CHARACTER_DIALOGUES.cosmito;
    }

    function pickPhrase(kind, cfg = get()) {
        const bank = getDialogueBank(cfg);
        const value = bank[kind] ?? CHARACTER_DIALOGUES.cosmito[kind];
        if (typeof value === 'string') return value;
        if (Array.isArray(value) && value.length) {
            return value[Math.floor(Math.random() * value.length)];
        }
        return '';
    }

    function getExercises(cfg = get()) {
        const bank = getDialogueBank(cfg);
        return bank.exercises || CHARACTER_DIALOGUES.cosmito.exercises;
    }

    let accountSyncTimer = 0;

    function currentOwner() {
        return window.AccountStorage?.userId?.(window.SupabaseClient) || null;
    }

    function storageKey() {
        const accounts = window.AccountStorage;
        const ownerId = currentOwner();
        return accounts ? accounts.key(STORAGE_KEY, ownerId) : STORAGE_KEY;
    }

    function load() {
        if (currentConfig) return { ...currentConfig };
        try {
            const raw = localStorage.getItem(storageKey());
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
        const ownerId = currentOwner();
        if (!ownerId) return;
        cloudSyncTimer = window.setTimeout(async () => {
            try {
                if (currentOwner() !== ownerId) return;
                if (!window.SupabaseClient || typeof window.SupabaseClient.updateUserProfile !== 'function') return;
                const user = window.SupabaseClient.getSessionUserSync?.();
                if (!user || user.id !== ownerId) return;
                await window.SupabaseClient.updateUserProfile({ cosmito_config: cfg });
            } catch (_err) {
                // Non-blocking
            }
        }, 700);
    }

    function save(partial, options = {}) {
        const { syncCloud = true } = options;
        const next = sanitizeConfig({ ...get(), ...(partial || {}) });
        currentConfig = next;
        try {
            localStorage.setItem(storageKey(), JSON.stringify(next));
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
        const funNames = ['Cosmo', 'Thorcito', 'Astro', 'Volt', 'Profe', 'Merlín', 'Rayito', 'OdinBot'];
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
        const ownerId = currentOwner();
        if (!ownerId) return;
        try {
            if (!window.SupabaseClient || typeof window.SupabaseClient.getUserProfile !== 'function') return;
            const profile = await window.SupabaseClient.getUserProfile();
            if (currentOwner() !== ownerId) return;
            if (profile && profile.cosmito_config && typeof profile.cosmito_config === 'object' && Object.keys(profile.cosmito_config).length > 0) {
                save(profile.cosmito_config, { syncCloud: false });
            }
        } catch (_err) {
            // Ignore
        }
    }

    window.addEventListener('spacelab:account-changed', () => {
        // Cada cuenta tiene su propia configuración local; descarta la en memoria y timers pendientes.
        window.clearTimeout(cloudSyncTimer);
        window.clearTimeout(accountSyncTimer);
        currentConfig = null;
        window.dispatchEvent(new CustomEvent('spacelab:cosmito-config-changed', { detail: load() }));
        accountSyncTimer = window.setTimeout(syncFromAccount, 300);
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
        getForeheadLabel,
        getCharacterTheme,
        getResolvedPalette,
        getResolvedUltimate,
        pickPhrase,
        getExercises,
        syncFromAccount,
    };
})();
