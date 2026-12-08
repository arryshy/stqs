# SMART TBM QR SYSTEM (STQS)
Production app: React + TypeScript + Vite + Tailwind + Supabase (database, auth, storage).
There is no demo mode: it needs a Supabase project to work.
Steps: 1) create Supabase project, 2) run supabase/schema.sql in SQL Editor, 3) copy .env.example to .env and fill in, 4) deploy to Vercel with the same 3 variables.
After deployment set VITE_SITE_URL to your real Vercel address BEFORE printing any QR codes.
In Supabase > Authentication > URL Configuration, set Site URL to your Vercel address and add it to Redirect URLs.
