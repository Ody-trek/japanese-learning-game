# 日本語会話シミュレーター

A Japanese language learning simulation game where you practice real conversations with AI-powered NPCs in everyday Japanese situations.

## Features

- **6 Authentic Scenes**: Convenience store, restaurant, hospital, city hall, izakaya, train station
- **Natural NPC Responses**: Each NPC has a distinct personality and speaks authentic Japanese
- **Instant Feedback**: After every exchange — furigana readings, English translation, naturalness score (1–5 ★), and improvement tips
- **Smart Hints**: Ask for 3 natural phrase suggestions based on the current conversation
- **Session Summary**: Score, JLPT level estimate, vocabulary learned, errors, and encouragement
- **Toggles**: Show/hide furigana (ruby text) and English translation
- **Mobile responsive** layout

## Prerequisites

- Node.js 18+
- An [Anthropic API key](https://console.anthropic.com/)

## Setup

```bash
# 1. Clone the repository
git clone https://github.com/your-username/japanese-learning-game.git
cd japanese-learning-game

# 2. Install dependencies
npm install

# 3. Set your API key
cp .env.example .env
# Edit .env and replace "your_api_key_here" with your actual API key

# 4. Start the development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `ANTHROPIC_API_KEY` | ✅ Yes | Your Anthropic API key from [console.anthropic.com](https://console.anthropic.com/) |
| `PORT` | No | Server port (default: `3001`) |

**⚠️ Never commit your `.env` file.** It is listed in `.gitignore`.

## Development

```bash
npm run dev      # Start both backend (port 3001) and frontend (port 5173)
```

The Vite dev server proxies `/api/*` requests to the Express backend.

## Production Build

```bash
npm run build    # Build the React frontend to dist/
npm start        # Start Express server (serves static files + API)
```

## Project Structure

```
japanese-learning-game/
├── server.js              # Express backend — API routes & Claude integration
├── src/
│   ├── App.jsx            # Main app state management
│   ├── data/scenes.js     # Scene metadata & themes
│   └── components/
│       ├── SceneSelector.jsx   # Scene selection grid
│       ├── ChatInterface.jsx   # Main chat UI + input
│       ├── MessageBubble.jsx   # Message bubbles with furigana
│       ├── FeedbackPanel.jsx   # Per-turn feedback card
│       └── SessionSummary.jsx  # End-of-session summary
├── index.html
├── vite.config.js
├── tailwind.config.js
├── .env.example           # Template for environment variables
└── .gitignore
```

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/npc-response` | POST | Get NPC reply in Japanese |
| `/api/feedback` | POST | Analyze user's Japanese (furigana, translation, score, tip) |
| `/api/hints` | POST | Get 3 suggested phrases |
| `/api/summary` | POST | Generate session summary |

## Scenes

| Scene | 場面 | Difficulty |
|-------|------|------------|
| Convenience Store | コンビニ | 初級 (Beginner) |
| Restaurant | レストラン | 初中級 |
| Hospital | 病院 | 中級 (Intermediate) |
| City Hall | 区役所 | 上級 (Advanced) |
| Izakaya / Bar | 居酒屋 | 初中級 |
| Train Station | 駅 | 中級 |

## Tech Stack

- **Frontend**: React 18 + Vite + Tailwind CSS
- **Backend**: Node.js + Express
- **AI**: Anthropic Claude API (`claude-sonnet-4-6`)

## License

MIT
