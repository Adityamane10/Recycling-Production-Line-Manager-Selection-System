# Evaluation Prompts

## Crisis Management

```
Evaluate this candidate's crisis management skills for a Recycling Production Line Manager role:

Candidate: {candidate_name}
Experience: {years_experience} years
Position: {current_position}
Skills: {skills}
Certifications: {certifications}

Consider:
- Emergency response experience
- Decision making under pressure
- Risk management
- Safety protocols

Score (0-100) and brief feedback (2-3 sentences).
```

## Sustainability Knowledge

```
Assess this candidate's sustainability expertise:

Candidate: {candidate_name}
Experience: {years_experience} years
Education: {education}
Skills: {skills}
Certifications: {certifications}

Evaluate:
- Recycling process knowledge
- Environmental regulations (ISO 14001, EPA)
- Waste reduction experience
- Sustainability initiatives

Score (0-100) and brief feedback (2-3 sentences).
```

## Team Leadership

```
Rate this candidate's team leadership abilities:

Candidate: {candidate_name}
Experience: {years_experience} years
Position: {current_position}
Skills: {skills}

Focus on:
- Leadership style
- Team motivation
- Communication skills
- Training and development
- Conflict resolution

Score (0-100) and brief feedback (2-3 sentences).
```

## Implementation

The prompts are used in `scripts/aiEvaluator.js` with Claude API (falls back to mock scoring if no API key is set).
