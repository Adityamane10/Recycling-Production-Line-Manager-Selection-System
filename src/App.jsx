import { useState, useEffect } from 'react';
import './App.css';
import Leaderboard from './components/Leaderboard';
import SkillHeatmap from './components/SkillHeatmap';
import CandidateCards from './components/CandidateCards';

function App() {
  const [rankings, setRankings] = useState([]);

  useEffect(() => {
    Promise.all([
      import('./data/candidates.json'),
      import('./data/evaluations.json')
    ]).then(([candidatesModule, evaluationsModule]) => {
      const candidatesData = candidatesModule.default;
      const evaluationsData = evaluationsModule.default;
      
      const rankedData = candidatesData.map(candidate => {
        const evaluation = evaluationsData.find(e => e.candidate_id === candidate.id);
        const overallScore = evaluation 
          ? (evaluation.crisis_management_score + evaluation.sustainability_score + evaluation.team_motivation_score) / 3
          : 0;
        
        return {
          ...candidate,
          ...evaluation,
          overall_score: overallScore
        };
      }).sort((a, b) => b.overall_score - a.overall_score);
      
      setRankings(rankedData);
    });
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <h1>🌱 Recycling Production Line Manager - Candidate Ranking System</h1>
      </header>

      <main className="app-main">
        <section className="section">
          <h2>🏆 Top 10 Candidates</h2>
          <Leaderboard rankings={rankings.slice(0, 10)} />
        </section>

        <section className="section">
          <h2>📊 Skills Heatmap</h2>
          <SkillHeatmap rankings={rankings.slice(0, 10)} />
        </section>

        <section className="section">
          <h2>👥 All Candidates</h2>
          <CandidateCards rankings={rankings} />
        </section>
      </main>
    </div>
  );
}

export default App;
