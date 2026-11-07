# Resume AI: frontend

Next.js interface for [Resume AI API](https://github.com/Med-Amine-03/resime_api): upload a resume, read the LLM analysis report, download an improved version and generate a cover letter for a job offer.

Live demo: [resume-frontend-indol.vercel.app](https://resume-frontend-indol.vercel.app/)

## Pages

| Page | What it does |
|---|---|
| `/upload` | Upload a resume (PDF or DOCX) |
| `/report` | LLM analysis: strengths, weaknesses, suggested improvements, keywords |
| `/success` | Download the improved resume |
| `/jobs` | Job offers and cover letter generation |
| `/login`, `/settings` | Account and preferences (Supabase authentication) |

## Tech stack

Next.js · React · TypeScript · Tailwind CSS · shadcn/ui · Supabase Auth · Vercel

The backend (FastAPI, Llama 3 via Hugging Face Inference, Docker on Render) is in [resime_api](https://github.com/Med-Amine-03/resime_api).

## Run it

```bash
git clone https://github.com/Med-Amine-03/resume_frontend.git
cd resume_frontend
npm install
npm run dev   # http://localhost:3000
```

Set `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local` first.
