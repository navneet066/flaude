# Flaude

> **Thoughtfully Flawed AI** — by *Flawthropic*

**Flaude** is a deadpan-professional parody of Claude.ai powered by **real, 100% free LLMs** directly in the browser (zero backend server required) — combining genuine AI intelligence with Flaude's editorial polish, **Extended Overthinking**, **Parody Dials**, **Flawjects**, and live AI-generated **Flartifacts**.

**Live Demo:** https://navneet066.github.io/flaude/

## Real Free Models Under the Hood

Click the **Free Cloud** status pill in the top bar (or open the Model Selector → **Configure →**) to switch between any free AI backend at any time:

| Backend | Cost | API Key? | Highlights |
| --- | --- | --- | --- |
| **Pollinations Free Cloud** | $0 | No key needed *(optional free key)* | Instant zero-signup cloud inference out of the box |
| **Browser WebGPU (WebLLM)** | $0 | No key needed | Runs real open-weight LLMs (*Llama 3.2 1B*, *Qwen 2.5 1.5B*, *SmolLM2 1.7B*, *Phi-3.5 Mini*) locally on your GPU via WebGPU — 100% private |
| **OpenRouter Free Models** | $0 | Free key (no credit card) | One free key unlocks 20+ `$0` models via `openrouter/free` + live `:free` model fetcher |
| **Google Gemini Free Tier** | $0 | Free key (no credit card) | Native browser SSE streaming with *Gemini 2.5 Flash* / *Flash-Lite* |
| **Groq Free LPU Tier** | $0 | Free key (no credit card) | Blazing-fast inference on *Llama 3.3 70B*, *Qwen 3 32B*, *GPT-OSS 20B* |
| **Custom / Local Ollama** | $0 | Optional | Connect local `http://localhost:11434/v1` (Ollama), LM Studio, or NVIDIA NIM |
| **Offline Parody Engine** | $0 | None | Built-in zero-network satire engine + optional automatic fallback |

> **Privacy:** API keys are stored strictly in your browser's `localStorage` and sent directly from your browser to your selected provider.

## Features

- **Dynamic Flaude System Prompting**: Real models stay in Flaude's deadpan-professional character, obey your chosen persona (*Sonnet-ish 4.5*, *Opus Overthinking*, *Haiku Blunt*, *3.5 Apologist*), 6 writing styles, live **Calibration Dials** (*Sycophancy*, *Caveat Density*, *Urge to Rewrite in Rust*), and **Flawject** custom instructions.
- **Live Extended Overthinking**: Streams real `<overthink>` / native model reasoning inside collapsible chain-of-thought accordions.
- **Live AI-Generated + 7 Built-In Flartifacts**: Ask Flaude to build any interactive HTML/CSS/JS app or widget and it renders live inside a sandboxed split-pane preview (with **Preview / Code**, **Copy**, and **Download**), alongside 7 built-in Flartifacts (*Live Meeting Cost Ticker*, *Playable Apology Clicker*, *Procrastination ROI Calculator*, *Diplomatic Meeting Decliner*, *Corporate Apology Studio*, *Cereal-as-Soup Legal Memo*, and *Rust Build Simulator*).
- **Claude-Identical Power-User UX**: Centered-to-docked composer, 5 category pills, `⌘K` search palette, drag-and-drop real file reading, slash commands (`/apologize`, `/overthink`, `/flartifact`, `/ticker`, `/roast`, `/rust`, `/tldr`), inline message editing, and `< 1 / 2 >` retry branching.

## Project Structure

```text
├── index.html          # Main Claude-parody layout & Free AI Engine modal
├── styles.css          # Warm parchment light / charcoal dark editorial theme
└── js/
    ├── data.js         # Models, styles, categories, slash commands & seed data
    ├── flartifacts.js  # 7 built-in interactive Flartifacts + live sandboxed AI Flartifact renderer
    ├── llm.js          # Real free LLM providers (SSE streaming, WebGPU WebLLM, prompt compiler)
    ├── engine.js       # Offline parody fallback engine
    └── app.js          # Full UI controller, branching, Flawjects & localStorage
```

## Running Locally

Zero build step required. Serve locally with:

```bash
python3 -m http.server 8000
```

## Disclaimer

Flaude is a lighthearted satire project with no affiliation with Anthropic or Claude. *Flaude can make mistakes. Frankly, we're proud of how politely it makes them.*

## License

MIT
