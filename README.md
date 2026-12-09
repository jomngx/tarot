# Arcana — Open-Source AI Tarot Web App

A responsive, zero-build static Tarot web application built for both **Desktop** and **Mobile**, designed to host for free on **GitHub Pages**.

## Features
- **Ask & Answer (1, 3, or 10-Card Celtic Cross)** — Full 78-card Rider-Waite-Smith deck with upright & reversed orientations.
- **Any Language** — Ask your question in any language; the AI automatically responds in that exact language.
- **Realistic Shuffle Animation** — Multi-stage split, riffle interleave, and cut animation before fanning out the deck.
- **Irregular, Textured Spread** — Cards feature organic rotation, vertical offset, and tactile grain/filigree textures.
  - **Desktop**: Hovering any card pops it cleanly above all other cards for effortless single-click drawing.
  - **Mobile**: Scroll smoothly through the spread; tap once to pop a card on top of everything, then tap a second time to confirm and draw.
- **Clarifier Cards** — Ask follow-up clarifier questions and draw additional cards from the remaining deck.
- **Bring Your Own AI Account** — Sign in via **OpenRouter 1-Click OAuth** (supports GPT-4o, Gemini, Claude) or connect your own **Google Gemini**, **OpenAI**, or custom API key directly from your browser.

## Easy-to-Remember URL on GitHub Pages
1. Create a public GitHub repository named `tarot` (so your URL is `https://<your-username>.github.io/tarot/`).
2. Push this project to the `main` branch:
   ```bash
   git remote add origin https://github.com/<your-username>/tarot.git
   git push -u origin main
   ```
3. In your GitHub repository, go to **Settings → Pages → Build and deployment → Source** and select **GitHub Actions** (or **Deploy from a branch: `main` / `(root)`**).
4. *(Optional)* Add a `CNAME` file with a custom domain (e.g. `tarot.yourdomain.com`) for an even shorter URL.
