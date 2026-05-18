import { createClient } from '@supabase/supabase-js';

// 🔌 Pulls your live cloud credentials safely from your hidden .env file
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// 🚀 Initializes and exports the master cloud database connector instance
export const supabase = createClient(supabaseUrl, supabaseAnonKey);