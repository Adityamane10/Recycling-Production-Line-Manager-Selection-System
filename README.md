# Candidate Ranking System

A web application for evaluating and ranking candidates for a recycling production line manager position. Built with React, Vite, and MySQL.

## Features

- MySQL database with auto-updating rankings
- 40 realistic candidate profiles
- AI evaluation system with 3 assessment categories
- Interactive dashboard with leaderboard, charts, and detailed candidate cards

## Setup

### Prerequisites
- Node.js 18+
- MySQL 8.0+ (optional, for database)

### Installation

```bash
npm install
```

### Generate Data

```bash
npm run generate
```

This creates:
- `database/sample_data.sql` - SQL insert statements
- `src/data/candidates.json` - Candidate profiles
- `src/data/evaluations.json` - Evaluation scores

### Database Setup (Optional)

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/sample_data.sql
```

### Run Development Server

```bash
npm run dev
```

Visit `http://localhost:3000`

## Project Structure

```
├── database/
│   ├── schema.sql
│   └── sample_data.sql
├── ai-prompts/
│   └── evaluation-prompts.md
├── scripts/
│   ├── generateCandidates.js
│   └── aiEvaluator.js
├── src/
│   ├── components/
│   │   ├── Leaderboard.jsx
│   │   ├── SkillHeatmap.jsx
│   │   └── CandidateCards.jsx
│   ├── data/
│   │   ├── candidates.json
│   │   └── evaluations.json
│   └── App.jsx
└── package.json
```

## Database Schema

### Tables
- **candidates** - Personal info, experience, skills, certifications
- **evaluations** - AI scores for 3 categories + overall score
- **rankings** - Auto-updated via trigger

## AI Evaluation

The system evaluates candidates across three categories:
1. Crisis Management
2. Sustainability Knowledge
3. Team Motivation

See `ai-prompts/evaluation-prompts.md` for prompt templates.


```

Run evaluations:
```bash
npm run evaluate
```

## Build

```bash
npm run build
```

## Technologies

- React 18
- Vite 5
- Recharts
- Mantine UI
- Faker.js
- MySQL 8.0
