# GetVid

把全网视频，装进你的口袋 — the friendly video downloader for the entire web.

Download videos from 1000+ platforms. AI summarization, subtitle translation, 4K watermark-free.

## Quick start

```bash
# Install dependencies
npm install

# Start dev (server + web)
npm run dev
```

The web frontend runs on `http://localhost:5173`, proxying API calls to the server on `http://localhost:3001`.

## Project structure

```
├── server/         # Express API server
│   ├── routes/     # download, AI, license endpoints
│   ├── lib/        # yt-dlp wrapper, DeepSeek client, license logic
│   └── scripts/    # gen-license activation code tool
├── web/            # React + Vite + Tailwind frontend
│   └── src/
│       ├── components/  # UI components
│       └── lib/         # API client
└── package.json    # Monorepo root (npm workspaces)
```

## Prerequisites

- [Node.js](https://nodejs.org/) >= 18
- [yt-dlp](https://github.com/yt-dlp/yt-dlp) (auto-downloaded on first run)
- [ffmpeg](https://ffmpeg.org/) (for format conversion)

## Environment

Copy `.env.example` to `.env` and fill in your keys:

```bash
cp .env.example .env
```

| Variable | Description |
|---|---|
| `PORT` | Server port (default: 3001) |
| `DEEPSEEK_API_KEY` | DeepSeek API key for AI features |
| `LICENSE_SECRET` | Random secret for signing activation codes |

## Generating activation codes

```bash
npm run gen-license -- --tier pro --duration 30d
```

## License

Source code available for evaluation. Contact for commercial licensing.
