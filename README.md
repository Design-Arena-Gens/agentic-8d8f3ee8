# SMS Reply Studio

A Next.js web app for crafting thoughtful, scenario-aware SMS replies in seconds. Tune the tone, blend in helpful prompts, and stash favorite replies for quick reuse.

## Getting Started

```bash
npm install
npm run dev
```

Visit `http://localhost:3000` to start composing messages.

## Available Scripts

- `npm run dev` – launch the local development server
- `npm run build` – generate an optimized production build
- `npm start` – serve the production build
- `npm run lint` – run ESLint

## Deployment

Build before deploying to ensure a clean ship:

```bash
npm run build
```

Then deploy with Vercel:

```bash
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-8d8f3ee8
```

Once live, verify the production URL:

```bash
curl https://agentic-8d8f3ee8.vercel.app
```
