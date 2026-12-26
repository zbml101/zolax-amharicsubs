# Amharic Subtitles (ንዑስ ጽሑፍ)

React + Vite web app. Supabase = login + database. GitHub = code. Cloudflare Pages = hosting, DNS, domain.
Speech recognition = a free, self-hosted Amharic model (`asr-server/`). No paid services.

## 1. Supabase (free plan)
1. Create a project. In **SQL Editor**, run `supabase/schema.sql`. (Older install? Run `supabase/migrations/add_style.sql` instead.)
2. **Authentication > URL Configuration**: Site URL = `https://yourdomain.com`; add `http://localhost:5173` to Redirect URLs.

## 2. The Amharic speech server (free GPU)
Uses the open model `snapwre/hohe-asr-amharic` (CC BY 4.0, trained on 880 hours of Amharic, with a 5-gram language model) plus Silero VAD for subtitle timing. Credit: Chapi and the Dataset.ET contributors.
1. Open Google Colab, upload `asr-server/amharic_asr_colab.ipynb`, set **Runtime > T4 GPU**, run all cells.
2. Copy the `https://….trycloudflare.com` address it prints.
3. In the web app, paste it under "Transcription server" and click **Test connection**.
Colab sessions end after a while: rerun the notebook and paste the new address. Kaggle notebooks (free GPU) or any PC/server with a GPU can run `asr-server/server.py` the same way (`pip install -r asr-server/requirements.txt && uvicorn server:app --port 8000`).
Set a password with `ASR_TOKEN` if you do not want strangers using your server. Without a GPU it is slower but can work for short clips. To try another model, set `MODEL_ID` (it must be a CTC model with the same file layout).

## 2b. Always-on speech server (free Hugging Face Space, recommended)
Colab stops after a while and its address changes, so the app shows "Not reachable". A Hugging Face Space gives you a permanent address for free, with no card.
1. Create a free account at huggingface.co, then **New Space**: SDK **Docker** (Blank), hardware **CPU basic (free)**.
2. In the Space, **Files > Add file > Upload files**, and upload the four files in `asr-server/hf-space/` (`Dockerfile`, `README.md`, `requirements.txt`, `server.py`). The first build takes about 10 to 15 minutes.
3. Your address is `https://USERNAME-SPACENAME.hf.space`. Paste it in the app under Server, or set `VITE_ASR_URL` in Cloudflare Pages and redeploy so nobody has to paste it.
4. Free Spaces have no GPU, so transcription is slower than Colab (try a short clip first). A free Space goes to sleep after a couple of days without visitors. The app now wakes a sleeping server by itself before transcribing, which takes a minute or two.
5. **Keep it awake 24/7 for free** with either option (one is enough):
   - GitHub: in your repo go to Settings > Secrets and variables > Actions > Variables and add `ASR_URL` = your Space address. The included workflow `.github/workflows/keepalive.yml` then opens it every 30 minutes. (GitHub pauses scheduled workflows after 60 days with no repo activity. Re-enable them in the Actions tab.)
   - Cloudflare: edit `ASR_URL` in `keepalive/wrangler.toml`, then run `npx wrangler deploy` inside `keepalive/`. It pings every 20 minutes on the free Workers plan.

## 3. Run locally
```
cp .env.example .env   # Supabase URL + anon key (Settings > API)
npm install && npm run dev
```

## 4. GitHub
```
git init && git add . && git commit -m "Initial commit"
git remote add origin git@github.com:YOU/amharic-subs.git && git push -u origin main
```

## 5. Cloudflare Pages + domain
1. Workers & Pages > Create > Pages > Connect to Git, pick the repo.
2. Build command `npm run build`, output directory `dist`.
3. Environment variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (optionally `VITE_ASR_URL`).
4. Custom domains > Set up a domain. If DNS is already on Cloudflare, records are created for you.

## 6. Phone app (Android)
**Easiest, free, no store: install it as an app (PWA).** Open your website in Chrome on the phone, tap the menu, then **Install app** (or use the **Install app** button inside the website). It gets a home-screen icon and opens full screen. On iPhone use Safari: Share, then Add to Home Screen.

**Real Android file (APK), built for free by GitHub:**
1. Push the project to GitHub (step 4). In the repo go to Settings > Secrets and variables > Actions and add secrets `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (and the variable `ASR_URL`).
2. The workflow `.github/workflows/android.yml` runs on every push to `main`. After about 10 minutes, open the repo's **Releases** page, download `app-debug.apk` from "Android app (latest)", and open it on the phone. Android will ask you to allow installing from this source.
3. Each new build is signed with a new test key, so uninstall the old app before installing a newer APK.
4. Inside the app, downloads (subtitle files and videos) open the Android share sheet, where you choose Save to Files or another app.
Google Play needs a one-time paid developer account, so it is not part of this free setup. To build on your own computer: install Node 24, then `npm run build && npx cap sync android` and open the `android` folder in Android Studio.

## 7. Windows app
**Easiest:** open your website in Edge or Chrome on Windows and click the install icon in the address bar (or menu > Install). It gets its own window and a Start menu icon.

**Real Windows program (.exe), built free by GitHub:** the workflow `.github/workflows/windows.yml` uses the same secrets as the Android one. After a push to `main` (about 5 minutes), open the repo's **Releases** page, tag "Windows app (latest)", and download:
- `Amharic-Subtitles-Setup-1.0.0.exe`, a normal installer (Start menu and desktop shortcut), or
- `Amharic-Subtitles-Portable-1.0.0.exe`, which runs without installing.

The app is not code-signed, so Windows SmartScreen may say "Windows protected your PC". Click **More info**, then **Run anyway**. To try it on your own computer: `npm install`, then `npm run desktop`. To build the installer yourself on Windows: `npm run dist:win` (the files appear in `release/`).
Downloads in the Windows app open the normal Save As window.

## Notes
- Video size: convert to 9:16, 16:9, 1:1 or 4:5 (crop to fill with an adjustable crop position, or fit over a blurred background). Subtitle size and position adapt to the chosen shape, in the preview, the exported video and the ASS file.
- Editor: karaoke word colours, font/colour/position controls, split and merge lines, find and replace, autosave, and project delete.
- "Create video" records the preview in the browser (real time) and downloads an MP4 or WebM with the subtitles burned in. No server needed.
- Downloads: SRT (top/middle/bottom only), VTT and ASS (exact position), Text.
- Media files stay on the user's device; only subtitles and positions are saved.
- Variables starting with `VITE_` are public in the built site. Do not treat `VITE_ASR_TOKEN` as a secret.
