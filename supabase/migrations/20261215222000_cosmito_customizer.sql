-- Add per-user Cosmito AI mascot customization (name, archetype, headgear, spaceship, palette, personality)
ALTER TABLE public.profiles
    ADD COLUMN IF NOT EXISTS cosmito_config JSONB NOT NULL DEFAULT '{}'::jsonb;
