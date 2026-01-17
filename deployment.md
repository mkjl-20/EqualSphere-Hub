# Deployment Guide: Making Equalsphere Hub Public

Equalsphere Hub is a full-stack web application. To make it accessible to everyone on the internet, follow these steps:

## 1. Prerequisites
*   **Source Code**: You already have the code!
*   **Database**: You'll need a live PostgreSQL database. I recommend **Supabase** or **Neon.tech** (both have free tiers).
*   **OpenAI Key**: If you want the AI Companion to use GPT-4, you'll need an API key from [OpenAI](https://platform.openai.com/).

## 2. Recommended Hosting Platforms
Since this is a Node.js + React app, these platforms are the easiest to use:

### A. Render.com (Highly Recommended)
1.  Create a Free account on Render.
2.  Connect your GitHub/GitLab repository.
3.  Choose **Web Service**.
4.  Settings:
    *   **Runtime**: Node
    *   **Build Command**: `npm install && npm run build`
    *   **Start Command**: `npm run start`
5.  Add **Environment Variables**:
    *   `DATABASE_URL`: Your PostgreSQL connection string.
    *   `SESSION_SECRET`: A long random string (e.g., `shhh_its_a_secret_123`).
    *   `OPENAI_API_KEY`: Your key (optional, will use fallback if missing).

### B. Railway.app
1.  Login to Railway and click **New Project**.
2.  Select **Deploy from GitHub repo**.
3.  Add variables (`DATABASE_URL`, `SESSION_SECRET`, etc.) in the **Variables** tab.
4.  Railway will automatically detect the build command and deploy.

---

## 3. Preparing for Production
Before you deploy, run this command locally to make sure everything builds correctly:
```bash
npm run build
```
This creates a `dist` folder which is what the server will actually run in production.

## 4. Progressive Web App (PWA)
Once your site is live (e.g., `https://your-site.render.com`), users can "install" it:
*   **Android/Chrome**: Click the three dots -> "Install App".
*   **iOS/Safari**: Click the Share button -> "Add to Home Screen".

---

## 5. Security Checklist
*   [ ] **HTTPS**: Use a hosting provider that provides SSL (Render/Railway do this automatically).
*   [ ] **Secrets**: Never hardcode API keys. Always use Environment Variables.
*   [ ] **Database**: Ensure your live database has backups enabled.

**If you need help with a specific platform, just let me know!** 🚀🤖
