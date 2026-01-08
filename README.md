# League Insight - Loading Screen Companion

## Overview

League Insight is a mobile companion app that provides real-time champion matchup advice during the loading screen. Unlike traditional apps that require PC installation, League Insight works entirely through Riot's public API - no client modifications needed.

## How It Works

1. **User enters their Summoner Name** in the mobile app
2. **App monitors for active games** using Riot's Spectator API
3. **Loading screen detected** → Instant notification with matchup advice
4. **Strategic insights delivered** before the game starts

## Key Features

- ✅ **Zero PC Installation** - Works entirely through mobile app
- ✅ **Riot API Compliant** - Uses only public endpoints
- ✅ **Real-time Notifications** - Instant alerts when game starts
- ✅ **Champion Matchup Data** - Counter picks and strategy tips
- ✅ **Lightweight** - Doesn't impact game performance

## Tech Stack

### Backend
- Node.js / Express server
- Riot Games API integration
- Real-time polling system
- Redis for caching (optional)

### Mobile App
- React Native (iOS & Android)
- Push notifications
- Modern UI/UX design

## Project Structure

```
league-insight/
├── backend/              # Node.js API server
│   ├── src/
│   │   ├── api/         # Riot API integration
│   │   ├── services/    # Business logic
│   │   └── utils/       # Helper functions
│   └── package.json
├── mobile/              # React Native app
│   ├── src/
│   │   ├── screens/     # App screens
│   │   ├── components/  # Reusable components
│   │   └── services/    # API clients
│   └── package.json
└── docs/                # Documentation
```

## Getting Started

### Prerequisites
- Node.js 18+
- React Native development environment
- Riot Games API Key ([Get one here](https://developer.riotgames.com/))

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Add your Riot API key to .env
npm run dev
```

### Mobile App Setup

```bash
cd mobile
npm install
# For iOS
cd ios && pod install && cd ..
npx react-native run-ios
# For Android
npx react-native run-android
```

## API Documentation

See [API_DOCS.md](./docs/API_DOCS.md) for detailed endpoint documentation.

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](./docs/CONTRIBUTING.md) for details.

## License

MIT License - see [LICENSE](./LICENSE) for details.

## Disclaimer

League Insight isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games, and all associated properties are trademarks or registered trademarks of Riot Games, Inc.