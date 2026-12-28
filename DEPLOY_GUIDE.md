# Live Deployment Guide (Free GitHub Pages + Free Supabase Backend)

This project supports **two modes automatically**:
1. **Local Prototype Mode** (default when `.env.local` is not set): saves edits & images inside browser **IndexedDB**.
2. **Live Production Mode** (when `VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY` are set): uses **real Supabase Auth + Postgres Database + Cloud Image Storage**, so **every visitor worldwide** sees updates immediately and **only the signed-in owner** can edit/delete.

---

## Step 1 — Create a Free Supabase Project (~2 minutes)
1. Go to [supabase.com](https://supabase.com/) → Sign in → **New Project**.
2. Name it `sarvananda-portfolio` and save your database password safely.
3. Wait ~1 minute until the project is ready.

## Step 2 — Run the Database & Storage Setup Script
1. In Supabase, open **SQL Editor → New Query**.
2. Copy everything from **`supabase/schema.sql`** in this folder, paste it into the SQL Editor, and click **Run**.
   - This creates:
     - `portfolio_content` (public read, owner-only write)
     - `subscribers` (public subscribe, owner-only view/delete)
     - `contact_messages` (public submit, owner-only read/manage)
     - `portfolio-media` public storage bucket (owner-only upload/delete)

## Step 3 — Create the Researcher's Admin Login (Secure Auth)
1. Go to **Authentication → Providers → Email** and **turn OFF "Allow new users to sign up"** (so nobody else can create an account!).
2. Go to **Authentication → Users → Add User → Create new user**:
   - Enter Sarvananda's email address & an initial strong password.
   - Check **Auto Confirm User**.
3. He can change his password anytime inside **Owner CMS → Security & Backup**, or reset it via Supabase Auth email recovery.

## Step 4 — Copy Your Supabase API Keys
1. In Supabase, go to **Project Settings → API** (or **Connect**).
2. Copy:
   - **Project URL** (`https://xxxxx.supabase.co`)
   - **Publishable / Anon Key** (`eyJ...` or `sb_publishable_...`)
   - *(Never put the `service_role` secret key in the frontend!)*

## Step 5 — Push to GitHub & Deploy Free on GitHub Pages
1. Create a new GitHub repo (e.g., `sarvananda-portfolio`).
2. Inside `D:\sarvananda-kinetic-portfolio`, run:
   ```powershell
   git init
   git add .
   git commit -m "Initial live portfolio"
   git branch -M main
   git remote add origin https://github.com/<YOUR-USERNAME>/sarvananda-portfolio.git
   git push -u origin main
   ```
3. On GitHub, go to **Settings → Secrets and variables → Actions → New repository secret**:
   - Add `VITE_SUPABASE_URL` = your Supabase Project URL
   - Add `VITE_SUPABASE_ANON_KEY` = your Supabase Anon/Publishable Key
4. Go to **Settings → Pages → Source** → select **`GitHub Actions`**.
5. Push any change (or click **Actions → Deploy to GitHub Pages → Run workflow**).
6. Your live site is published at:
   `https://<YOUR-USERNAME>.github.io/sarvananda-portfolio/`

## Step 6 — First Login & Sync Initial Data
1. Visit `https://<YOUR-USERNAME>.github.io/sarvananda-portfolio/#/admin`.
2. Sign in with the email + password you created in **Step 3**.
3. Click **Sync Initial Data to Cloud** (or save any edit) — from that point on, every visitor worldwide sees live updates from Supabase!

## Step 7 — SEO After Going Live
1. Update `YOUR-USERNAME` inside `public/robots.txt` and `public/sitemap.xml` to your real GitHub Pages URL.
2. Add your live URL in **Google Search Console** and submit `sitemap.xml`.
3. Add the live portfolio URL inside Sarvananda's **LinkedIn, ORCID, Google Scholar, and ResearchGate** profiles.

## Can You Delete the Folder From Your Laptop After Pushing?
Yes! Once everything is pushed to GitHub and deployed, **all code lives safely in GitHub** and **all data & uploaded images live safely in Supabase**. You can delete `D:\sarvananda-kinetic-portfolio` anytime and re-clone it later if needed.
