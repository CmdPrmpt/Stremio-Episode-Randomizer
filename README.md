# 🎲 Episode Randomizer - Stremio Addon

A Stremio addon that randomly selects an episode from any TV series with one click.

## Features

- **One-Click Random Episode**: Click the stream option to jump to a random episode
- **Configurable Options**:
  - Exclude specials (Season 0)
  - Exclude current episode from shuffle
- **Deep Link Integration**: Uses Stremio deep links for seamless navigation
- **TMDB Integration**: Fetches episode data from The Movie Database

## Installation

### 1. Clone and Install

```bash
cd C:\Users\Sindl\.gemini\antigravity\scratch\episode-randomizer
npm install
```

### 2. Configure

Copy the `.env.example` file to `.env`:

```bash
copy .env.example .env
```

Edit `.env` if you need to change the port or BASE_URL:
```
PORT=7000
BASE_URL=http://localhost:7000
```

### 3. Run the Addon

```bash
npm start
```

### 4. Configure and Install in Stremio

1. Open your browser to `http://localhost:7000/configure`
2. Enter your TMDB API key
3. Choose your settings
4. Click "Generate Addon URL"
5. Click "Install" or copy the URL and add it in Stremio settings

## Usage

1. Navigate to any TV series in Stremio
2. Click on any episode
3. Look for the "🎲 Episode Randomizer" stream option
4. Click it to be redirected to a random episode from the series
5. Your debrid/streaming addons will provide the actual streams

## Known Limitations

- **Stremio v5 (Windows)**: Deep links may not work properly on Stremio v5 for Windows. The addon will open a browser redirect link which should be automatically closed after redirecting within Stremio.
- **Web Client**: Stremio Web has limited deep link support.

## Deployment

For public hosting, set the `BASE_URL` environment variable to your public URL:

```
BASE_URL=https://your-domain.com
```

## License

MIT
