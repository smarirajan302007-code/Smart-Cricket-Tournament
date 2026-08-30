import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Determine if valid Supabase credentials have been configured
export const isSupabaseConfigured = () => {
  return (
    Boolean(supabaseUrl) &&
    Boolean(supabaseAnonKey) &&
    !supabaseUrl.includes('your-project-id') &&
    !supabaseUrl.includes('sample-cricket-project')
  );
};

// Create and export the Supabase client singleton
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-anon-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
    realtime: {
      params: {
        eventsPerSecond: 10,
      },
    },
  }
);

// Health check utility for connectivity testing
export const checkSupabaseConnection = async () => {
  if (!isSupabaseConfigured()) {
    return {
      connected: false,
      message: 'Supabase URL or Anon Key is missing or using placeholder values in .env',
    };
  }

  try {
    // Attempt a light ping against profiles or tournaments table
    const { error } = await supabase.from('tournaments').select('count', { count: 'exact', head: true });
    if (error && error.code !== 'PGRST116') {
      // If table doesn't exist yet (schema not created), connection still works
      if (error.message?.includes('does not exist') || error.code === '42P01') {
        return {
          connected: true,
          schemaReady: false,
          message: 'Connected to Supabase! Database tables need to be created (Phase 2).',
        };
      }
      return {
        connected: false,
        message: error.message || 'Error connecting to Supabase',
      };
    }
    return {
      connected: true,
      schemaReady: true,
      message: 'Successfully connected to Supabase database & Realtime engine!',
    };
  } catch (err) {
    return {
      connected: false,
      message: err.message || 'Network error connecting to Supabase',
    };
  }
};

export default supabase;
