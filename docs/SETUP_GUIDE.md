# League Insight Setup Guide

## Prerequisites

### Required Software
- **Node.js** 18.x or higher
- **npm** or **yarn**
- **Git**
- **Riot Games Developer Account** ([Sign up here](https://developer.riotgames.com/))

### For Mobile Development
- **React Native CLI**
- **Xcode** (for iOS development on macOS)
- **Android Studio** (for Android development)
- **CocoaPods** (for iOS dependencies)

## Getting Your Riot API Key

1. Go to [https://developer.riotgames.com/](https://developer.riotgames.com/)
2. Sign in with your Riot account
3. Navigate to "Dashboard"
4. Click "Regenerate API Key"
5. Copy your API key

**Note**: Development keys expire every 24 hours. For production, apply for a production key.

## Backend Setup

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` and add your Riot API key:

```env
RIOT_API_KEY=RGAPI-your-key-here
RIOT_API_REGION=na1
PORT=3000
NODE_ENV=development
```

### 3. Start the Server

```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

The API will be available at `http://localhost:3000`

### 4. Test the API

```bash
# Health check
curl http://localhost:3000/health

# Get summoner
curl http://localhost:3000/api/summoner/na1/YourSummonerName
```

## Mobile App Setup

### 1. Install Dependencies

```bash
cd mobile
npm install
```

### 2. iOS Setup (macOS only)

```bash
cd ios
pod install
cd ..
```

### 3. Android Setup

1. Open Android Studio
2. Open `mobile/android` folder
3. Let Gradle sync
4. Ensure Android SDK is installed

### 4. Configure API URL

Edit `mobile/src/services/ApiService.js`:

```javascript
const API_BASE_URL = __DEV__ 
  ? 'http://localhost:3000/api'  // Development
  : 'https://your-api.com/api';  // Production
```

**For Android Emulator**: Use `http://10.0.2.2:3000/api` instead of `localhost`

**For iOS Simulator**: Use `http://localhost:3000/api`

**For Physical Device**: Use your computer's IP address (e.g., `http://192.168.1.100:3000/api`)

### 5. Run the App

**iOS:**
```bash
npx react-native run-ios
# Or specify device
npx react-native run-ios --simulator="iPhone 14"
```

**Android:**
```bash
npx react-native run-android
```

## Development Workflow

### Running Both Backend and Mobile

**Terminal 1** (Backend):
```bash
cd backend
npm run dev
```

**Terminal 2** (Metro Bundler):
```bash
cd mobile
npm start
```

**Terminal 3** (App):
```bash
cd mobile
npx react-native run-ios
# or
npx react-native run-android
```

## Testing the Complete Flow

1. Start the backend server
2. Launch the mobile app
3. Enter a valid summoner name (use your own)
4. Select your region
5. Click "Start Monitoring"
6. On your PC, start a League of Legends game
7. The app should detect the game when loading screen appears

## Troubleshooting

### Backend Issues

**Problem**: "RIOT_API_KEY is required"
- **Solution**: Make sure `.env` file exists and contains your API key

**Problem**: 403 Forbidden from Riot API
- **Solution**: Your API key may have expired. Regenerate it

**Problem**: 429 Too Many Requests
- **Solution**: You've hit rate limits. Wait or implement better caching

### Mobile App Issues

**Problem**: "Unable to resolve module"
- **Solution**: 
  ```bash
  cd mobile
  rm -rf node_modules
  npm install
  npx react-native start --reset-cache
  ```

**Problem**: iOS build fails
- **Solution**: 
  ```bash
  cd ios
  pod deintegrate
  pod install
  cd ..
  ```

**Problem**: Android build fails
- **Solution**: 
  ```bash
  cd android
  ./gradlew clean
  cd ..
  ```

**Problem**: Can't connect to backend from device
- **Solution**: Make sure your phone and computer are on the same WiFi network
- Use your computer's local IP address instead of `localhost`

### React Native Issues

**Problem**: "Execution failed for task ':app:installDebug'"
- **Solution**: Make sure an emulator is running or device is connected
  ```bash
  adb devices  # Should show your device
  ```

**Problem**: Metro Bundler not starting
- **Solution**: 
  ```bash
  npx react-native start --reset-cache
  ```

## Environment Variables Reference

### Backend `.env`

| Variable | Description | Example |
|----------|-------------|----------|
| `RIOT_API_KEY` | Your Riot API key | `RGAPI-...` |
| `RIOT_API_REGION` | Default region | `na1` |
| `PORT` | Server port | `3000` |
| `NODE_ENV` | Environment | `development` |
| `POLL_INTERVAL_MS` | Polling interval | `5000` |
| `CACHE_TTL_SECONDS` | Cache duration | `300` |

## Next Steps

1. Read [MVP_ARCHITECTURE.md](./MVP_ARCHITECTURE.md) for system design
2. Check [API_DOCS.md](./API_DOCS.md) for API reference
3. Review [CONTRIBUTING.md](./CONTRIBUTING.md) for contribution guidelines

## Getting Help

- **Riot API Docs**: [https://developer.riotgames.com/docs/lol](https://developer.riotgames.com/docs/lol)
- **React Native Docs**: [https://reactnative.dev/](https://reactnative.dev/)
- **GitHub Issues**: Report bugs and request features

## Production Deployment

For production deployment instructions, see [DEPLOYMENT.md](./DEPLOYMENT.md)