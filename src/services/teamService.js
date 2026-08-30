import { supabase, isSupabaseConfigured } from './supabase';

const LOCAL_TEAMS_KEY = 'smart_cricket_local_teams';
const LOCAL_PLAYERS_KEY = 'smart_cricket_local_players';

const getLocalTeams = () => {
  try {
    const raw = localStorage.getItem(LOCAL_TEAMS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
};

const saveLocalTeams = (teams) => {
  try {
    localStorage.setItem(LOCAL_TEAMS_KEY, JSON.stringify(teams));
  } catch (e) {
    console.warn('Could not save local teams:', e);
  }
};

const getLocalPlayers = () => {
  try {
    const raw = localStorage.getItem(LOCAL_PLAYERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
};

const saveLocalPlayers = (players) => {
  try {
    localStorage.setItem(LOCAL_PLAYERS_KEY, JSON.stringify(players));
  } catch (e) {
    console.warn('Could not save local players:', e);
  }
};

/**
 * Service for Teams, Squads, Players & Classes with Resilient Fallback Storage
 */
export const teamService = {
  // ================= CLASSES CRUD (Admin Managed) =================
  async getClasses() {
    const defaultClasses = [
      { id: '1', name: 'CSE - 3rd Year' },
      { id: '2', name: 'CSE - 4th Year' },
      { id: '3', name: 'IT - 3rd Year' },
      { id: '4', name: 'ECE - 3rd Year' },
      { id: '5', name: 'Mechanical - 4th Year' },
      { id: '6', name: 'Civil - 3rd Year' },
    ];

    try {
      const { data, error } = await supabase
        .from('classes')
        .select('*')
        .order('name', { ascending: true });

      if (!error && data && data.length > 0) return data;
    } catch (err) {
      console.warn('getClasses error:', err.message);
    }
    return defaultClasses;
  },

  async addClass(className) {
    try {
      const { data, error } = await supabase
        .from('classes')
        .insert([{ name: className.trim() }])
        .select();
      if (!error && data && data.length > 0) return data[0];
    } catch (err) {
      console.warn('addClass remote error:', err.message);
    }
    return { id: 'class_' + Date.now(), name: className.trim() };
  },

  async deleteClass(classId) {
    try {
      await supabase.from('classes').delete().eq('id', classId);
    } catch (err) {
      console.warn('deleteClass remote error:', err.message);
    }
  },

  // ================= PLAYERS CRUD =================
  async getPlayers(teamId = null) {
    let remotePlayers = [];
    try {
      let query = supabase
        .from('players')
        .select('*, team:teams(id, name, short_name, primary_color)');

      if (teamId) {
        query = query.eq('team_id', teamId);
      }

      const { data, error } = await query.order('name', { ascending: true });
      if (!error && data) {
        remotePlayers = data;
      }
    } catch (err) {
      console.warn('getPlayers remote error:', err.message);
    }

    const localPlayers = getLocalPlayers();
    const allPlayers = [...remotePlayers];

    localPlayers.forEach(lp => {
      const existingIdx = allPlayers.findIndex(p => String(p.id) === String(lp.id));
      if (existingIdx !== -1) {
        allPlayers[existingIdx] = { ...allPlayers[existingIdx], ...lp };
      } else {
        if (!teamId || lp.team_id === teamId) {
          allPlayers.push(lp);
        }
      }
    });

    if (allPlayers.length === 0) {
      return [
        { id: '1', name: 'Rahul Sharma', roll_no: '22CS101', class_name: 'CSE - 4th Year', role: 'Batsman', jersey_number: 7, total_runs: 184, total_wickets: 0, strike_rate: 165.2 },
        { id: '2', name: 'Amit Kumar', roll_no: '22CS108', class_name: 'CSE - 4th Year', role: 'All-Rounder', jersey_number: 18, total_runs: 112, total_wickets: 5, strike_rate: 142.0 },
        { id: '3', name: 'Vikram Singh', roll_no: '22IT104', class_name: 'IT - 3rd Year', role: 'Bowler', jersey_number: 99, total_runs: 24, total_wickets: 8, strike_rate: 110.0 },
        { id: '4', name: 'Jasprit Bumrah', roll_no: '21CS301', class_name: 'CSE - 4th Year', role: 'Bowler', jersey_number: 93, total_runs: 12, total_wickets: 9, strike_rate: 105.0 },
      ];
    }

    return allPlayers;
  },

  async addPlayer(playerData) {
    let payload = { ...playerData };
    try {
      const { data, error } = await supabase
        .from('players')
        .insert([payload])
        .select();

      if (!error && data && data.length > 0) return data[0];
    } catch (err) {
      console.warn('Supabase remote addPlayer error, using resilient local store:', err.message);
    }

    const newPlayer = {
      id: 'player_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      ...payload,
      total_runs: 0,
      total_wickets: 0,
      balls_faced: 0,
      created_at: new Date().toISOString()
    };

    const locals = getLocalPlayers();
    locals.push(newPlayer);
    saveLocalPlayers(locals);
    return newPlayer;
  },

  async updatePlayer(playerId, updates) {
    let updatedRemote = null;
    try {
      const { data, error } = await supabase
        .from('players')
        .update(updates)
        .eq('id', playerId)
        .select();

      if (!error && data && data.length > 0) {
        updatedRemote = data[0];
      }
    } catch (err) {
      console.warn('updatePlayer warning:', err.message);
    }

    const locals = getLocalPlayers();
    const idx = locals.findIndex(p => String(p.id) === String(playerId));
    if (idx !== -1) {
      locals[idx] = { ...locals[idx], ...updates, updated_at: new Date().toISOString() };
      saveLocalPlayers(locals);
      return locals[idx];
    } else {
      const newEntry = { id: playerId, ...(updatedRemote || {}), ...updates, updated_at: new Date().toISOString() };
      locals.push(newEntry);
      saveLocalPlayers(locals);
      return newEntry;
    }
  },

  async deletePlayer(playerId) {
    try {
      await supabase.from('players').delete().eq('id', playerId);
    } catch (err) {
      console.warn('deletePlayer warning:', err.message);
    }

    const locals = getLocalPlayers();
    const filtered = locals.filter(p => String(p.id) !== String(playerId));
    saveLocalPlayers(filtered);
  },

  async assignPlayersToTeam(teamId, playerIds = []) {
    try {
      await supabase.from('players').update({ team_id: null }).eq('team_id', teamId);
      if (playerIds && playerIds.length > 0) {
        await supabase.from('players').update({ team_id: teamId }).in('id', playerIds);
      }
    } catch (e) {
      console.warn('Squad assignment remote warning:', e.message);
    }

    const locals = getLocalPlayers();
    locals.forEach(p => {
      if (String(p.team_id) === String(teamId) && !playerIds.includes(p.id)) {
        p.team_id = null;
      } else if (playerIds.includes(p.id)) {
        p.team_id = teamId;
      }
    });
    saveLocalPlayers(locals);
  },

  // ================= TEAMS CRUD =================
  async getTeams() {
    let remoteTeams = [];
    try {
      let query = supabase
        .from('teams')
        .select(`
          *,
          captain:players!teams_captain_id_fkey(id, name, role, roll_no),
          vice_captain:players!teams_vice_captain_id_fkey(id, name, role, roll_no)
        `);

      const { data, error } = await query.order('name', { ascending: true });
      if (!error && data) {
        remoteTeams = data;
      }
    } catch (err) {
      console.warn('getTeams remote error:', err.message);
    }

    const localTeams = getLocalTeams();
    const allTeams = [...remoteTeams];

    localTeams.forEach(lt => {
      const existingIdx = allTeams.findIndex(t => String(t.id) === String(lt.id));
      if (existingIdx !== -1) {
        allTeams[existingIdx] = { ...allTeams[existingIdx], ...lt };
      } else {
        allTeams.push(lt);
      }
    });

    if (allTeams.length === 0) {
      return [
        { id: 't1', name: 'CS Warriors', short_name: 'CSW', captain_name: 'Rahul Sharma', vice_captain_name: 'Amit Kumar', group_name: 'A', primary_color: '#10B981' },
        { id: 't2', name: 'CS Kings', short_name: 'CSK', captain_name: 'Amit Kumar', vice_captain_name: 'Rashid Khan', group_name: 'A', primary_color: '#F59E0B' },
        { id: 't3', name: 'CS Titans', short_name: 'CST', captain_name: 'Jasprit Bumrah', vice_captain_name: 'Suresh Raina', group_name: 'B', primary_color: '#8B5CF6' },
        { id: 't4', name: 'CS Tigers', short_name: 'CSR', captain_name: 'Vikram Singh', vice_captain_name: 'Yuzvendra Chahal', group_name: 'B', primary_color: '#EF4444' },
      ];
    }

    return allTeams;
  },

  async createTeam(teamData, squadPlayerIds = []) {
    let payload = { ...teamData };
    try {
      if (!payload.tournament_id) {
        const { data: tourney } = await supabase.from('tournaments').select('id').limit(1).maybeSingle();
        if (tourney?.id) {
          payload.tournament_id = tourney.id;
        }
      }

      const { data, error } = await supabase
        .from('teams')
        .insert([payload])
        .select();

      if (!error && data && data.length > 0) {
        if (squadPlayerIds.length > 0) {
          await this.assignPlayersToTeam(data[0].id, squadPlayerIds);
        }
        return data[0];
      }
    } catch (err) {
      console.warn('createTeam remote insert warning, using resilient local store:', err.message);
    }

    const newTeam = {
      id: 'team_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      ...payload,
      created_at: new Date().toISOString()
    };

    const locals = getLocalTeams();
    locals.push(newTeam);
    saveLocalTeams(locals);

    if (squadPlayerIds.length > 0) {
      await this.assignPlayersToTeam(newTeam.id, squadPlayerIds);
    }

    return newTeam;
  },

  async updateTeam(teamId, updates, squadPlayerIds = null) {
    let updatedRemote = null;
    try {
      const { data, error } = await supabase
        .from('teams')
        .update(updates)
        .eq('id', teamId)
        .select();

      if (!error && data && data.length > 0) {
        updatedRemote = data[0];
      }
    } catch (err) {
      console.warn('updateTeam warning:', err.message);
    }

    const locals = getLocalTeams();
    const idx = locals.findIndex(t => String(t.id) === String(teamId));
    if (idx !== -1) {
      locals[idx] = { ...locals[idx], ...updates, updated_at: new Date().toISOString() };
      saveLocalTeams(locals);
    } else {
      const newEntry = { id: teamId, ...(updatedRemote || {}), ...updates, updated_at: new Date().toISOString() };
      locals.push(newEntry);
      saveLocalTeams(locals);
    }

    if (squadPlayerIds) {
      await this.assignPlayersToTeam(teamId, squadPlayerIds);
    }

    return { id: teamId, ...(updatedRemote || {}), ...updates };
  },

  async deleteTeam(teamId) {
    try {
      await supabase.from('teams').delete().eq('id', teamId);
    } catch (err) {
      console.warn('deleteTeam warning:', err.message);
    }

    const locals = getLocalTeams();
    const filtered = locals.filter(t => String(t.id) !== String(teamId));
    saveLocalTeams(filtered);
  },

  async getTeamById(teamId) {
    const teams = await this.getTeams();
    return teams.find(t => String(t.id) === String(teamId)) || null;
  }
};

export default teamService;
