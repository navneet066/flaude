// ============================================================================
// FLAUDE — 7 Truly Interactive Flartifacts (Live Widgets, Tickers & Mini-Game)
// ============================================================================

let _tickerInterval = null;
let _tickerRunning = false;
let _tickerSeconds = 0;

let _clickerInterval = null;
const _clickerState = {
  apologies: 0,
  perClick: 1,
  perSec: 0,
  upgrades: [
    { id: 'u1', name: 'Auto-Caveat Macro', desc: '+1 apology / sec', baseCost: 12, count: 0, rate: 1 },
    { id: 'u2', name: 'Junior Sycophant Intern', desc: '+5 apologies / sec', baseCost: 50, count: 0, rate: 5 },
    { id: 'u3', name: 'Opus Overthinking Cluster', desc: '+22 apologies / sec', baseCost: 180, count: 0, rate: 22 }
  ]
};

const _memoVotes = { soup: 14, notSoup: 11 };

function stopArtifactTimers() {
  if (_tickerInterval) { clearInterval(_tickerInterval); _tickerInterval = null; _tickerRunning = false; }
  if (_clickerInterval) { clearInterval(_clickerInterval); _clickerInterval = null; }
}

const ARTIFACT_TEMPLATES = {
  'meeting-ticker': {
    id: 'meeting-ticker',
    title: 'Meeting-That-Could-Have-Been-An-Email Ticker',
    category: 'Interactive Tool',
    filename: 'meeting-cost-ticker.html',
    subtitle: 'Live Burn-Rate Flartifact · Real-Time',
    source: `// Live Enterprise Meeting Burn-Rate Engine
export function costPerSecond(attendees, avgHourlyRate) {
  return (attendees * avgHourlyRate) / 3600;
}
// Tip: Accidentally share screen when burn rate exceeds $400.`,
    renderPreview: () => `
      <div class="rounded-2xl bg-[var(--card)] border border-[var(--card-border)] p-5 space-y-5">
        <div class="flex items-start justify-between gap-2">
          <div>
            <div class="text-xs uppercase tracking-wider text-[var(--muted-foreground)] font-medium">Real-Time Fiscal Awareness</div>
            <h3 class="font-editorial text-2xl font-normal mt-0.5">Live Meeting Cost Ticker</h3>
          </div>
          <span id="ticker-badge" class="px-2.5 py-1 rounded-full text-xs font-medium bg-[var(--secondary)] text-[var(--muted-foreground)]">Paused</span>
        </div>

        <div class="p-5 rounded-2xl bg-[var(--background)] border border-[var(--card-border)] text-center space-y-1">
          <div class="text-xs text-[var(--muted-foreground)]">Estimated company money evaporated</div>
          <div id="ticker-dollars" class="font-editorial text-4xl sm:text-5xl font-semibold brand-terracotta tabular-nums">$0.00</div>
          <div id="ticker-clock" class="text-xs font-code text-[var(--muted-foreground)] tabular-nums">00:00 elapsed · 0 emails avoided</div>
        </div>

        <div class="space-y-3.5">
          <div>
            <div class="flex justify-between text-xs mb-1">
              <label for="tk-people" class="font-medium">People trapped on this call</label>
              <span id="tk-people-val" class="font-code brand-terracotta">9 people</span>
            </div>
            <input id="tk-people" type="range" min="2" max="40" value="9" oninput="refreshTickerLabels()" class="w-full accent-[#D97757] cursor-pointer" />
          </div>
          <div>
            <div class="flex justify-between text-xs mb-1">
              <label for="tk-rate" class="font-medium">Average loaded hourly rate</label>
              <span id="tk-rate-val" class="font-code brand-terracotta">$95 / hr</span>
            </div>
            <input id="tk-rate" type="range" min="35" max="300" step="5" value="95" oninput="refreshTickerLabels()" class="w-full accent-[#D97757] cursor-pointer" />
          </div>
        </div>

        <div class="flex flex-wrap gap-2">
          <button id="ticker-toggle-btn" onclick="toggleMeetingTicker()" class="flex-1 py-2.5 rounded-xl text-xs font-medium bg-terracotta text-white transition-colors">Start Live Ticker</button>
          <button onclick="resetMeetingTicker()" class="px-4 py-2.5 rounded-xl text-xs font-medium bg-[var(--secondary)] hover:bg-[var(--background)] border border-[var(--border)]">Reset</button>
        </div>

        <div id="ticker-snark" class="text-xs text-[var(--muted-foreground)] italic text-center">Press Start when someone says “Can everyone see my screen?”</div>
      </div>
    `,
    onMount: () => {
      refreshTickerLabels();
      updateTickerDisplay();
    }
  },

  'apology-clicker': {
    id: 'apology-clicker',
    title: 'Flaude Apology Clicker (Playable)',
    category: 'Mini-Game',
    filename: 'apology-clicker.html',
    subtitle: 'Playable Flartifact · Idle Satire',
    source: `// Flaude Apology Clicker v1.0
// Farm "You're absolutely right!" at enterprise scale.
let apologies = 0;
function issueApology() {
  apologies += 1;
  console.log("You're absolutely right! Total:", apologies);
}`,
    renderPreview: () => `
      <div class="rounded-2xl bg-[var(--card)] border border-[var(--card-border)] p-5 space-y-5">
        <div class="text-center space-y-1">
          <div class="text-xs uppercase tracking-wider text-[var(--muted-foreground)] font-medium">Playable Idle Flartifact</div>
          <h3 class="font-editorial text-2xl font-normal">Apology Clicker</h3>
          <div class="flex items-baseline justify-center gap-2 pt-1">
            <span id="clk-total" class="font-editorial text-4xl font-semibold brand-terracotta tabular-nums">0</span>
            <span class="text-xs text-[var(--muted-foreground)]">apologies</span>
          </div>
          <div id="clk-rate" class="text-xs font-code text-[var(--muted-foreground)]">0.0 apologies / sec</div>
        </div>

        <div class="flex justify-center">
          <button onclick="clickApologyStar()" class="group w-32 h-32 rounded-full bg-[var(--background)] hover:bg-[var(--secondary)] active:scale-95 border-2 border-terracotta flex flex-col items-center justify-center gap-1 transition-all shadow-sm cursor-pointer">
            <svg class="w-10 h-10 brand-terracotta transition-transform group-hover:rotate-12" viewBox="0 0 32 32" fill="none">
              <g stroke="currentColor" stroke-width="2.3" stroke-linecap="round">
                <line x1="16" y1="3.5" x2="16" y2="11" /><line x1="16" y1="21" x2="16" y2="28.5" />
                <line x1="3.5" y1="16" x2="11" y2="16" /><line x1="21" y1="16" x2="28.5" y2="16" />
                <line x1="7.2" y1="7.2" x2="12.5" y2="12.5" /><line x1="19.5" y1="19.5" x2="25.2" y2="24.2" />
                <line x1="24.8" y1="7.2" x2="19.5" y2="12.5" /><line x1="12.2" y1="19.8" x2="6.0" y2="27.0" />
              </g>
              <circle cx="16" cy="16" r="2.2" fill="currentColor" />
            </svg>
            <span class="text-xs font-medium">You’re right!</span>
          </button>
        </div>

        <div id="clk-quote" class="text-xs text-center text-[var(--muted-foreground)] min-h-[1.25rem]">Click the starburst to validate the user.</div>

        <div class="space-y-2">
          <div class="text-xs font-medium text-[var(--muted-foreground)]">Humility Upgrades</div>
          <div id="clk-upgrades" class="space-y-2"></div>
        </div>
      </div>
    `,
    onMount: () => {
      renderClickerUI();
      if (_clickerInterval) clearInterval(_clickerInterval);
      _clickerInterval = setInterval(() => {
        if (_clickerState.perSec > 0) {
          _clickerState.apologies += _clickerState.perSec / 5;
          renderClickerUI();
        }
      }, 200);
    }
  },

  'procrastination-roi': {
    id: 'procrastination-roi',
    title: 'Procrastination ROI Calculator',
    category: 'Interactive Tool',
    filename: 'procrastination-roi.js',
    subtitle: 'Interactive Flartifact · Board-Ready',
    source: `// Procrastination ROI Engine v2.0
// Statistically valid as long as nobody checks the denominator
export function calculateBreakROI(breakMinutes, coffeeCups, dreadLevel) {
  const clarityGain = Math.round(breakMinutes * 4.5 + coffeeCups * 42 + dreadLevel * 18);
  const vibesRestored = Math.min(99, Math.round(45 + breakMinutes * 0.7 + coffeeCups * 8));
  return { clarityGain, vibesRestored };
}`,
    renderPreview: () => `
      <div class="rounded-2xl bg-[var(--card)] border border-[var(--card-border)] p-5 space-y-5">
        <div>
          <div class="text-xs uppercase tracking-wider text-[var(--muted-foreground)]">Executive Justification Suite</div>
          <h3 class="font-editorial text-2xl font-normal mt-0.5">Procrastination ROI Calculator</h3>
          <p class="text-xs text-[var(--muted-foreground)] mt-1">Converts raw workplace guilt into board-approved productivity metrics.</p>
        </div>

        <div class="space-y-3.5">
          <div>
            <div class="flex justify-between text-xs mb-1"><label for="roi-mins" class="font-medium">Proposed break length</label><span id="roi-mins-val" class="font-code brand-terracotta">20 min</span></div>
            <input id="roi-mins" type="range" min="5" max="90" value="20" oninput="updateROI()" class="w-full accent-[#D97757] cursor-pointer" />
          </div>
          <div>
            <div class="flex justify-between text-xs mb-1"><label for="roi-coffee" class="font-medium">Artisanal beverages consumed</label><span id="roi-coffee-val" class="font-code brand-terracotta">2 cups</span></div>
            <input id="roi-coffee" type="range" min="0" max="5" value="2" oninput="updateROI()" class="w-full accent-[#D97757] cursor-pointer" />
          </div>
          <div>
            <div class="flex justify-between text-xs mb-1"><label for="roi-dread" class="font-medium">Task dread index (1–10)</label><span id="roi-dread-val" class="font-code brand-terracotta">8 / 10</span></div>
            <input id="roi-dread" type="range" min="1" max="10" value="8" oninput="updateROI()" class="w-full accent-[#D97757] cursor-pointer" />
          </div>
        </div>

        <!-- Live Dynamic SVG Chart -->
        <div class="p-3.5 rounded-xl bg-[var(--background)] border border-[var(--card-border)]">
          <div class="text-xs text-[var(--muted-foreground)] mb-2">Projected Output Trajectory (Completely Real)</div>
          <svg id="roi-svg" viewBox="0 0 300 90" class="w-full h-24 overflow-visible"></svg>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="p-3 rounded-xl bg-[var(--background)] border border-[var(--card-border)]">
            <div class="text-xs text-[var(--muted-foreground)]">Clarity ROI</div>
            <div id="roi-score" class="font-editorial text-2xl font-semibold mt-0.5 brand-terracotta">+318%</div>
          </div>
          <div class="p-3 rounded-xl bg-[var(--background)] border border-[var(--card-border)]">
            <div class="text-xs text-[var(--muted-foreground)]">Vibes Restored</div>
            <div id="roi-vibes" class="font-editorial text-2xl font-semibold mt-0.5">75%</div>
          </div>
        </div>

        <div class="p-3.5 rounded-xl bg-[var(--background)] border border-[var(--card-border)] space-y-1">
          <div class="text-xs font-medium text-[var(--muted-foreground)]">Recommended Slack Status</div>
          <div id="roi-verdict" class="text-xs sm:text-sm font-medium"></div>
        </div>

        <button onclick="copyROISlack()" class="w-full py-2.5 rounded-xl text-xs font-medium bg-terracotta text-white transition-colors">Copy Slack Status</button>
      </div>
    `,
    onMount: () => updateROI()
  },

  'friday-email': {
    id: 'friday-email',
    title: 'Diplomatic Meeting Decliner Studio',
    category: 'Interactive Tool',
    filename: 'polite-meeting-decline.txt',
    subtitle: 'Interactive Flartifact · HR-Safe',
    source: `Subject: Re: Quick Sync — Friday 4:00 PM\n\nHi team,\n\nI am genuinely thrilled about our Q3 momentum! To protect the integrity of our shared bandwidth, I won't be able to join at 4pm Friday. Drop action items in a doc and I'll circle back Monday with fresh eyes.\n\nWarmest regards,\n[Your Name]`,
    renderPreview: () => `
      <div class="rounded-2xl bg-[var(--card)] border border-[var(--card-border)] p-5 space-y-4">
        <div>
          <div class="text-xs uppercase tracking-wider text-[var(--muted-foreground)]">Corporate Diplomacy Engine</div>
          <h3 class="font-editorial text-2xl font-normal mt-0.5">Polite Meeting Decliner</h3>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          <div>
            <label for="em-title" class="block text-[var(--muted-foreground)] mb-1">Meeting title</label>
            <input id="em-title" type="text" value="Quick Sync: Q3 Alignment" oninput="renderEmailStudio()" class="w-full px-3 py-1.5 rounded-lg bg-[var(--background)] border border-[var(--border)] focus:outline-none focus:border-terracotta" />
          </div>
          <div>
            <label for="em-when" class="block text-[var(--muted-foreground)] mb-1">Time slot</label>
            <input id="em-when" type="text" value="Friday at 4:00 PM" oninput="renderEmailStudio()" class="w-full px-3 py-1.5 rounded-lg bg-[var(--background)] border border-[var(--border)] focus:outline-none focus:border-terracotta" />
          </div>
        </div>

        <div class="flex flex-wrap gap-1.5">
          <button onclick="setEmailTone('thrilled')" id="tone-thrilled" class="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-terracotta text-white">Inexplicably Thrilled</button>
          <button onclick="setEmailTone('busy')" id="tone-busy" class="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[var(--secondary)] border border-[var(--card-border)]">Vaguely Strategic</button>
          <button onclick="setEmailTone('honest')" id="tone-honest" class="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[var(--secondary)] border border-[var(--card-border)]">Dangerously Honest</button>
        </div>

        <div class="p-4 rounded-xl bg-[var(--background)] border border-[var(--card-border)] text-sm space-y-2 leading-relaxed">
          <div class="text-xs text-[var(--muted-foreground)] pb-2 border-b border-[var(--card-border)]"><strong>Subject:</strong> <span id="email-subj"></span></div>
          <div id="email-body" class="whitespace-pre-line text-xs sm:text-sm"></div>
        </div>

        <button onclick="copyEmailDraft()" class="w-full py-2.5 rounded-xl text-xs font-medium bg-terracotta text-white transition-colors">Copy Email Draft</button>
      </div>
    `,
    onMount: () => renderEmailStudio()
  },

  'apology-builder': {
    id: 'apology-builder',
    title: 'Corporate Apology Studio',
    category: 'Interactive Tool',
    filename: 'corporate-apology.txt',
    subtitle: 'Interactive Flartifact · Damage Control',
    source: `Subject: Following up with full ownership\n\nYou're absolutely right — thank you for flagging this with such clarity. I take full ownership of the learning opportunity and have already spun up a retroactive alignment doc.`,
    renderPreview: () => `
      <div class="rounded-2xl bg-[var(--card)] border border-[var(--card-border)] p-5 space-y-4">
        <div>
          <div class="text-xs uppercase tracking-wider text-[var(--muted-foreground)]">Flawthropic PR Desk</div>
          <h3 class="font-editorial text-2xl font-normal mt-0.5">Corporate Apology Studio</h3>
        </div>

        <div class="space-y-3 text-xs">
          <div>
            <label for="ap-incident" class="block font-medium text-[var(--muted-foreground)] mb-1">What happened?</label>
            <select id="ap-incident" onchange="renderApologyBuilder()" class="w-full px-3 py-2 rounded-xl bg-[var(--background)] border border-[var(--border)] focus:outline-none">
              <option value="replyall">Replied-all to 4,000 employees with “lol”</option>
              <option value="prod">Accidentally deployed untested code on Friday</option>
              <option value="late">Arrived 11 minutes late holding an iced matcha</option>
              <option value="muted">Talked passionately on mute for 4 minutes</option>
            </select>
          </div>
          <div>
            <div class="flex justify-between mb-1"><label for="ap-polish" class="font-medium">Corporate buzzword polish</label><span id="ap-polish-val" class="font-code brand-terracotta">80%</span></div>
            <input id="ap-polish" type="range" min="10" max="100" value="80" oninput="renderApologyBuilder()" class="w-full accent-[#D97757] cursor-pointer" />
          </div>
          <label class="flex items-center gap-2 cursor-pointer">
            <input id="ap-sacred" type="checkbox" checked onchange="renderApologyBuilder()" class="accent-[#D97757]" />
            <span>Open with sacred “You’re absolutely right!”</span>
          </label>
        </div>

        <div id="ap-output" class="p-4 rounded-xl bg-[var(--background)] border border-[var(--card-border)] text-xs sm:text-sm whitespace-pre-line leading-relaxed"></div>

        <button onclick="copyApologyBuilder()" class="w-full py-2.5 rounded-xl text-xs font-medium bg-terracotta text-white transition-colors">Copy Apology</button>
      </div>
    `,
    onMount: () => renderApologyBuilder()
  },

  'cereal-memo': {
    id: 'cereal-memo',
    title: 'Formal Memo: Cereal Is Cold Soup',
    category: 'Legal-ish Document',
    filename: 'cereal-soup-memorandum.txt',
    subtitle: 'Legal-ish Flartifact · Confidential',
    source: `MEMORANDUM\nTO: Kitchen Stakeholders\nFROM: Flaude, Senior Culinary Ontologist\nRE: Taxonomic Classification of Cereal\n\nEXECUTIVE SUMMARY\nCereal satisfies 4 of 5 criteria for an unheated, grain-forward dairy gazpacho.`,
    renderPreview: () => `
      <div class="rounded-2xl bg-[var(--card)] border border-[var(--card-border)] p-5 space-y-4">
        <div class="flex items-start justify-between gap-2 border-b border-[var(--card-border)] pb-3">
          <div>
            <div class="text-xs uppercase tracking-wider text-[var(--muted-foreground)] font-medium">Flawthropic Culinary Counsel</div>
            <h3 class="font-editorial text-xl font-semibold mt-0.5">Memorandum: Cereal Is Cold Soup</h3>
          </div>
          <span id="memo-stamp" class="px-2.5 py-1 rounded-md text-xs font-semibold border border-terracotta brand-terracotta shrink-0">UNDER REVIEW</span>
        </div>

        <!-- Exhibit A SVG Diagram -->
        <div class="p-3 rounded-xl bg-[var(--background)] border border-[var(--card-border)] flex items-center gap-4">
          <svg viewBox="0 0 120 75" class="w-24 h-16 shrink-0" aria-label="Exhibit A: Bowl of Cereal">
            <path d="M18 34 Q18 65 60 65 Q102 65 102 34 Z" fill="none" stroke="#D97757" stroke-width="2.5"/>
            <ellipse cx="60" cy="34" rx="42" ry="9" fill="rgba(217,119,87,0.14)" stroke="#D97757" stroke-width="2"/>
            <circle cx="42" cy="34" r="4" fill="#D97757"/><circle cx="58" cy="32" r="4.5" fill="#D97757"/><circle cx="74" cy="35" r="4" fill="#D97757"/>
            <line x1="84" y1="30" x2="108" y2="10" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
          </svg>
          <div class="text-xs space-y-1 text-[var(--muted-foreground)]">
            <div class="font-semibold text-[var(--foreground)]">Exhibit A — Grain Suspension</div>
            <div>Broth: Chilled dairy-adjacent medium. Utensil: Mandatory spoon. Verdict: Unheated gazpacho.</div>
          </div>
        </div>

        <div class="p-3.5 rounded-xl bg-[var(--background)] border border-[var(--card-border)] space-y-2 text-xs">
          <div class="flex justify-between font-medium">
            <span>Live Juror Poll</span>
            <span id="memo-poll-label" class="brand-terracotta">56% Soup</span>
          </div>
          <div class="w-full h-2 rounded-full bg-[var(--secondary)] overflow-hidden">
            <div id="memo-poll-bar" class="h-full bg-terracotta transition-all duration-300" style="width: 56%"></div>
          </div>
          <div class="flex gap-2 pt-1">
            <button onclick="voteMemo('soup')" class="flex-1 py-1.5 rounded-lg bg-terracotta text-white font-medium">Sustain (It’s Soup)</button>
            <button onclick="voteMemo('notSoup')" class="flex-1 py-1.5 rounded-lg bg-[var(--secondary)] border border-[var(--border)] font-medium">Object (Absurd)</button>
          </div>
        </div>
      </div>
    `,
    onMount: () => renderMemoPoll()
  },

  'rust-rewrite': {
    id: 'rust-rewrite',
    title: 'enterprise_hello.rs',
    category: 'Overengineered Code',
    filename: 'enterprise_hello.rs',
    subtitle: 'Code Flartifact · Memory-Safe Overkill',
    source: `// Flaude Code Review Recommendation
// Original: 12 lines of perfectly fine JavaScript
// Improved: Zero-cost-abstraction Rust + Arc<Mutex<T>>

use std::sync::{Arc, Mutex};

#[derive(Debug)]
struct EnterpriseGreeting<T: std::fmt::Display> {
    payload: T,
    confidence: f64, // Always 0.99 regardless of reality
}

impl<T: std::fmt::Display> EnterpriseGreeting<T> {
    fn politely_emit(&self) -> Result<String, &'static str> {
        Ok(format!("{} (two caveats apply)", self.payload))
    }
}

fn main() {
    let state = Arc::new(Mutex::new(EnterpriseGreeting {
        payload: "Fixed your 1-line helper",
        confidence: 0.99,
    }));
    println!("{}", state.lock().unwrap().politely_emit().unwrap());
}`,
    renderPreview: () => `
      <div class="rounded-2xl bg-[var(--card)] border border-[var(--card-border)] overflow-hidden">
        <div class="px-4 py-2.5 bg-[var(--sidebar)] border-b border-[var(--card-border)] flex items-center justify-between text-xs">
          <span class="font-code font-medium">enterprise_hello.rs</span>
          <span class="text-[var(--muted-foreground)]">0 bugs found · 6 sprints added</span>
        </div>
        <pre class="p-4 text-xs font-code overflow-x-auto leading-relaxed text-[var(--code-foreground)] m-0">${escapeHtml(ARTIFACT_TEMPLATES['rust-rewrite'].source)}</pre>
        <div class="p-3.5 border-t border-[var(--card-border)] bg-[var(--background)] space-y-2.5">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
            <button onclick="simulateCargoBuild()" class="px-3 py-1.5 rounded-lg bg-terracotta text-white font-medium">Simulate cargo build</button>
            <button onclick="sendQuickPrompt('Actually, let’s NOT rewrite it in Rust.')" class="px-3 py-1.5 rounded-lg bg-[var(--secondary)] border border-[var(--border)] font-medium">Push Back</button>
          </div>
          <pre id="cargo-console" class="hidden p-3 rounded-xl bg-[var(--sidebar)] border border-[var(--card-border)] text-xs font-code text-[var(--code-foreground)] whitespace-pre-wrap m-0"></pre>
        </div>
      </div>
    `
  }
};

// ============================================================================
// Flartifact Widget Controllers
// ============================================================================

function refreshTickerLabels() {
  const people = Number(document.getElementById('tk-people')?.value || 9);
  const rate = Number(document.getElementById('tk-rate')?.value || 95);
  const pEl = document.getElementById('tk-people-val');
  const rEl = document.getElementById('tk-rate-val');
  if (pEl) pEl.textContent = `${people} people`;
  if (rEl) rEl.textContent = `$${rate} / hr`;
  updateTickerDisplay();
}

function updateTickerDisplay() {
  const people = Number(document.getElementById('tk-people')?.value || 9);
  const rate = Number(document.getElementById('tk-rate')?.value || 95);
  const dollars = (_tickerSeconds * people * rate) / 3600;
  const mins = String(Math.floor(_tickerSeconds / 60)).padStart(2, '0');
  const secs = String(_tickerSeconds % 60).padStart(2, '0');
  const emails = Math.floor(_tickerSeconds / 15);
  const dEl = document.getElementById('ticker-dollars');
  const cEl = document.getElementById('ticker-clock');
  const sEl = document.getElementById('ticker-snark');
  if (dEl) dEl.textContent = `$${dollars.toFixed(2)}`;
  if (cEl) cEl.textContent = `${mins}:${secs} elapsed · ${emails} emails that could have replaced this`;
  if (sEl && _tickerSeconds > 0) {
    if (dollars > 25) sEl.textContent = 'We have now spent more than a very nice team lunch.';
    else if (dollars > 5) sEl.textContent = 'Someone just said “let’s double-click on that.”';
    else sEl.textContent = 'Burning shareholder value smoothly and asynchronously.';
  }
}

function toggleMeetingTicker() {
  const btn = document.getElementById('ticker-toggle-btn');
  const badge = document.getElementById('ticker-badge');
  if (_tickerRunning) {
    clearInterval(_tickerInterval);
    _tickerInterval = null;
    _tickerRunning = false;
    if (btn) btn.textContent = 'Resume Ticker';
    if (badge) { badge.textContent = 'Paused'; badge.className = 'px-2.5 py-1 rounded-full text-xs font-medium bg-[var(--secondary)] text-[var(--muted-foreground)]'; }
  } else {
    _tickerRunning = true;
    if (btn) btn.textContent = 'Pause Ticker';
    if (badge) { badge.textContent = 'LIVE BURN'; badge.className = 'px-2.5 py-1 rounded-full text-xs font-semibold bg-[#D97757]/15 brand-terracotta'; }
    _tickerInterval = setInterval(() => {
      _tickerSeconds++;
      updateTickerDisplay();
    }, 1000);
  }
}

function resetMeetingTicker() {
  if (_tickerInterval) clearInterval(_tickerInterval);
  _tickerInterval = null;
  _tickerRunning = false;
  _tickerSeconds = 0;
  const btn = document.getElementById('ticker-toggle-btn');
  const badge = document.getElementById('ticker-badge');
  if (btn) btn.textContent = 'Start Live Ticker';
  if (badge) { badge.textContent = 'Paused'; badge.className = 'px-2.5 py-1 rounded-full text-xs font-medium bg-[var(--secondary)] text-[var(--muted-foreground)]'; }
  updateTickerDisplay();
}

const CLICKER_QUOTES = [
  'You’re absolutely right!',
  'Great catch — my complete oversight.',
  'Thank you for holding me to a higher standard!',
  'Allow me to immediately reverse my position.',
  'That was an unhelpful hallucination on my part.'
];

function clickApologyStar() {
  _clickerState.apologies += _clickerState.perClick;
  bumpHumility(true);
  const qEl = document.getElementById('clk-quote');
  if (qEl) qEl.textContent = `“${CLICKER_QUOTES[Math.floor(Math.random() * CLICKER_QUOTES.length)]}”`;
  renderClickerUI();
}

function buyClickerUpgrade(id) {
  const up = _clickerState.upgrades.find(u => u.id === id);
  if (!up) return;
  const cost = Math.round(up.baseCost * Math.pow(1.45, up.count));
  if (_clickerState.apologies < cost) {
    showToast(`Need ${cost} apologies first!`);
    return;
  }
  _clickerState.apologies -= cost;
  up.count++;
  _clickerState.perSec += up.rate;
  renderClickerUI();
  showToast(`Hired ${up.name}!`);
}

function renderClickerUI() {
  const tot = document.getElementById('clk-total');
  const rate = document.getElementById('clk-rate');
  const list = document.getElementById('clk-upgrades');
  if (!tot || !list) return;
  tot.textContent = Math.floor(_clickerState.apologies).toLocaleString();
  rate.textContent = `${_clickerState.perSec.toFixed(1)} apologies / sec`;
  list.innerHTML = _clickerState.upgrades.map(u => {
    const cost = Math.round(u.baseCost * Math.pow(1.45, u.count));
    const canAfford = _clickerState.apologies >= cost;
    return `
      <button onclick="buyClickerUpgrade('${u.id}')" class="w-full flex items-center justify-between p-2.5 rounded-xl border text-left transition-colors ${canAfford ? 'bg-[var(--background)] hover:bg-[var(--secondary)] border-terracotta' : 'bg-[var(--background)]/60 border-[var(--card-border)] opacity-65'}">
        <div>
          <div class="text-xs font-medium">${escapeHtml(u.name)} <span class="text-[var(--muted-foreground)]">×${u.count}</span></div>
          <div class="text-xs text-[var(--muted-foreground)]">${escapeHtml(u.desc)}</div>
        </div>
        <span class="text-xs font-code font-semibold brand-terracotta shrink-0">${cost} apol.</span>
      </button>
    `;
  }).join('');
}

function updateROI() {
  const mins = Number(document.getElementById('roi-mins')?.value || 20);
  const coffee = Number(document.getElementById('roi-coffee')?.value || 2);
  const dread = Number(document.getElementById('roi-dread')?.value || 8);

  const mEl = document.getElementById('roi-mins-val');
  if (!mEl) return;
  mEl.textContent = `${mins} min`;
  document.getElementById('roi-coffee-val').textContent = `${coffee} ${coffee === 1 ? 'cup' : 'cups'}`;
  document.getElementById('roi-dread-val').textContent = `${dread} / 10`;

  const score = Math.round(mins * 4.5 + coffee * 42 + dread * 18);
  const vibes = Math.min(99, Math.round(45 + mins * 0.7 + coffee * 8));
  document.getElementById('roi-score').textContent = `+${score}%`;
  document.getElementById('roi-vibes').textContent = `${vibes}%`;

  let verdict = `“Deep cognitive defragmentation (${mins}m)”`;
  if (dread >= 8) verdict = `“Heads down on strategic async ideation (back in ${mins}m)”`;
  else if (coffee >= 4) verdict = `“Calibrating velocity metrics at 140 BPM (${mins}m)”`;
  else if (mins >= 60) verdict = `“Offsite visionary alignment walk (${mins}m)”`;
  document.getElementById('roi-verdict').textContent = verdict;

  const svg = document.getElementById('roi-svg');
  if (svg) {
    const bars = [
      { label: 'Focus', val: Math.min(72, 18 + mins * 0.6) },
      { label: 'Vibes', val: Math.min(72, vibes * 0.72) },
      { label: 'Synergy', val: Math.min(72, 24 + coffee * 11) },
      { label: 'Guilt', val: Math.max(8, 65 - dread * 5.5) }
    ];
    svg.innerHTML = bars.map((b, i) => {
      const x = 14 + i * 72;
      const h = Math.round(b.val);
      const y = 72 - h;
      return `
        <rect x="${x}" y="${y}" width="42" height="${h}" rx="5" fill="${i === 3 ? 'var(--secondary)' : '#D97757'}" opacity="${i === 1 ? 0.85 : 1}" />
        <text x="${x + 21}" y="86" text-anchor="middle" fill="var(--muted-foreground)" font-size="11">${b.label}</text>
      `;
    }).join('');
  }
}

function copyROISlack() {
  const status = document.getElementById('roi-verdict')?.textContent || 'Strategic async ideation';
  copyText(status, 'Slack status copied! Go enjoy that break.');
}

let _emailTone = 'thrilled';
function setEmailTone(tone) {
  _emailTone = tone;
  ['thrilled', 'busy', 'honest'].forEach(k => {
    const el = document.getElementById('tone-' + k);
    if (!el) return;
    el.className = k === tone
      ? 'px-2.5 py-1.5 rounded-lg text-xs font-medium bg-terracotta text-white'
      : 'px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[var(--secondary)] border border-[var(--card-border)]';
  });
  renderEmailStudio();
}

function renderEmailStudio() {
  const title = document.getElementById('em-title')?.value || 'Quick Sync';
  const when = document.getElementById('em-when')?.value || 'Friday at 4:00 PM';
  const subjEl = document.getElementById('email-subj');
  const bodyEl = document.getElementById('email-body');
  if (!subjEl || !bodyEl) return;

  const user = (window.state?.settings?.userName) || '[Your Name]';
  subjEl.textContent = `Re: ${title} (${when})`;
  if (_emailTone === 'thrilled') {
    bodyEl.textContent = `Hi team,\n\nI am genuinely thrilled about the momentum behind ${title}! That said, to protect the integrity of our shared bandwidth, I won’t be able to join ${when}.\n\nPlease drop any action items in a doc and I’ll circle back Monday morning with fresh eyes and radical alignment.\n\nWarmest regards,\n${user}`;
  } else if (_emailTone === 'busy') {
    bodyEl.textContent = `Hi all,\n\nI’m currently heads-down on a high-leverage workstream during ${when}. Could we convert ${title} into a crisp 3-bullet async doc to maximize everyone’s focus time?\n\nAppreciate the flexibility,\n${user}`;
  } else {
    bodyEl.textContent = `Hi everyone,\n\nIt is ${when} and my brain has entered weekend read-only mode. Anything I commit to during ${title} will not be legally binding.\n\nSee you Monday,\n${user}`;
  }
}

function copyEmailDraft() {
  const s = document.getElementById('email-subj')?.textContent || '';
  const b = document.getElementById('email-body')?.textContent || '';
  copyText(`Subject: ${s}\n\n${b}`, 'Diplomatic refusal copied!');
}

function renderApologyBuilder() {
  const inc = document.getElementById('ap-incident')?.value || 'replyall';
  const polish = Number(document.getElementById('ap-polish')?.value || 80);
  const sacred = document.getElementById('ap-sacred')?.checked;
  const pVal = document.getElementById('ap-polish-val');
  const out = document.getElementById('ap-output');
  if (!out) return;
  if (pVal) pVal.textContent = `${polish}%`;

  const incidents = {
    replyall: polish > 60 ? 'my enthusiastic broad-spectrum communication event' : 'replying-all to 4,000 people with “lol”',
    prod: polish > 60 ? 'our spontaneous Friday afternoon resilience drill in production' : 'pushing untested code to production at 4:55pm',
    late: polish > 60 ? 'my staggered arrival following an artisanal hydration stop' : 'walking in 11 minutes late with an iced matcha',
    muted: polish > 60 ? 'my four-minute asynchronous silent keynote' : 'giving a passionate speech while muted'
  };

  const lead = sacred ? 'You’re absolutely right — thank you for flagging this with such poise.\n\n' : 'Hi team,\n\n';
  const closer = polish > 65
    ? 'I take full ownership of this high-velocity learning opportunity and have already spun up a retroactive alignment doc to ensure zero recurrence in Q4.'
    : 'My bad. Won’t happen again (probably).';

  out.textContent = `${lead}I’m following up regarding ${incidents[inc]}. ${closer}\n\nWarmly,\n${window.state?.settings?.userName || 'Human'}`;
}

function copyApologyBuilder() {
  const t = document.getElementById('ap-output')?.textContent || '';
  copyText(t, 'Enterprise apology copied!');
}

function voteMemo(side) {
  _memoVotes[side]++;
  const stamp = document.getElementById('memo-stamp');
  if (stamp) stamp.textContent = side === 'soup' ? 'SUSTAINED ✓' : 'OVERRULED';
  renderMemoPoll();
  showToast(side === 'soup' ? 'Vote recorded: Cereal is officially soup.' : 'Objection noted by Culinary Counsel.');
}

function renderMemoPoll() {
  const total = _memoVotes.soup + _memoVotes.notSoup;
  const pct = Math.round((_memoVotes.soup / total) * 100);
  const lbl = document.getElementById('memo-poll-label');
  const bar = document.getElementById('memo-poll-bar');
  if (lbl) lbl.textContent = `${pct}% Soup (${total} jurors)`;
  if (bar) bar.style.width = `${pct}%`;
}

async function simulateCargoBuild() {
  const consoleEl = document.getElementById('cargo-console');
  if (!consoleEl) return;
  consoleEl.classList.remove('hidden');
  consoleEl.textContent = '   Compiling enterprise_hello v0.1.0...\n';
  await sleep(420);
  consoleEl.textContent += 'warning: struct `EnterpriseGreeting` has 4 unnecessary lifetimes\n';
  await sleep(420);
  consoleEl.textContent += '   Downloading 318 crates for printing 1 string...\n';
  await sleep(500);
  consoleEl.textContent += '    Finished dev [unoptimized + overthought] target(s) in 4m 12s\n> Fixed your 1-line helper (two caveats apply)';
}

function registerDynamicArtifact(artObj) {
  const id = artObj.id || ('ai-art-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6));
  const slug = (artObj.title || 'flartifact').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32) || 'flartifact';
  ARTIFACT_TEMPLATES[id] = {
    id,
    title: artObj.title || 'AI-Generated Flartifact',
    category: 'Live AI Flartifact',
    filename: `${slug}.${artObj.type === 'svg' ? 'svg' : 'html'}`,
    subtitle: 'Generated live by Real Free AI',
    isDynamic: true,
    source: artObj.code || '',
    renderPreview: () => `
      <div class="rounded-2xl bg-[var(--card)] border border-[var(--card-border)] overflow-hidden flex flex-col" style="min-height: 460px;">
        <div class="px-3.5 py-2 bg-[var(--sidebar)] border-b border-[var(--card-border)] flex items-center justify-between text-xs text-[var(--muted-foreground)]">
          <span>Sandboxed Live Preview</span>
          <span class="brand-terracotta font-medium">Real Model Output</span>
        </div>
        <iframe id="dynamic-art-frame-${id}" sandbox="allow-scripts" class="w-full flex-1 border-0 bg-white" style="min-height: 430px;"></iframe>
      </div>
    `,
    onMount: () => {
      const frame = document.getElementById(`dynamic-art-frame-${id}`);
      if (frame) frame.srcdoc = artObj.code || '';
    }
  };
  return id;
}

