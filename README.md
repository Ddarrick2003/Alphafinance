# Every Last Coin — setup guide

A finance tracker with a self-learning categorizer, synced across your devices via login.

Stack: React + Vite (frontend) · Supabase (auth + database, free) · Vercel (hosting, free)

---

## 1. Create your database (Supabase) — ~5 minutes

1. Go to https://supabase.com, sign up free, click **New Project**.
2. Pick any name/region, set a database password (save it somewhere), wait ~2 min for it to spin up.
3. In the left sidebar, open **SQL Editor** → **New query**. Paste in the contents of
   `supabase-schema.sql` (included in this project) and click **Run**. This creates the table
   that stores your data and locks it down so only you can read/write your own row.
4. In the left sidebar, go to **Project Settings → API**. Copy:
   - **Project URL**
   - **anon public** key
5. (Optional but recommended for testing) Go to **Authentication → Providers → Email** and turn
   OFF "Confirm email" so you can sign in immediately after signing up, without checking an inbox.
   You can turn it back on later for real use.

## 2. Configure the project

1. In this project folder, copy `.env.example` to a new file named `.env`.
2. Paste in your Project URL and anon key from step 1.4:
   ```
   VITE_SUPABASE_URL=https://xxxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJ...
   ```

## 3. Run it locally

```bash
npm install
npm run dev
```
Open the printed localhost URL. Sign up with an email/password, and you're in.

## 4. Put it on the internet (Vercel, free)

1. Create a free GitHub account if you don't have one, and a new empty repository.
2. Push this project to it:
   ```bash
   git init
   git add .
   git commit -m "Every Last Coin"
   git branch -M main
   git remote add origin YOUR_GITHUB_REPO_URL
   git push -u origin main
   ```
3. Go to https://vercel.com, sign up free with your GitHub account.
4. Click **Add New → Project**, select your repo, click **Import**.
5. Vercel auto-detects Vite. Before deploying, open **Environment Variables** and add the same
   two values from your `.env`:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
6. Click **Deploy**. In about a minute you'll get a live URL like `every-last-coin.vercel.app`
   — that's your app, on the internet, with your own login.

From then on, any time you want to update the app, push new commits to GitHub and Vercel
redeploys automatically.

## 5. Install it as an app (PWA)

This project includes a web app manifest and service worker, so once it's deployed on Vercel
(regular `http://localhost` works too, but install prompts need a real HTTPS domain to show up
reliably on most browsers/phones):

**Android (Chrome):** open your Vercel URL → tap the **⋮** menu → **Install app** (or you may get
an automatic install banner). It installs with its own icon, opens full-screen, no browser bar.

**iPhone/iPad (Safari):** open your Vercel URL → tap the **Share** icon → **Add to Home Screen**.
Safari doesn't show a native "Install" prompt the way Chrome does, but this achieves the same
result — a home screen icon that opens full-screen.

**Desktop (Chrome/Edge):** open your Vercel URL → look for an **install icon** (a small monitor
with a down arrow) in the address bar → click it → **Install**. It'll open in its own window and
appear in your Start Menu/Applications, just like a native app.

## Notes

- Each user's data is one JSON row in the `user_finance_data` table — your transactions,
  savings targets, and the learned classifier all live there, protected by Supabase's
  row-level security so no other user can see your row.
- Currency is set to KSh (Kenyan Shilling) — change the `fmt()` function in `src/lib/finance.js`
  if you'd like a different currency.
- To add more users, just have them sign up on the same site — each gets their own private data.
