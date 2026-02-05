import { useState } from 'react';
import { Button } from '@mantine/core';
import './CandidateCards.css';

function CandidateCards({ rankings }) {
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const handleShare = (candidate) => {
    const shareText = `🌱 Candidate Recommendation\n\nName: ${candidate.name}\nPosition: ${candidate.current_position}\nExperience: ${candidate.years_experience} years\n\n📊 Scores:\n• Crisis Management: ${candidate.crisis_management_score?.toFixed(1)}/100\n• Sustainability: ${candidate.sustainability_score?.toFixed(1)}/100\n• Team Motivation: ${candidate.team_motivation_score?.toFixed(1)}/100\n• Overall: ${candidate.overall_score?.toFixed(1)}/100\n\n📧 Contact: ${candidate.email}\n📞 Phone: ${candidate.phone}\n\nSkills: ${candidate.skills}\nCertifications: ${candidate.certifications}`;
    
    if (navigator.share) {
      navigator.share({
        title: `Candidate: ${candidate.name}`,
        text: shareText
      }).catch(() => {
        copyToClipboard(shareText, candidate.name);
      });
    } else {
      copyToClipboard(shareText, candidate.name);
    }
  };

  const copyToClipboard = (text, name) => {
    navigator.clipboard.writeText(text).then(() => {
      alert(`✅ ${name}'s profile copied to clipboard! You can now share it with HR.`);
    }).catch(() => {
      alert(`📋 Share ${name}'s profile:\n\n${text}`);
    });
  };

  const filteredCandidates = rankings.filter(candidate => {
    const matchesSearch = candidate.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         candidate.current_position.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filter === 'all') return matchesSearch;
    if (filter === 'top') return candidate.overall_score >= 85 && matchesSearch;
    if (filter === 'experienced') return candidate.years_experience >= 10 && matchesSearch;
    return matchesSearch;
  });

  return (
    <div className="candidate-cards-container">
      <div className="filters">
        <input
          type="text"
          placeholder="Search by name or position..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
        <div className="filter-buttons">
          <button 
            className={filter === 'all' ? 'active' : ''} 
            onClick={() => setFilter('all')}
          >
            All ({rankings.length})
          </button>
          <button 
            className={filter === 'top' ? 'active' : ''} 
            onClick={() => setFilter('top')}
          >
            Top Performers
          </button>
          <button 
            className={filter === 'experienced' ? 'active' : ''} 
            onClick={() => setFilter('experienced')}
          >
            10+ Years Exp
          </button>
        </div>
      </div>

      <div className="cards-grid">
        {filteredCandidates.map((candidate) => (
          <div key={candidate.id} className="candidate-card">
            <div className="card-header">
              <div className="avatar">{candidate.name.split(' ').map(n => n[0]).join('')}</div>
              <div className="header-info">
                <h3>{candidate.name}</h3>
                <p className="position">{candidate.current_position}</p>
              </div>
              <div className="overall-badge">
                {candidate.overall_score?.toFixed(1)}
              </div>
            </div>

            <div className="card-body">
              <div className="info-row">
                <span className="label">📧 Email:</span>
                <span className="value">{candidate.email}</span>
              </div>
              <div className="info-row">
                <span className="label">📞 Phone:</span>
                <span className="value">{candidate.phone}</span>
              </div>
              <div className="info-row">
                <span className="label">💼 Experience:</span>
                <span className="value">{candidate.years_experience} years</span>
              </div>
              <div className="info-row">
                <span className="label">🎓 Education:</span>
                <span className="value">{candidate.education}</span>
              </div>

              <div className="scores-section">
                <h4>Evaluation Scores</h4>
                <div className="score-item">
                  <span>Crisis Management</span>
                  <div className="score-bar">
                    <div 
                      className="score-fill crisis" 
                      style={{ width: `${candidate.crisis_management_score}%` }}
                    ></div>
                    <span className="score-value">{candidate.crisis_management_score?.toFixed(1)}</span>
                  </div>
                </div>
                <div className="score-item">
                  <span>Sustainability</span>
                  <div className="score-bar">
                    <div 
                      className="score-fill sustainability" 
                      style={{ width: `${candidate.sustainability_score}%` }}
                    ></div>
                    <span className="score-value">{candidate.sustainability_score?.toFixed(1)}</span>
                  </div>
                </div>
                <div className="score-item">
                  <span>Team Motivation</span>
                  <div className="score-bar">
                    <div 
                      className="score-fill motivation" 
                      style={{ width: `${candidate.team_motivation_score}%` }}
                    ></div>
                    <span className="score-value">{candidate.team_motivation_score?.toFixed(1)}</span>
                  </div>
                </div>
              </div>

              <div className="skills-section">
                <h4>Skills</h4>
                <div className="skills-tags">
                  {candidate.skills?.split(', ').slice(0, 5).map((skill, i) => (
                    <span key={i} className="skill-tag">{skill}</span>
                  ))}
                </div>
              </div>

              <div className="certifications-section">
                <h4>Certifications</h4>
                <div className="cert-list">
                  {candidate.certifications?.split(', ').map((cert, i) => (
                    <div key={i} className="cert-item">✓ {cert}</div>
                  ))}
                </div>
              </div>

              <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
                <Button 
                  fullWidth 
                  variant="filled" 
                  color="blue"
                  onClick={() => handleShare(candidate)}
                >
                  📤 Share with HR Team
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default CandidateCards;
