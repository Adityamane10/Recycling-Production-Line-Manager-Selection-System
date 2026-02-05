import { faker } from '@faker-js/faker';
import fs from 'fs';

const skills = [
  'Lean Manufacturing', 'Six Sigma', 'ISO 14001', 'Waste Management',
  'Team Leadership', 'Process Optimization', 'Quality Control', 'Safety Management',
  'Sustainability Planning', 'Budget Management', 'Supply Chain', 'Recycling Technology',
  'Environmental Compliance', 'Staff Training', 'Performance Metrics', 'Crisis Response'
];

const certifications = [
  'Six Sigma Black Belt', 'ISO 14001 Lead Auditor', 'OSHA Safety Certified',
  'Lean Manufacturing Certified', 'Project Management Professional (PMP)',
  'Certified Recycling Professional', 'Environmental Management Certified'
];

function generateCandidate(id) {
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();
  const yearsExp = faker.number.int({ min: 2, max: 25 });
  
  return {
    id,
    name: `${firstName} ${lastName}`,
    email: faker.internet.email({ firstName, lastName }).toLowerCase(),
    phone: faker.phone.number(),
    years_experience: yearsExp,
    education: faker.helpers.arrayElement([
      'Bachelor in Environmental Engineering',
      'Master in Industrial Management',
      'Bachelor in Business Administration',
      'Master in Environmental Science',
      'Bachelor in Mechanical Engineering'
    ]),
    current_position: faker.helpers.arrayElement([
      'Production Supervisor',
      'Operations Manager',
      'Plant Manager',
      'Recycling Coordinator',
      'Manufacturing Manager',
      'Facility Manager'
    ]),
    skills: faker.helpers.arrayElements(skills, faker.number.int({ min: 4, max: 10 })).join(', '),
    certifications: faker.helpers.arrayElements(certifications, faker.number.int({ min: 1, max: 4 })).join(', ')
  };
}

function generateEvaluation(candidateId) {
  return {
    candidate_id: candidateId,
    crisis_management_score: faker.number.float({ min: 60, max: 100, precision: 0.01 }),
    sustainability_score: faker.number.float({ min: 60, max: 100, precision: 0.01 }),
    team_motivation_score: faker.number.float({ min: 60, max: 100, precision: 0.01 })
  };
}

const candidates = Array.from({ length: 40 }, (_, i) => generateCandidate(i + 1));
const evaluations = candidates.map(c => generateEvaluation(c.id));

let sqlInserts = '-- Sample Data for Candidate Ranking System\n\n';
sqlInserts += 'USE candidate_ranking;\n\n';

sqlInserts += '-- Insert Candidates\n';
candidates.forEach(c => {
  sqlInserts += `INSERT INTO candidates (id, name, email, phone, years_experience, education, current_position, skills, certifications) VALUES (${c.id}, '${c.name.replace(/'/g, "''")}', '${c.email}', '${c.phone}', ${c.years_experience}, '${c.education}', '${c.current_position}', '${c.skills.replace(/'/g, "''")}', '${c.certifications.replace(/'/g, "''")}');\n`;
});

sqlInserts += '\n-- Insert Evaluations\n';
evaluations.forEach(e => {
  sqlInserts += `INSERT INTO evaluations (candidate_id, crisis_management_score, crisis_management_feedback, sustainability_score, sustainability_feedback, team_motivation_score, team_motivation_feedback) VALUES (${e.candidate_id}, ${e.crisis_management_score.toFixed(2)}, 'AI evaluation completed', ${e.sustainability_score.toFixed(2)}, 'AI evaluation completed', ${e.team_motivation_score.toFixed(2)}, 'AI evaluation completed');\n`;
});

fs.writeFileSync('database/sample_data.sql', sqlInserts);
fs.writeFileSync('src/data/candidates.json', JSON.stringify(candidates, null, 2));
fs.writeFileSync('src/data/evaluations.json', JSON.stringify(evaluations, null, 2));

console.log('✅ Generated 40 candidates with evaluations');
console.log('📁 Files created:');
console.log('   - database/sample_data.sql');
console.log('   - src/data/candidates.json');
console.log('   - src/data/evaluations.json');
