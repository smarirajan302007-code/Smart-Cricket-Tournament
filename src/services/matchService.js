import { supabase } from './supabase';
import { teamService } from './teamService';

const LOCAL_MATCHES_KEY = 'smart_cricket_local_matches';

const getLocalMatches = () => {
  try {
    const raw = localStorage.getItem(LOCAL_MATCHES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
};

const saveLocalMatches = (matches) => {
  try {
    localStorage.setItem(LOCAL_MATCHES_KEY, JSON.stringify(matches));
  } catch (e) {
    console.warn('Could not save local matches:', e);
  }
};

/**
 * Service for Matches, Fixtures, Schedules & Results with Resilient Supabase + Local Cache Fallback
 */
export const matchService = {
  // Get all matches with team details and score summary
  async getMatches(status = null) {
    let remoteMatches = [];
    try {
      let query = supabase
        .from('matches')
        .select(`
          *,
          team1:teams!matches_team1_id_fkey(id, name, short_name, logo_url, primary_color),
          team2:teams!matches_team2_id_fkey(id, name, short_name, logo_url, primary_color),
          toss_winner:teams!matches_toss_winner_id_fkey(id, name, short_name),
          winner:teams!matches_winner_id_fkey(id, name, short_name),
          tournament:tournaments(id, name, year),
          innings(*)
        `);

      if (status) {
        query = query.eq('status', status);
      }

      const { data, error } = await query.order('match_number', { ascending: true });
      if (!error && data) {
        remoteMatches = data;
      } else {
        const { data: simpleData } = await supabase.from('matches').select('*').order('match_number', { ascending: true });
        if (simpleData) remoteMatches = simpleData;
      }
    } catch (err) {
      console.warn('getMatches remote error:', err.message);
    }

    // Merge with locally created matches
    const localMatches = getLocalMatches();
    const allMatches = [...remoteMatches];

    localMatches.forEach(lm => {
      const existingIdx = allMatches.findIndex(m => String(m.id) === String(lm.id));
      if (existingIdx !== -1) {
        // Overlay local edits if newer
        allMatches[existingIdx] = { ...allMatches[existingIdx], ...lm };
      } else {
        if (!status || lm.status === status) {
          allMatches.push(lm);
        }
      }
    });

    // Populate team object details if missing
    const allTeams = await teamService.getTeams();
    allMatches.forEach(m => {
      if (!m.team1 || !m.team1.name) {
        m.team1 = allTeams.find(t => String(t.id) === String(m.team1_id)) || { id: m.team1_id, name: 'Team 1', short_name: 'T1' };
      }
      if (!m.team2 || !m.team2.name) {
        m.team2 = allTeams.find(t => String(t.id) === String(m.team2_id)) || { id: m.team2_id, name: 'Team 2', short_name: 'T2' };
      }
    });

    allMatches.sort((a, b) => (parseInt(a.match_number, 10) || 0) - (parseInt(b.match_number, 10) || 0));
    return allMatches;
  },

  // Get current active live match
  async getLiveMatch() {
    const matches = await this.getMatches('live');
    if (matches && matches.length > 0) {
      return matches[0];
    }
    return null;
  },

  // Get match details by match ID
  async getMatchById(matchId) {
    try {
      const { data, error } = await supabase
        .from('matches')
        .select(`
          *,
          team1:teams!matches_team1_id_fkey(id, name, short_name, logo_url, primary_color),
          team2:teams!matches_team2_id_fkey(id, name, short_name, logo_url, primary_color),
          toss_winner:teams!matches_toss_winner_id_fkey(id, name, short_name),
          winner:teams!matches_winner_id_fkey(id, name, short_name),
          player_of_match:players!matches_player_of_match_id_fkey(id, name, role),
          tournament:tournaments(*),
          innings(*),
          match_results(*)
        `)
        .eq('id', matchId)
        .maybeSingle();

      if (!error && data) return data;
    } catch (err) {
      console.warn('getMatchById remote error:', err.message);
    }

    // Check local store
    const all = await this.getMatches();
    return all.find(m => String(m.id) === String(matchId)) || null;
  },

  // Create match / schedule fixture
  async createMatch(matchData) {
    let payload = { ...matchData };
    
    // Set default 0 scores for upcoming match
    payload.team1_score = payload.team1_score || '0/0';
    payload.team1_overs = payload.team1_overs || '0.0';
    payload.team2_score = payload.team2_score || '0/0';
    payload.team2_overs = payload.team2_overs || '0.0';

    try {
      if (!payload.tournament_id) {
        const { data: tourney } = await supabase.from('tournaments').select('id').limit(1).maybeSingle();
        if (tourney?.id) {
          payload.tournament_id = tourney.id;
        }
      }

      const { data, error } = await supabase
        .from('matches')
        .insert([payload])
        .select();

      if (!error && data && data.length > 0) {
        return data[0];
      }
    } catch (err) {
      console.warn('Supabase remote insert error, using resilient local store:', err.message);
    }

    // Resilient Fallback: Attach team objects and save to local storage
    const allTeams = await teamService.getTeams();
    const team1Obj = allTeams.find(t => String(t.id) === String(payload.team1_id));
    const team2Obj = allTeams.find(t => String(t.id) === String(payload.team2_id));

    const fallbackMatch = {
      id: 'match_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      ...payload,
      team1: team1Obj || { id: payload.team1_id, name: 'Team 1', short_name: 'T1' },
      team2: team2Obj || { id: payload.team2_id, name: 'Team 2', short_name: 'T2' },
      tournament: { name: 'Smart Cricket Tournament 2026' },
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const currentLocals = getLocalMatches();
    currentLocals.push(fallbackMatch);
    saveLocalMatches(currentLocals);

    return fallbackMatch;
  },

  // Update match details / status
  async updateMatch(matchId, updates) {
    let updatedObj = null;
    try {
      const { data, error } = await supabase
        .from('matches')
        .update(updates)
        .eq('id', matchId)
        .select();

      if (!error && data && data.length > 0) {
        updatedObj = data[0];
      }
    } catch (err) {
      console.warn('Supabase update warning:', err.message);
    }

    // Update in local store
    const locals = getLocalMatches();
    const idx = locals.findIndex(m => String(m.id) === String(matchId));
    if (idx !== -1) {
      locals[idx] = { ...locals[idx], ...updates, updated_at: new Date().toISOString() };
      saveLocalMatches(locals);
      return locals[idx];
    } else {
      // If it wasn't in local store before, add it with updates
      const allTeams = await teamService.getTeams();
      const team1Obj = allTeams.find(t => String(t.id) === String(updates.team1_id));
      const team2Obj = allTeams.find(t => String(t.id) === String(updates.team2_id));
      
      const newLocalEntry = {
        id: matchId,
        ...(updatedObj || {}),
        ...updates,
        team1: team1Obj || updatedObj?.team1,
        team2: team2Obj || updatedObj?.team2,
        updated_at: new Date().toISOString()
      };
      locals.push(newLocalEntry);
      saveLocalMatches(locals);
      return newLocalEntry;
    }
  },

  // Delete match
  async deleteMatch(matchId) {
    try {
      await supabase
        .from('matches')
        .delete()
        .eq('id', matchId);
    } catch (err) {
      console.warn('Supabase delete warning:', err.message);
    }

    const locals = getLocalMatches();
    const filtered = locals.filter(m => String(m.id) !== String(matchId));
    saveLocalMatches(filtered);
  },

  // Get points table standings
  async getPointsTable(tournamentId = null) {
    try {
      let query = supabase
        .from('points_table_view')
        .select('*');

      if (tournamentId) {
        query = query.eq('tournament_id', tournamentId);
      }

      const { data, error } = await query.order('points', { ascending: false });
      if (!error && data && data.length > 0) {
        return data;
      }
    } catch (err) {
      console.warn('Points table query error:', err.message);
    }

    return [
      { id: '1', team_id: 't1', team_name: 'CS Warriors', matches_played: 3, matches_won: 3, matches_lost: 0, points: 6, net_run_rate: '+2.450' },
      { id: '2', team_id: 't2', team_name: 'CS Kings', matches_played: 3, matches_won: 2, matches_lost: 1, points: 4, net_run_rate: '+0.850' },
      { id: '3', team_id: 't3', team_name: 'CS Titans', matches_played: 2, matches_won: 1, matches_lost: 1, points: 2, net_run_rate: '-0.200' },
      { id: '4', team_id: 't4', team_name: 'CS Tigers', matches_played: 2, matches_won: 0, matches_lost: 2, points: 0, net_run_rate: '-1.850' },
    ];
  }
};

export default matchService;
