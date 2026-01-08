# League Insight MVP Architecture

## Overview

This document outlines the architecture for the League Insight MVP - a "Loading Screen Companion" that provides real-time champion matchup advice without requiring any PC installation.

## System Architecture

```
┌─────────────────┐
│  Mobile App     │
│  (React Native) │
└────────┬────────┘
         │ HTTPS
         ▼
┌─────────────────┐
│  Backend API    │
│  (Node.js)      │
└────────┬────────┘
         │ HTTPS
         ▼
┌─────────────────┐
│  Riot Games API │
│  (Spectator V5) │
└─────────────────┘
```

## User Flow

1. **Setup Phase**
   - User opens mobile app
   - Enters Summoner Name and Region
   - App validates summoner exists via Riot API

2. **Monitoring Phase**
   - User enters Champion Select on PC
   - App polls Riot Spectator API every 5 seconds
   - Looking for active game with user's PUUID

3. **Detection Phase**
   - Loading screen appears on PC
   - Riot API releases game data
   - App detects active game instantly

4. **Advice Phase**
   - Push notification sent to phone
   - App shows matchup analysis
   - User reads strategy while loading

## Technical Implementation

### Backend (Node.js + Express)

**Key Components:**

1. **Riot API Integration**
   - Summoner V4: Get PUUID from summoner name
   - Spectator V5: Poll for active games
   - Rate limiting: Respect Riot's API limits

2. **Caching Layer**
   - Cache summoner data (5 min TTL)
   - Cache champion data (permanent)
   - Reduce API calls

3. **Matchup Database**
   - Champion counter data
   - Item build recommendations
   - Strategy tips per matchup

**Endpoints:**

```
GET  /api/summoner/:region/:name
GET  /api/active-game/:region/:puuid
POST /api/matchup-advice
```

### Mobile App (React Native)

**Screens:**

1. **Home Screen**
   - Input: Summoner Name, Region
   - Validation
   - Start monitoring button

2. **Monitoring Screen**
   - Polling status display
   - "Waiting for game..." indicator
   - Instructions

3. **Matchup Advice Screen**
   - Champion matchup display
   - Difficulty rating
   - Strategy tips
   - Item recommendations

**Features:**

- Push notifications
- Persistent storage (save last summoner)
- Offline mode (cached advice)
- Beautiful UI with League theming

## API Integration Details

### Riot API Endpoints Used

1. **Get Summoner by Name**
   ```
   GET https://{region}.api.riotgames.com/lol/summoner/v4/summoners/by-name/{summonerName}
   ```
   Returns: `{ puuid, accountId, summonerId, name, ... }`

2. **Get Active Game**
   ```
   GET https://{platform}.api.riotgames.com/lol/spectator/v5/active-games/by-summoner/{puuid}
   ```
   Returns: Full game data including all participants

### Regional Routing

- **Platform Regions**: na1, euw1, kr, etc.
- **Regional Endpoints**: americas, europe, asia
- Spectator V5 uses regional endpoints

## Data Models

### Summoner
```json
{
  "puuid": "string",
  "name": "string",
  "summonerLevel": "number",
  "region": "string"
}
```

### Active Game
```json
{
  "gameId": "number",
  "gameMode": "string",
  "participants": [
    {
      "puuid": "string",
      "championId": "number",
      "teamId": "number"
    }
  ]
}
```

### Matchup Advice
```json
{
  "playerChampion": "string",
  "enemyChampion": "string",
  "difficulty": "easy|medium|hard|extreme",
  "tips": ["string"],
  "itemBuild": ["string"],
  "generalAdvice": ["string"]
}
```

## Polling Strategy

```javascript
const pollForGame = async (puuid, region) => {
  const interval = 5000; // 5 seconds
  const maxAttempts = 120; // 10 minutes
  
  for (let i = 0; i < maxAttempts; i++) {
    const game = await checkActiveGame(puuid, region);
    if (game) return game;
    await sleep(interval);
  }
  
  throw new Error('Timeout: No game found');
};
```

## Rate Limiting

**Riot API Limits:**
- Development Key: 20 requests/second, 100 requests/2 minutes
- Production Key: Varies by tier

**Strategy:**
- Implement exponential backoff
- Cache aggressively
- Queue requests
- Monitor 429 responses

## Security Considerations

1. **API Key Protection**
   - Never expose in mobile app
   - Store in backend environment variables
   - Rotate regularly

2. **Rate Limiting**
   - Limit requests per IP
   - Prevent abuse
   - Monitor usage

3. **Input Validation**
   - Sanitize summoner names
   - Validate region codes
   - Prevent injection attacks

## Deployment

### Backend
- **Platform**: AWS, Heroku, or DigitalOcean
- **Database**: PostgreSQL (for matchup data)
- **Caching**: Redis (optional)
- **Monitoring**: CloudWatch or Datadog

### Mobile App
- **iOS**: App Store
- **Android**: Google Play Store
- **Updates**: OTA updates with CodePush

## Future Enhancements

1. **Machine Learning**
   - Win rate predictions
   - Personalized advice based on user history

2. **Social Features**
   - Share matchup tips
   - Friend system

3. **Analytics**
   - Track advice effectiveness
   - Improve recommendations

4. **Expanded Data**
   - Team composition analysis
   - Jungle tracking
   - Ward placement tips

## Compliance

- Follow Riot's Terms of Service
- Display proper disclaimers
- Don't modify game client
- Use official API only
- Respect rate limits

## Performance Targets

- Game detection: < 10 seconds from loading screen
- API response time: < 500ms
- App startup: < 2 seconds
- Push notification: < 1 second from detection

## Testing Strategy

1. **Backend Tests**
   - API endpoint tests
   - Mock Riot API responses
   - Rate limiting tests

2. **Mobile Tests**
   - UI component tests
   - Integration tests
   - E2E tests with Detox

3. **Manual Testing**
   - Test on real accounts
   - Various game modes
   - Different regions