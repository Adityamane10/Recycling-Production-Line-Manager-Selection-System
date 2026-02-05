import { useState } from 'react';
import { Table, Badge, Button, Group, TextInput, Select, Modal } from '@mantine/core';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import './Leaderboard.css';

function Leaderboard({ rankings }) {
  const [sortBy, setSortBy] = useState('overall');
  const [sortOrder, setSortOrder] = useState('desc');
  const [filterText, setFilterText] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [modalOpened, setModalOpened] = useState(false);

  const getMedalEmoji = (rank) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `#${rank}`;
  };

  const getScoreColor = (score) => {
    if (score >= 90) return 'green';
    if (score >= 80) return 'blue';
    if (score >= 70) return 'yellow';
    return 'red';
  };

  const handleSort = (column) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('desc');
    }
  };

  const handleRowClick = (candidate) => {
    setSelectedCandidate(candidate);
    setModalOpened(true);
  };

  const getRadarData = (candidate) => [
    { skill: 'Crisis Management', score: candidate.crisis_management_score || 0 },
    { skill: 'Sustainability', score: candidate.sustainability_score || 0 },
    { skill: 'Team Motivation', score: candidate.team_motivation_score || 0 }
  ];

  const getBarData = (candidate) => [
    { category: 'Crisis', score: candidate.crisis_management_score || 0 },
    { category: 'Sustainability', score: candidate.sustainability_score || 0 },
    { category: 'Motivation', score: candidate.team_motivation_score || 0 }
  ];

  const handleShare = (candidate, e) => {
    e.stopPropagation(); // Prevent row click
    const shareText = `🌱 Candidate Recommendation\n\nName: ${candidate.name}\nPosition: ${candidate.current_position}\nExperience: ${candidate.years_experience} years\n\n📊 Scores:\n• Crisis Management: ${candidate.crisis_management_score?.toFixed(1)}/100\n• Sustainability: ${candidate.sustainability_score?.toFixed(1)}/100\n• Team Motivation: ${candidate.team_motivation_score?.toFixed(1)}/100\n• Overall: ${candidate.overall_score?.toFixed(1)}/100\n\nSkills: ${candidate.skills}\nCertifications: ${candidate.certifications}`;
    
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

  // Filter candidates
  let filteredRankings = rankings.filter(candidate => {
    const matchesText = candidate.name.toLowerCase().includes(filterText.toLowerCase()) ||
                       candidate.current_position.toLowerCase().includes(filterText.toLowerCase());
    
    if (filterCategory === 'all') return matchesText;
    if (filterCategory === 'top') return matchesText && candidate.overall_score >= 85;
    if (filterCategory === 'experienced') return matchesText && candidate.years_experience >= 10;
    return matchesText;
  });

  // Sort candidates
  filteredRankings = [...filteredRankings].sort((a, b) => {
    let aVal, bVal;
    
    switch(sortBy) {
      case 'name':
        aVal = a.name;
        bVal = b.name;
        break;
      case 'experience':
        aVal = a.years_experience;
        bVal = b.years_experience;
        break;
      case 'crisis':
        aVal = a.crisis_management_score;
        bVal = b.crisis_management_score;
        break;
      case 'sustainability':
        aVal = a.sustainability_score;
        bVal = b.sustainability_score;
        break;
      case 'motivation':
        aVal = a.team_motivation_score;
        bVal = b.team_motivation_score;
        break;
      default:
        aVal = a.overall_score;
        bVal = b.overall_score;
    }
    
    if (sortOrder === 'asc') {
      return aVal > bVal ? 1 : -1;
    }
    return aVal < bVal ? 1 : -1;
  });

  const rows = filteredRankings.map((candidate, index) => (
    <Table.Tr 
      key={candidate.id} 
      className={index < 3 ? 'top-three' : ''}
      onClick={() => handleRowClick(candidate)}
      style={{ cursor: 'pointer' }}
    >
      <Table.Td>
        <span className="rank-badge">{getMedalEmoji(index + 1)}</span>
      </Table.Td>
      <Table.Td>
        <div>
          <strong style={{ color: '#667eea', textDecoration: 'underline' }}>{candidate.name}</strong>
          <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
            {candidate.current_position}
          </div>
        </div>
      </Table.Td>
      <Table.Td>{candidate.years_experience} years</Table.Td>
      <Table.Td>
        <Badge color={getScoreColor(candidate.crisis_management_score)}>
          {candidate.crisis_management_score?.toFixed(1)}
        </Badge>
      </Table.Td>
      <Table.Td>
        <Badge color={getScoreColor(candidate.sustainability_score)}>
          {candidate.sustainability_score?.toFixed(1)}
        </Badge>
      </Table.Td>
      <Table.Td>
        <Badge color={getScoreColor(candidate.team_motivation_score)}>
          {candidate.team_motivation_score?.toFixed(1)}
        </Badge>
      </Table.Td>
      <Table.Td>
        <strong style={{ fontSize: '1.1rem', color: getScoreColor(candidate.overall_score) === 'green' ? '#10b981' : getScoreColor(candidate.overall_score) === 'blue' ? '#3b82f6' : getScoreColor(candidate.overall_score) === 'yellow' ? '#f59e0b' : '#ef4444' }}>
          {candidate.overall_score?.toFixed(1)}
        </strong>
      </Table.Td>
      <Table.Td>
        <Button 
          size="xs" 
          variant="light" 
          onClick={(e) => handleShare(candidate, e)}
        >
          📤 Share
        </Button>
      </Table.Td>
    </Table.Tr>
  ));

  return (
    <div className="leaderboard">
      <Group mb="md" gap="md">
        <TextInput
          placeholder="Search by name or position..."
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
          style={{ flex: 1, maxWidth: 300 }}
        />
        <Select
          value={filterCategory}
          onChange={setFilterCategory}
          data={[
            { value: 'all', label: 'All Candidates' },
            { value: 'top', label: 'Top Performers (85+)' },
            { value: 'experienced', label: '10+ Years Experience' }
          ]}
          style={{ width: 200 }}
        />
      </Group>

      <Table striped highlightOnHover withTableBorder withColumnBorders>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Rank</Table.Th>
            <Table.Th onClick={() => handleSort('name')} style={{ cursor: 'pointer' }}>
              Name {sortBy === 'name' && (sortOrder === 'asc' ? '↑' : '↓')}
            </Table.Th>
            <Table.Th onClick={() => handleSort('experience')} style={{ cursor: 'pointer' }}>
              Experience {sortBy === 'experience' && (sortOrder === 'asc' ? '↑' : '↓')}
            </Table.Th>
            <Table.Th onClick={() => handleSort('crisis')} style={{ cursor: 'pointer' }}>
              Crisis Mgmt {sortBy === 'crisis' && (sortOrder === 'asc' ? '↑' : '↓')}
            </Table.Th>
            <Table.Th onClick={() => handleSort('sustainability')} style={{ cursor: 'pointer' }}>
              Sustainability {sortBy === 'sustainability' && (sortOrder === 'asc' ? '↑' : '↓')}
            </Table.Th>
            <Table.Th onClick={() => handleSort('motivation')} style={{ cursor: 'pointer' }}>
              Team Motivation {sortBy === 'motivation' && (sortOrder === 'asc' ? '↑' : '↓')}
            </Table.Th>
            <Table.Th onClick={() => handleSort('overall')} style={{ cursor: 'pointer' }}>
              Overall {sortBy === 'overall' && (sortOrder === 'asc' ? '↑' : '↓')}
            </Table.Th>
            <Table.Th>Actions</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>{rows}</Table.Tbody>
      </Table>

      <Modal
        opened={modalOpened}
        onClose={() => setModalOpened(false)}
        title={selectedCandidate ? `📊 Skills Heatmap - ${selectedCandidate.name}` : ''}
        size="xl"
        centered
      >
        {selectedCandidate && (
          <div>
            <div style={{ marginBottom: '1rem', padding: '1rem', background: '#f8fafc', borderRadius: '8px' }}>
              <h3 style={{ margin: 0, marginBottom: '0.5rem' }}>{selectedCandidate.name}</h3>
              <p style={{ margin: 0, color: '#64748b' }}>{selectedCandidate.current_position}</p>
              <p style={{ margin: '0.5rem 0 0 0', color: '#64748b' }}>
                {selectedCandidate.years_experience} years experience | Overall Score: <strong>{selectedCandidate.overall_score?.toFixed(1)}</strong>
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
              <div>
                <h4 style={{ textAlign: 'center', marginBottom: '1rem' }}>Radar Chart</h4>
                <ResponsiveContainer width="100%" height={300}>
                  <RadarChart data={getRadarData(selectedCandidate)}>
                    <PolarGrid stroke="#e2e8f0" />
                    <PolarAngleAxis dataKey="skill" tick={{ fill: '#64748b', fontSize: 11 }} />
                    <PolarRadiusAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 10 }} />
                    <Radar dataKey="score" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.6} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>

              <div>
                <h4 style={{ textAlign: 'center', marginBottom: '1rem' }}>Bar Chart</h4>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={getBarData(selectedCandidate)}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="category" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="score" fill="#8b5cf6" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div style={{ padding: '1rem', background: '#f8fafc', borderRadius: '8px' }}>
              <h4 style={{ marginTop: 0 }}>Detailed Scores</h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                <div>
                  <strong>🚨 Crisis Management</strong>
                  <div style={{ fontSize: '2rem', color: '#ef4444' }}>{selectedCandidate.crisis_management_score?.toFixed(1)}</div>
                </div>
                <div>
                  <strong>🌱 Sustainability</strong>
                  <div style={{ fontSize: '2rem', color: '#10b981' }}>{selectedCandidate.sustainability_score?.toFixed(1)}</div>
                </div>
                <div>
                  <strong>👥 Team Motivation</strong>
                  <div style={{ fontSize: '2rem', color: '#3b82f6' }}>{selectedCandidate.team_motivation_score?.toFixed(1)}</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default Leaderboard;
