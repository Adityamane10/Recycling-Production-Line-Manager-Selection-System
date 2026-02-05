import fs from 'fs';
import Anthropic from '@anthropic-ai/sdk';
import dotenv from 'dotenv';

dotenv.config();

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY
});

function mockAIEvaluation(candidate, category) {
  const baseScore = 60 + (candidate.years_experience * 1.5);
  const skillBonus = candidate.skills.split(', ').length * 0.5;
  const certBonus = candidate.certifications.split(', ').length * 2;
  const randomVariation = Math.random() * 10 - 5;
  
  const score = Math.min(100, Math.max(60, baseScore + skillBonus + certBonus + randomVariation));
  
  const feedbacks = {
    crisis: [
      `Strong decision-making skills with ${candidate.years_experience} years of experience in production management.`,
      'Demonstrates solid crisis response capabilities with relevant certifications and hands-on experience.',
      'Excellent risk assessment skills backed by industry certifications and proven track record.',
      'Good emergency response foundation with room for advanced crisis management training.',
      'Proven ability to handle production emergencies with calm and strategic approach.'
    ],
    sustainability: [
      'Deep understanding of environmental regulations and sustainable recycling practices.',
      'Strong commitment to sustainability with relevant certifications and practical implementation experience.',
      'Good foundation in circular economy principles with focus on waste reduction.',
      'Excellent knowledge of ISO 14001 standards and environmental compliance requirements.',
      'Demonstrates passion for sustainability with track record of green initiatives.'
    ],
    motivation: [
      'Proven leadership abilities with focus on team development and employee engagement.',
      'Effective communicator with experience managing diverse production teams successfully.',
      'Strong interpersonal skills with track record of improving team performance and morale.',
      'Excellent coaching abilities with emphasis on continuous learning and development.',
      'Natural motivator with ability to inspire teams toward common sustainability goals.'
    ]
  };
  
  return {
    score: parseFloat(score.toFixed(2)),
    feedback: feedbacks[category][Math.floor(Math.random() * feedbacks[category].length)]
  };
}

async function evaluateWithClaude(candidate, promptTemplate) {
  const prompt = promptTemplate
    .replace('{candidate_name}', candidate.name)
    .replace('{years_experience}', candidate.years_experience)
    .replace('{current_position}', candidate.current_position)
    .replace('{skills}', candidate.skills)
    .replace('{certifications}', candidate.certifications)
    .replace('{education}', candidate.education || 'Not specified');

  try {
    const response = await anthropic.messages.create({
      model: 'claude-3-haiku-20240307',
      max_tokens: 300,
      messages: [{ role: 'user', content: prompt }]
    });

    const text = response.content[0].text;
    const scoreMatch = text.match(/Score:\s*(\d+)/i);
    const feedbackMatch = text.match(/Feedback:\s*(.+)/is);
    
    return {
      score: scoreMatch ? parseFloat(scoreMatch[1]) : 75,
      feedback: feedbackMatch ? feedbackMatch[1].trim() : text
    };
  } catch (error) {
    console.error(`   ⚠️  Claude API Error: ${error.message}`);
    console.log('   ℹ️  Falling back to Mock AI...');
    return mockAIEvaluation(candidate, 'crisis');
  }
}

const CRISIS_PROMPT = `You are evaluating a candidate for a Recycling Production Line Manager position. 
Assess their crisis management capabilities based on the following profile:

**Candidate Profile:**
- Name: {candidate_name}
- Years of Experience: {years_experience}
- Current Position: {current_position}
- Skills: {skills}
- Certifications: {certifications}

**Evaluation Criteria:**
1. Experience handling production emergencies
2. Decision-making under pressure
3. Risk assessment and mitigation skills
4. Emergency response planning knowledge
5. Ability to maintain safety during crises

**Task:** 
Provide a score from 0-100 and brief feedback (2-3 sentences) on their crisis management capability.

**Response Format:**
Score: [0-100]
Feedback: [Your assessment]`;

const SUSTAINABILITY_PROMPT = `You are evaluating a candidate for a Recycling Production Line Manager position.
Assess their sustainability knowledge and environmental commitment based on:

**Candidate Profile:**
- Name: {candidate_name}
- Years of Experience: {years_experience}
- Education: {education}
- Skills: {skills}
- Certifications: {certifications}

**Evaluation Criteria:**
1. Understanding of recycling processes and circular economy
2. Knowledge of environmental regulations (ISO 14001, EPA standards)
3. Experience with waste reduction initiatives
4. Carbon footprint reduction strategies
5. Sustainable resource management

**Task:**
Provide a score from 0-100 and brief feedback (2-3 sentences) on their sustainability expertise.

**Response Format:**
Score: [0-100]
Feedback: [Your assessment]`;

const MOTIVATION_PROMPT = `You are evaluating a candidate for a Recycling Production Line Manager position.
Assess their team leadership and motivation capabilities based on:

**Candidate Profile:**
- Name: {candidate_name}
- Years of Experience: {years_experience}
- Current Position: {current_position}
- Skills: {skills}

**Evaluation Criteria:**
1. Leadership style and team management experience
2. Ability to motivate diverse teams
3. Communication and interpersonal skills
4. Training and development focus
5. Conflict resolution capabilities
6. Performance management experience

**Task:**
Provide a score from 0-100 and brief feedback (2-3 sentences) on their team motivation ability.

**Response Format:**
Score: [0-100]
Feedback: [Your assessment]`;

async function evaluateCandidate(candidate) {
  console.log(`\n🔍 Evaluating: ${candidate.name}`);
  
  const useClaudeAPI = process.env.ANTHROPIC_API_KEY && 
                       process.env.ANTHROPIC_API_KEY !== 'your_claude_api_key_here';
  
  if (useClaudeAPI) {
    console.log('   🤖 Using Claude API...');
    try {
      const crisisResult = await evaluateWithClaude(candidate, CRISIS_PROMPT);
      const sustainabilityResult = await evaluateWithClaude(candidate, SUSTAINABILITY_PROMPT);
      const motivationResult = await evaluateWithClaude(candidate, MOTIVATION_PROMPT);
      
      return {
        candidate_id: candidate.id,
        crisis_management_score: crisisResult.score,
        crisis_management_feedback: crisisResult.feedback,
        sustainability_score: sustainabilityResult.score,
        sustainability_feedback: sustainabilityResult.feedback,
        team_motivation_score: motivationResult.score,
        team_motivation_feedback: motivationResult.feedback
      };
    } catch (error) {
      console.log('   ⚠️  Falling back to Mock AI');
    }
  } else {
    console.log('   🎭 Using Mock AI (no API key set)');
  }
  
  const crisisResult = mockAIEvaluation(candidate, 'crisis');
  const sustainabilityResult = mockAIEvaluation(candidate, 'sustainability');
  const motivationResult = mockAIEvaluation(candidate, 'motivation');
  
  return {
    candidate_id: candidate.id,
    crisis_management_score: crisisResult.score,
    crisis_management_feedback: crisisResult.feedback,
    sustainability_score: sustainabilityResult.score,
    sustainability_feedback: sustainabilityResult.feedback,
    team_motivation_score: motivationResult.score,
    team_motivation_feedback: motivationResult.feedback
  };
}

async function main() {
  console.log('🤖 AI Candidate Evaluator\n');
  console.log('📋 Loading candidates...');
  
  const candidates = JSON.parse(fs.readFileSync('src/data/candidates.json', 'utf8'));
  
  console.log(`✅ Found ${candidates.length} candidates\n`);
  console.log('🚀 Starting evaluations...');
  
  const evaluations = [];
  
  for (const candidate of candidates.slice(0, 5)) {
    const evaluation = await evaluateCandidate(candidate);
    evaluations.push(evaluation);
    
    console.log(`   ✓ ${candidate.name}`);
    console.log(`     Crisis: ${evaluation.crisis_management_score.toFixed(1)}`);
    console.log(`     Sustainability: ${evaluation.sustainability_score.toFixed(1)}`);
    console.log(`     Motivation: ${evaluation.team_motivation_score.toFixed(1)}`);
  }
  
  console.log('\n💾 Saving evaluations...');
  fs.writeFileSync('src/data/evaluations_new.json', JSON.stringify(evaluations, null, 2));
  
  console.log('✅ Done! Check src/data/evaluations_new.json\n');
  console.log('📊 Summary:');
  console.log(`   Candidates evaluated: ${evaluations.length}`);
  console.log(`   Average crisis score: ${(evaluations.reduce((sum, e) => sum + e.crisis_management_score, 0) / evaluations.length).toFixed(1)}`);
  console.log(`   Average sustainability score: ${(evaluations.reduce((sum, e) => sum + e.sustainability_score, 0) / evaluations.length).toFixed(1)}`);
  console.log(`   Average motivation score: ${(evaluations.reduce((sum, e) => sum + e.team_motivation_score, 0) / evaluations.length).toFixed(1)}`);
}

main().catch(console.error);
