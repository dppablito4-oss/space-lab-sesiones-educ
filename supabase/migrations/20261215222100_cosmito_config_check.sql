-- Limit cosmito_config to a small JSON object
ALTER TABLE public.profiles
    DROP CONSTRAINT IF EXISTS profiles_cosmito_config_check;
ALTER TABLE public.profiles
    ADD CONSTRAINT profiles_cosmito_config_check
    CHECK (jsonb_typeof(cosmito_config) = 'object' AND pg_column_size(cosmito_config) < 2048);
