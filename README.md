# Lost & Found Management System - Backend

Backend API for the Lost & Found Management System developed for the INF305 Capstone Project.

## Technologies

- Node.js
- Express.js
- OpenAI API
- REST API

## AI Features

- AI Chatbot
- AI Item Image Analysis
- AI Lost and Found Item Matching
- AI Match Confidence Scoring
- Ownership Verification Support

## Project Structure

src/
- controllers/
- routes/
- services/
- models/
- config/

app.js

## Installation

Install dependencies:

npm install

Create a `.env` file containing:

OPENAI_API_KEY=your_api_key
OPENAI_MODEL=gpt-4.1-mini
PORT=3001

Do not commit the `.env` file to GitHub.

## Run Backend

npm run dev

Backend runs on port 3001.

## API Endpoints

- GET /api/health
- POST /api/ai/chat
- POST /api/ai/analyse-item
- POST /api/ai/match-items