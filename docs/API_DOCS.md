# League Insight API Documentation

## Base URL

```
Development: http://localhost:3000/api
Production: https://your-domain.com/api
```

## Authentication

Currently, no authentication is required for the MVP. Rate limiting is applied per IP address.

## Rate Limits

- 100 requests per 2 minutes per IP address
- Exceeding limits returns `429 Too Many Requests`

## Endpoints

### Health Check

```http
GET /health
```

Check if the API is running.

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2026-01-08T13:50:00.000Z"
}
```

---

### Get Summoner by Name

```http
GET /api/summoner/:region/:summonerName
```

Retrieve summoner information by summoner name.

**Parameters:**
- `region` (path) - Region code (e.g., `na1`, `euw1`, `kr`)
- `summonerName` (path) - Summoner name (URL encoded)

**Example:**
```bash
curl http://localhost:3000/api/summoner/na1/Faker
```

**Success Response (200):**
```json
{
  "id": "abc123",
  "accountId": "def456",
  "puuid": "ghi789",
  "name": "Faker",
  "profileIconId": 1,
  "revisionDate": 1234567890000,
  "summonerLevel": 500
}
```

**Error Responses:**
- `404 Not Found` - Summoner doesn't exist
- `500 Internal Server Error` - Riot API error

---

### Get Active Game

```http
GET /api/active-game/:region/:puuid
```

Check if a summoner is currently in an active game.

**Parameters:**
- `region` (path) - Region code (e.g., `na1`, `euw1`)
- `puuid` (path) - Player UUID from summoner data

**Example:**
```bash
curl http://localhost:3000/api/active-game/na1/ghi789
```

**Success Response (200):**
```json
{
  "gameId": 123456789,
  "gameType": "MATCHED_GAME",
  "gameStartTime": 1234567890000,
  "mapId": 11,
  "gameLength": 0,
  "platformId": "NA1",
  "gameMode": "CLASSIC",
  "participants": [
    {
      "teamId": 100,
      "championId": 157,
      "puuid": "ghi789",
      "summonerId": "abc123",
      "summonerName": "Faker",
      "spell1Id": 4,
      "spell2Id": 14,
      "perks": {...}
    },
    ...
  ]
}
```

**Error Responses:**
- `404 Not Found` - No active game
  ```json
  {
    "message": "No active game found"
  }
  ```
- `500 Internal Server Error` - Riot API error

---

### Get Matchup Advice

```http
POST /api/matchup-advice
```

Get strategic advice for a champion matchup.

**Request Body:**
```json
{
  "playerChampion": "Yasuo",
  "enemyChampion": "Zed",
  "role": "mid"
}
```

**Parameters:**
- `playerChampion` (string) - Your champion name
- `enemyChampion` (string) - Enemy champion name
- `role` (string) - Lane role (`top`, `jungle`, `mid`, `adc`, `support`)

**Example:**
```bash
curl -X POST http://localhost:3000/api/matchup-advice \
  -H "Content-Type: application/json" \
  -d '{
    "playerChampion": "Yasuo",
    "enemyChampion": "Zed",
    "role": "mid"
  }'
```

**Success Response (200):**
```json
{
  "playerChampion": "Yasuo",
  "enemyChampion": "Zed",
  "role": "mid",
  "difficulty": "hard",
  "tips": [
    "Play safe early game, Zed has kill pressure at level 3",
    "Use Wind Wall to block Zed's shurikens",
    "Build Plated Steelcaps early for armor",
    "Windwall his ultimate shurikens to negate damage"
  ],
  "itemBuild": [
    "Plated Steelcaps",
    "Immortal Shieldbow",
    "Wit's End"
  ],
  "generalAdvice": [
    "Ward both sides for roam safety",
    "Push and roam when possible",
    "Track enemy summ spells"
  ]
}
```

**Difficulty Levels:**
- `easy` - Favorable matchup
- `medium` - Even matchup
- `hard` - Difficult matchup
- `extreme` - Very unfavorable matchup
- `unknown` - No data available

**Error Response:**
- `500 Internal Server Error` - Server error

---

## Region Codes

### Platform Regions (for Summoner API)
- `na1` - North America
- `euw1` - Europe West
- `eun1` - Europe Nordic & East
- `kr` - Korea
- `br1` - Brazil
- `jp1` - Japan
- `la1` - Latin America North
- `la2` - Latin America South
- `oc1` - Oceania
- `tr1` - Turkey
- `ru` - Russia

### Regional Routing (for Spectator API)
- `americas` - North/South America
- `europe` - Europe
- `asia` - Asia Pacific
- `sea` - Southeast Asia

## Error Handling

All endpoints return errors in this format:

```json
{
  "error": "Error type",
  "message": "Human-readable error message"
}
```

## Rate Limiting Headers

When rate limited, the response includes:

```http
HTTP/1.1 429 Too Many Requests
Retry-After: 120

{
  "error": "Too many requests",
  "message": "Please try again later"
}
```

## Caching

The API implements caching for:
- Summoner data: 5 minutes
- Champion data: Permanent
- Active games: No caching

## Integration Examples

### JavaScript/Node.js

```javascript
const axios = require('axios');

const api = axios.create({
  baseURL: 'http://localhost:3000/api',
  timeout: 10000
});

// Get summoner
const summoner = await api.get('/summoner/na1/Faker');
console.log(summoner.data);

// Check for active game
try {
  const game = await api.get(`/active-game/na1/${summoner.data.puuid}`);
  console.log('Game found:', game.data);
} catch (error) {
  if (error.response?.status === 404) {
    console.log('No active game');
  }
}

// Get matchup advice
const advice = await api.post('/matchup-advice', {
  playerChampion: 'Yasuo',
  enemyChampion: 'Zed',
  role: 'mid'
});
console.log(advice.data);
```

### Python

```python
import requests

BASE_URL = 'http://localhost:3000/api'

# Get summoner
response = requests.get(f'{BASE_URL}/summoner/na1/Faker')
summoner = response.json()
print(summoner)

# Check for active game
response = requests.get(
    f'{BASE_URL}/active-game/na1/{summoner["puuid"]}'
)
if response.status_code == 200:
    game = response.json()
    print('Game found:', game)
else:
    print('No active game')

# Get matchup advice
response = requests.post(
    f'{BASE_URL}/matchup-advice',
    json={
        'playerChampion': 'Yasuo',
        'enemyChampion': 'Zed',
        'role': 'mid'
    }
)
advice = response.json()
print(advice)
```

## WebSocket Support (Future)

Planned for v2.0:
- Real-time game detection
- Live game updates
- Team coordination features

## Changelog

### v1.0.0 (MVP)
- Initial release
- Basic summoner lookup
- Active game detection
- Matchup advice system