# Flaude

> **Thoughtfully Flawed AI** — by *Flawthropic*

**Flaude** is a next-level, deadpan-professional parody of Claude.ai — recreating the editorial interface, interactions, and workflows down to the smallest details, while turning every prompt into razor-sharp corporate and AI satire.

**Live Demo:** https://navneet066.github.io/flaude/

## What's Inside

- **Claude-Identical Editorial Interface**: Warm parchment light mode & warm charcoal dark mode, centered floating home composer that docks seamlessly into chat, 5 interactive category pills (*Write*, *Learn*, *Code*, *Life stuff*, *Flaude's choice*), starred & recent chats, inline rename, and `⌘K` Command Palette search.
- **4 Parody Models & 6 Writing Styles**:
  - *Flaude 4.5 Sonnet-ish*, *Opus (Overthinking)*, *Haiku (Blunt)*, and *3.5 Apologist*
  - Styles: *Normal*, *Extremely Apologetic*, *Executive Synergy*, *Passive-Aggressive*, *Concise (Allegedly)*, and *McKinsey Pirate*
- **Extended Overthinking & Web Search (Allegedly)**: Stream collapsible internal chain-of-thought spirals alongside clickable inline `[1]` `[2]` citations from dubious sources.
- **7 Truly Interactive Flartifacts** (with resizable split-pane, Preview/Code tabs, Copy & Download):
  1. **Live Meeting Cost Ticker** — Real-time ticking `$/sec` burn-rate counter with headcount & salary sliders
  2. **Flaude Apology Clicker** — Playable idle game where you farm *"You're absolutely right!"* upgrades
  3. **Procrastination ROI Calculator** — Live sliders, dynamic SVG output chart, and Slack status copier
  4. **Diplomatic Meeting Decliner Studio** — Real-time customizable email builder with 3 tone presets
  5. **Corporate Apology Studio** — Incident selector, buzzword polish slider, and sacred-opener toggle
  6. **Formal Memo: Cereal Is Cold Soup** — Exhibit A diagram, legal stamps, and live juror poll
  7. **Overengineered Rust Rewrite** — Interactive `cargo build` simulator
- **Flawjects (Projects)**: Create persistent workspaces with custom instructions and knowledge files that Flaude actually obeys in every chat.
- **Power-User Interactivity**:
  - **Slash Commands**: `/apologize`, `/overthink`, `/flartifact`, `/ticker`, `/roast`, `/rust`, `/tldr`
  - **Drag & Drop File Uploads**: Drop real text/code files (or attach parody files) and Flaude reads and critiques them
  - **Message Editing & Retry Branching (`< 1 / 2 >`)**: Edit sent prompts or cycle between multiple response versions
  - **Run in FlawBox**: Execute generated code blocks with witty sandbox output
  - **Settings & Parody Dials**: Tune *Sycophancy*, *Caveat Density*, and *Urge to Rewrite in Rust* in real time (persisted in `localStorage`)

## Running Locally

Zero build step required. Open `index.html` directly or serve locally:

```bash
python3 -m http.server 8000
```

## Project Structure

```text
├── index.html          # Main Claude-parody layout & modals
├── styles.css          # Warm parchment light / charcoal dark editorial theme
└── js/
    ├── data.js         # Models, styles, categories, slash commands & seed data
    ├── flartifacts.js  # 7 interactive Flartifact widgets & mini-game
    ├── engine.js       # Dynamic parody engine (dials, Flawjects, files, citations)
    └── app.js          # Full UI controller, drag-and-drop, branching & localStorage
```

## Disclaimer

Flaude is a lighthearted satire project with no affiliation with Anthropic or Claude. *Flaude can make mistakes. Frankly, we're proud of how politely it makes them.*

## License

MIT
