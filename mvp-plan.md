# MVP Plan: Production Planning Dashboard

## Description
A live production planning dashboard demo simulating Power BI views fed by mock ERP pipeline data — covering project status, capacity balance, deadline risk, and finance KPIs.

## Tech Stack
- **frontend**: React + Vite + Tailwind CSS + Recharts
- **backend**: Node.js + Express
- **database**: SQLite (better-sqlite3)
- **testing**: Playwright

## Features
1. Project Status Matrix — RAG-status table of active projects with % complete, hours vs budget, and deadline tracking
2. Weekly Capacity Balance — bar chart of available vs required hours per workstation with gap indicators
3. Deadline Risk Heat Map — risk grid showing delay probability and penalty exposure (2% per week) per project
4. Pipeline Status Monitor — live-sync panel showing 4 integration pipelines (AGDA, Visma Net, NextProject, MES) with last-sync time and record counts
5. Board Summary KPIs — portfolio overview cards: revenue pipeline, capacity utilization, projects at risk, cash flow forecast

## Pages
- Dashboard
- Projects
- Capacity
- Risk
- Pipelines

## API Endpoints
- GET /api/kpis
- GET /api/projects
- GET /api/capacity
- GET /api/risk
- GET /api/pipelines
- POST /api/pipelines/:id/sync

## Data Models
### Project
Fields: id, name, status, percentComplete, budgetHours, actualHours, deadline, ragStatus, penaltyExposure, createdAt

### Station
Fields: id, name, week, availableHours, requiredHours, gapHours

### Pipeline
Fields: id, source, destination, status, lastSyncAt, recordCount, errorMessage

### KPI
Fields: id, name, value, unit, trend, updatedAt
