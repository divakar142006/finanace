import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://qxtsacmcdabbkeanmkfl.supabase.co';
const supabaseKey = 'sb_publishable_MibtRQGtQZLqfFHy2x18cQ_E9lFIiZJ';

export const supabase = createClient(supabaseUrl, supabaseKey);
