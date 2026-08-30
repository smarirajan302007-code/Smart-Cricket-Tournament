import { supabase, isSupabaseConfigured } from './supabase';

/**
 * Authentication service checking admin credentials against Supabase admin_users table
 */
export const authService = {
  // Admin Login verifying against admin_users table (default fallback: admin / admin123)
  async adminLogin(username, password) {
    if (!username || !password) {
      throw new Error('Please enter both username and password.');
    }

    if (isSupabaseConfigured()) {
      try {
        const { data, error } = await supabase
          .from('admin_users')
          .select('*')
          .ilike('username', username.trim())
          .eq('password', password.trim())
          .maybeSingle();

        if (error) {
          console.warn('Database admin query warning:', error.message);
        }

        if (data) {
          return {
            id: data.id,
            username: data.username,
            full_name: data.full_name || 'Administrator',
            role: 'admin'
          };
        }
      } catch (err) {
        console.warn('Admin check error:', err.message);
      }
    }

    // Default credential check fallback
    if (
      (username.trim().toLowerCase() === 'admin' || username.trim().toLowerCase() === 'admin@cricket.com') &&
      password.trim() === 'admin123'
    ) {
      return {
        id: 'admin-default',
        username: 'admin',
        full_name: 'Tournament Administrator',
        role: 'admin'
      };
    }

    throw new Error('Invalid Admin Credentials. Please check username and password.');
  },

  // Get all admin users from DB
  async getAdminUsers() {
    if (!isSupabaseConfigured()) return [{ id: '1', username: 'admin', full_name: 'Tournament Administrator' }];
    const { data, error } = await supabase.from('admin_users').select('*').order('created_at', { ascending: true });
    if (error) return [{ id: '1', username: 'admin', full_name: 'Tournament Administrator' }];
    return data || [];
  },

  // Add new admin user into database
  async addAdminUser(username, password, fullName = 'Administrator') {
    const { data, error } = await supabase
      .from('admin_users')
      .insert([{ username: username.trim(), password: password.trim(), full_name: fullName.trim() }])
      .select()
      .single();
    if (error) throw error;
    return data;
  }
};

export default authService;
