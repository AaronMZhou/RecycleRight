# RecycleRight

Smart waste sorting for Ohio State. Point your phone camera at an item (or type what it is), and RecycleRight tells you whether it goes in **recycling, trash, or compost**, explains why, and shows you the nearest bin on campus.

**Live:** https://recycleright-nu.vercel.app

## Features

- **AI classification:** a Supabase Edge Function sends the photo or description to a vision LLM with a strict tool-call schema, so every answer comes back as a structured category, confidence, label, and explanation. When an item is ambiguous, the model asks a follow-up question (for example, "Is it food-soiled?") that can change the answer. When unsure, it leans toward trash to avoid contaminating recycling.
- **Offline fallback:** if the AI call fails, a keyword-based classifier still returns a sensible answer.
- **Campus bin map:** a MapLibre map of bin stations near the Ohio Union, Thompson Library, RPAC and more, showing which streams each station takes. You can import your own bin locations from a CSV, JSON, or GeoJSON file.
- **Points and leaderboard:** each scan earns points, saved to your scan history and ranked on a campus leaderboard.
- **Accounts:** Supabase Auth, with row-level security so users can only read and change their own scan history.

## Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, shadcn/ui, TanStack Query, MapLibre GL, Recharts
- **Backend:** Supabase (Postgres, Auth, row-level security, Deno Edge Functions)
- **AI:** Gemini vision model via tool calling

## Run locally

```bash
npm install
npm run dev
```

Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in `.env`, and deploy `supabase/functions/classify` with its API key set as a secret.
