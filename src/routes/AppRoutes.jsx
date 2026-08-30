import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Public Pages
import Home from '../pages/Home';
import Login from '../pages/Login';
import Teams from '../pages/Teams';
import TeamDetails from '../pages/TeamDetails';
import Players from '../pages/Players';
import Matches from '../pages/Matches';
import MatchDetails from '../pages/MatchDetails';
import LiveScore from '../pages/LiveScore';
import Results from '../pages/Results';
import PointsTable from '../pages/PointsTable';
import Statistics from '../pages/Statistics';

// Admin Pages
import AdminDashboard from '../pages/admin/Dashboard';
import AdminTournament from '../pages/admin/Tournament';
import AdminTeams from '../pages/admin/Teams';
import AdminPlayers from '../pages/admin/Players';
import AdminMatches from '../pages/admin/Matches';
import AdminScoring from '../pages/admin/Scoring';

// Route Guard
import ProtectedRoute from '../components/ProtectedRoute';

export const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Tournament Routes */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/teams" element={<Teams />} />
      <Route path="/teams/:id" element={<TeamDetails />} />
      <Route path="/players" element={<Players />} />
      <Route path="/matches" element={<Matches />} />
      <Route path="/matches/:id" element={<MatchDetails />} />
      <Route path="/live" element={<LiveScore />} />
      <Route path="/results" element={<Results />} />
      <Route path="/points-table" element={<PointsTable />} />
      <Route path="/statistics" element={<Statistics />} />

      {/* Protected Admin Suite Routes (Requires Login) */}
      <Route path="/admin" element={
        <ProtectedRoute>
          <AdminDashboard />
        </ProtectedRoute>
      } />
      <Route path="/admin/tournament" element={
        <ProtectedRoute>
          <AdminTournament />
        </ProtectedRoute>
      } />
      <Route path="/admin/teams" element={
        <ProtectedRoute>
          <AdminTeams />
        </ProtectedRoute>
      } />
      <Route path="/admin/players" element={
        <ProtectedRoute>
          <AdminPlayers />
        </ProtectedRoute>
      } />
      <Route path="/admin/matches" element={
        <ProtectedRoute>
          <AdminMatches />
        </ProtectedRoute>
      } />
      <Route path="/admin/scoring" element={
        <ProtectedRoute>
          <AdminScoring />
        </ProtectedRoute>
      } />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;
