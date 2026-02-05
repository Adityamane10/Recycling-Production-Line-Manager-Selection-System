import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import './SkillHeatmap.css';

function SkillHeatmap({ rankings }) {
  const barData = rankings.map((candidate) => ({
    name: candidate.name.split(' ')[0],
    Crisis: parseFloat(candidate.crisis_management_score?.toFixed(1) || 0),
    Sustainability: parseFloat(candidate.sustainability_score?.toFixed(1) || 0),
    Motivation: parseFloat(candidate.team_motivation_score?.toFixed(1) || 0)
  }));

  const avgScores = {
    crisis: rankings.reduce((sum, c) => sum + (c.crisis_management_score || 0), 0) / rankings.length,
    sustainability: rankings.reduce((sum, c) => sum + (c.sustainability_score || 0), 0) / rankings.length,
    motivation: rankings.reduce((sum, c) => sum + (c.team_motivation_score || 0), 0) / rankings.length
  };

  const radarData = [
    { skill: 'Crisis Management', score: avgScores.crisis.toFixed(1) },
    { skill: 'Sustainability', score: avgScores.sustainability.toFixed(1) },
    { skill: 'Team Motivation', score: avgScores.motivation.toFixed(1) }
  ];

  return (
    <div className="heatmap-container">
      <div className="chart-wrapper">
        <h3>Score Comparison - Top 10</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={barData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis domain={[0, 100]} />
            <Tooltip />
            <Legend />
            <Bar dataKey="Crisis" fill="#ef4444" />
            <Bar dataKey="Sustainability" fill="#10b981" />
            <Bar dataKey="Motivation" fill="#3b82f6" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-wrapper">
        <h3>Average Skill Scores</h3>
        <ResponsiveContainer width="100%" height={300}>
          <RadarChart data={radarData}>
            <PolarGrid />
            <PolarAngleAxis dataKey="skill" />
            <PolarRadiusAxis domain={[0, 100]} />
            <Radar name="Average Score" dataKey="score" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.6} />
            <Tooltip />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default SkillHeatmap;
