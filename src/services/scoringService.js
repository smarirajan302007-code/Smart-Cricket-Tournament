import { supabase } from './supabase';

/**
 * Service for Live Ball-by-Ball Scoring and Supabase Realtime Subscriptions
 */
export const scoringService = {
  // Record a legal or extra ball
  async recordBall(ballData) {
    const { data, error } = await supabase
      .from('balls')
      .insert([ballData])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Update current innings aggregated score
  async updateInningsScore(inningsId, updates) {
    const { data, error } = await supabase
      .from('innings')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', inningsId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Get ball-by-ball history for an innings
  async getInningsBalls(inningsId) {
    const { data, error } = await supabase
      .from('balls')
      .select(`
        *,
        batsman:players!balls_batsman_id_fkey(id, name),
        bowler:players!balls_bowler_id_fkey(id, name),
        dismissed_player:players!balls_dismissed_player_id_fkey(id, name)
      `)
      .eq('innings_id', inningsId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  // Undo / delete the last recorded delivery
  async deleteLastBall(ballId) {
    const { error } = await supabase
      .from('balls')
      .delete()
      .eq('id', ballId);

    if (error) throw error;
  },

  // Subscribe to Realtime live ball events for an innings or match
  subscribeToInnings(inningsId, onBallInsert, onInningsUpdate) {
    const channel = supabase
      .channel(`live_innings_${inningsId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'balls',
          filter: `innings_id=eq.${inningsId}`,
        },
        (payload) => {
          if (onBallInsert) onBallInsert(payload.new);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'innings',
          filter: `id=eq.${inningsId}`,
        },
        (payload) => {
          if (onInningsUpdate) onInningsUpdate(payload.new);
        }
      )
      .subscribe();

    return channel;
  },

  // Unsubscribe channel helper
  unsubscribe(channel) {
    if (channel) {
      supabase.removeChannel(channel);
    }
  }
};

export default scoringService;
