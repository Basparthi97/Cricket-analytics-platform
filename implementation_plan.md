# Implementation Plan - Cricket Analytics Platform

## Overview
A full-stack cricket analytics application designed for professional analysts. The system allows ball-by-ball tagging with a high-performance UI and provides real-time analytics.

## Architecture
- **Frontend**: React (Vite) with Vanilla CSS.
- **Backend**: FastAPI (Python).
- **Database**: SQLite (for development simplicity, upgradable to PostgreSQL).

## Phase 1: Backend Setup
1.  **Environment**: Setup Python environment and dependencies (`fastapi`, `uvicorn`, `sqlalchemy`, `pydantic`).
2.  **Database Models**:
    -   `Match`: Stores match metadata (Teams, Date, Venue).
    -   `Player`: Stores player info.
    -   `BallEvent`: core table for granular data (innings, over, runs, extras, detailed analytics tags).
3.  **API Endpoints**:
    -   `POST /api/match`: Create a match.
    -   `POST /api/ball`: Submit a ball event.
    -   `GET /api/match/{match_id}/state`: Get current score, over, striker.
    -   `GET /api/analytics/summary`: Get basic stats.

## Phase 2: Frontend Setup
1.  **Initialization**: Vite + React.
2.  **Styling**:
    -   `index.css`: Define CSS variables for the "Dark Broadcast" theme (Dark grays, neon accents).
    -   Global reset and typography (Inter font).
3.  **Components**:
    -   `Layout`: Header, Main Grid.
    -   `VideoPanel`: Placeholder iframe.
    -   `ScoringPanel`: Big buttons for runs/extras.
    -   `AnalyticsPanel`: Dropdowns/Selectors for Footwork, Shot Type, etc.
    -   `PitchMap` & `WagonWheel`: Interactive SVGs.
4.  **State Management**:
    -   React Context or simple State for current ball data.
    -   Keyboard event listeners (`useKeyboardListener` hook).
5.  **Integration**: connect forms to FastAPI endpoints.

## Visual & UX Requirements
- **Theme**: Dark mode (#121212 background), high contrast text, accent colors for events (4s=Blue, 6s=Purple, Wicket=Red).
- **Keyboard**: Full keyboard control for data entry.

## Step-by-Step Execution
1.  Create Backend Skeleton (main.py, models.py).
2.  Create Frontend Skeleton (Vite).
3.  Build UI Layout & CSS.
4.  Implement Interactive Components.
5.  Implement API Integration.
