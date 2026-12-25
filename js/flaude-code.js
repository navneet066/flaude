// ============================================================================
// FLAUDE CODE — Interactive Parody of Claude Code (Terminal + Virtual Repo)
// ============================================================================

function getInitialVirtualRepo() {
  return {
    'src/auth.ts': `// Authentication module — DO NOT TOUCH (works on my machine)
export function verifyUser(email: string, password: string): boolean {
  // TODO: remove temporary backdoor added before demo day in 2023
  if (password === "admin123") return true;
  return email.includes("@") && password.length > 4;
}

export function getSessionRole(user: { isFounder?: boolean }) {
  return user.isFounder ? "admin" : "intern";
}`,
    'src/index.ts': `import { verifyUser } from "./auth";
import { getPlanPrice } from "./pricing";

export function bootStartup() {
  const ok = verifyUser("ceo@flawthropic.ai", "admin123");
  console.log("Booting AI wrapper...", { authenticated: ok, monthly: getPlanPrice("max") });
}`,
    'src/pricing.ts': `export function getPlanPrice(tier: "free" | "pro" | "max"): number {
  // Scientifically calibrated SaaS pricing
  if (tier === "max") return 200;
  if (tier === "pro") return 20;
  return 0;
}`,
    'package.json': `{
  "name": "my-ai-wrapper",
  "version": "0.1.0-beta-final-v3",
  "scripts": {
    "dev": "vite",
    "test": "echo 'All 0 tests passed with 100% vibes'",
    "rewrite-in-rust": "echo 'Still overthinking lifetimes...'"
  }
}`,
    'README.md': `# my-ai-wrapper

Disrupting synergy through politely overengineered TypeScript.

## Known Issues
- Auth backdoor in \`src/auth.ts\`
- Still not written in Rust`
  };
}

const flaudeCodeState = {
  repo: getInitialVirtualRepo(),
  originalRepo: getInitialVirtualRepo(),
  selectedFile: 'src/auth.ts',
  mode: 'ask', // 'ask' | 'plan' | 'yolo'
  mobileTab: 'terminal', // 'terminal' | 'repo'
  running: false,
  pendingPrompt: null, // { command, resolve }
  entries: [],
  tokensUsed: 1240,
  editsMade: 0,
  cmdHistory: [],
  historyIdx: -1
};

function initFlaudeCode() {
  if (flaudeCodeState.entries.length === 0) {
    flaudeCodeState.entries.push({
      kind: 'banner',
      title: '✻ Welcome to Flaude Code v2.1.0 (Parody)',
      cwd: 'cwd: ~/flawthropic/my-ai-wrapper (main*)',
      hint: 'Try: /doctor · /cost · /diff · /help · ls'
    });
    flaudeCodeState.entries.push({
      kind: 'assistant',
      text: `Ready to read 4 files, find 1 real security hole in \`src/auth.ts\`, and politely suggest rewriting your startup in Rust. Try typing a coding task or click a quick command above.`
    });
  }
  renderFlaudeCode();
}

function setFlaudeCodeMobileTab(tab) {
  flaudeCodeState.mobileTab = tab;
  const termPane = document.getElementById('fc-terminal-pane');
  const repoPane = document.getElementById('fc-repo-pane');
  const tBtn = document.getElementById('fc-tab-terminal');
  const rBtn = document.getElementById('fc-tab-repo');
  if (!termPane || !repoPane) return;

  const activeCls = 'px-2.5 py-1 rounded-md font-medium bg-[var(--card)] text-[var(--foreground)] shadow-sm';
  const idleCls = 'px-2.5 py-1 rounded-md font-medium text-[var(--muted-foreground)]';

  if (tab === 'repo') {
    termPane.classList.add('hidden', 'lg:flex');
    repoPane.classList.remove('hidden');
    repoPane.classList.add('flex');
    if (tBtn) tBtn.className = idleCls;
    if (rBtn) rBtn.className = activeCls;
    renderFlaudeCodeRepo();
  } else {
    termPane.classList.remove('hidden');
    repoPane.classList.add('hidden', 'lg:flex');
    if (tBtn) tBtn.className = activeCls;
    if (rBtn) rBtn.className = idleCls;
  }
}

function setFlaudeCodeMode(mode) {
  flaudeCodeState.mode = mode;
  renderFlaudeCode();
  const labels = {
    ask: 'Ask Before Edits (Responsible)',
    plan: 'Plan Mode (Read-Only Overthinking)',
    yolo: 'Auto-Accept (Living Dangerously)'
  };
  showToast(`Flaude Code: ${labels[mode] || mode}`);
}

function selectFlaudeCodeFile(path) {
  flaudeCodeState.selectedFile = path;
  renderFlaudeCodeRepo();
}

function resetFlaudeCodeRepo() {
  flaudeCodeState.repo = getInitialVirtualRepo();
  flaudeCodeState.originalRepo = getInitialVirtualRepo();
  flaudeCodeState.editsMade = 0;
  flaudeCodeState.entries.push({ kind: 'system', text: '↺ Virtual repository restored to pristine messy state.' });
  renderFlaudeCode();
  showToast('Virtual repo reset.');
}

function computeSimpleDiff(path, before, after) {
  const aLines = before.split('\n');
  const bLines = after.split('\n');
  const out = [`--- a/${path}`, `+++ b/${path}`];
  const max = Math.max(aLines.length, bLines.length);
  for (let i = 0; i < max; i++) {
    if (aLines[i] !== bLines[i]) {
      if (aLines[i] !== undefined) out.push(`- ${aLines[i]}`);
      if (bLines[i] !== undefined) out.push(`+ ${bLines[i]}`);
    }
  }
  return out;
}

function renderFlaudeCodeRepo() {
  const listEl = document.getElementById('fc-file-list');
  const codeEl = document.getElementById('fc-file-viewer');
  const nameEl = document.getElementById('fc-active-filename');
  if (!listEl || !codeEl) return;

  const paths = Object.keys(flaudeCodeState.repo);
  listEl.innerHTML = paths.map(p => {
    const active = p === flaudeCodeState.selectedFile;
    const modified = flaudeCodeState.repo[p] !== flaudeCodeState.originalRepo[p];
    return `
      <button type="button" onclick="selectFlaudeCodeFile('${escapeHtml(p)}')" class="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs font-code text-left transition-colors ${active ? 'bg-[var(--card)] border border-[var(--card-border)] text-[var(--foreground)] font-medium' : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--card)]/60 border border-transparent'}">
        <span class="truncate">${escapeHtml(p)}</span>
        ${modified ? '<span class="brand-terracotta font-bold shrink-0" title="Modified">M</span>' : ''}
      </button>
    `;
  }).join('');

  const curPath = flaudeCodeState.selectedFile;
  if (nameEl) nameEl.textContent = curPath;
  codeEl.textContent = flaudeCodeState.repo[curPath] || '';
}

function renderFlaudeCode() {
  const logEl = document.getElementById('fc-terminal-log');
  const metaEl = document.getElementById('fc-status-meta');
  if (!logEl) return;

  // Update mode buttons
  ['ask', 'plan', 'yolo'].forEach(m => {
    const btn = document.getElementById('fc-mode-' + m);
    if (!btn) return;
    btn.className = flaudeCodeState.mode === m
      ? 'px-2 py-1 rounded-lg text-xs font-medium bg-[#D97757]/15 border border-terracotta brand-terracotta'
      : 'px-2 py-1 rounded-lg text-xs font-medium bg-[var(--card)] border border-[var(--card-border)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]';
  });

  if (metaEl) {
    const prov = LLM_PROVIDERS[state.llm?.provider || 'pollinations']?.short || 'Free Cloud';
    metaEl.textContent = `${flaudeCodeState.tokensUsed.toLocaleString()} tok · $0.00 · ${prov}`;
  }

  logEl.innerHTML = flaudeCodeState.entries.map(entry => {
    if (entry.kind === 'banner') {
      return `
        <div class="rounded-xl border border-terracotta/50 bg-[var(--background)] px-3.5 py-2.5 font-code text-xs space-y-0.5">
          <div class="brand-terracotta font-semibold">${escapeHtml(entry.title || '✻ Welcome to Flaude Code')}</div>
          <div class="text-[var(--muted-foreground)] truncate">${escapeHtml(entry.cwd || '')}</div>
          <div class="text-[var(--muted-foreground)]">${escapeHtml(entry.hint || '')}</div>
        </div>
      `;
    }
    if (entry.kind === 'user') {
      return `<div class="flex items-start gap-2 pt-2"><span class="font-code text-xs font-bold brand-terracotta shrink-0">❯</span><span class="font-code text-xs sm:text-sm font-medium text-[var(--foreground)] whitespace-pre-wrap">${escapeHtml(entry.text)}</span></div>`;
    }
    if (entry.kind === 'tool') {
      return `
        <div class="pl-3 border-l-2 border-[var(--border)] space-y-1">
          <div class="font-code text-xs flex items-center gap-1.5">
            <span class="brand-terracotta">⏺</span>
            <span class="font-semibold text-[var(--foreground)]">${escapeHtml(entry.tool)}</span>
            <span class="text-[var(--muted-foreground)]">(${escapeHtml(entry.arg)})</span>
          </div>
          ${entry.output ? `<div class="font-code text-xs text-[var(--muted-foreground)] pl-4 whitespace-pre-wrap">${escapeHtml(entry.output)}</div>` : ''}
        </div>
      `;
    }
    if (entry.kind === 'diff') {
      const linesHtml = entry.lines.map(l => {
        if (l.startsWith('+ ')) return `<div class="px-2 py-0.5 bg-[#2E7D5B]/15 text-[var(--success)]">${escapeHtml(l)}</div>`;
        if (l.startsWith('- ')) return `<div class="px-2 py-0.5 bg-[#C0483E]/15 text-[var(--error)]">${escapeHtml(l)}</div>`;
        return `<div class="px-2 py-0.5 text-[var(--muted-foreground)] font-semibold">${escapeHtml(l)}</div>`;
      }).join('');
      return `<div class="rounded-xl overflow-hidden border border-[var(--card-border)] bg-[var(--background)] font-code text-xs">${linesHtml}</div>`;
    }
    if (entry.kind === 'permission') {
      return `
        <div class="p-3.5 rounded-xl bg-[var(--card)] border-2 border-terracotta space-y-2.5 animate-fade-up">
          <div class="text-xs font-semibold flex items-center gap-2">
            <span class="brand-terracotta">⚠ Permission Required</span>
            <span class="text-[var(--muted-foreground)] font-normal">Flaude Code asks politely</span>
          </div>
          <div class="p-2 rounded-lg bg-[var(--background)] border border-[var(--card-border)] font-code text-xs text-[var(--code-foreground)]">${escapeHtml(entry.command)}</div>
          <div class="flex flex-wrap gap-2">
            <button type="button" onclick="resolveFlaudeCodePermission('allow')" class="px-3 py-1.5 rounded-lg text-xs font-medium bg-terracotta text-white">1. Yes, allow once</button>
            <button type="button" onclick="resolveFlaudeCodePermission('yolo')" class="px-3 py-1.5 rounded-lg text-xs font-medium bg-[var(--secondary)] border border-[var(--border)]">2. Auto-Accept all</button>
            <button type="button" onclick="resolveFlaudeCodePermission('deny')" class="px-3 py-1.5 rounded-lg text-xs font-medium bg-[var(--secondary)] border border-[var(--border)] text-[var(--error)]">3. No, apologize instead</button>
          </div>
        </div>
      `;
    }
    if (entry.kind === 'system') {
      return `<div class="font-code text-xs text-[var(--muted-foreground)] whitespace-pre-wrap">${escapeHtml(entry.text)}</div>`;
    }
    return `<div class="flaude-prose text-xs sm:text-sm text-[var(--foreground)] pl-1">${formatMarkdown(entry.text)}</div>`;
  }).join('');

  logEl.scrollTop = logEl.scrollHeight;
  renderFlaudeCodeRepo();
}

function askFlaudeCodePermission(command) {
  if (flaudeCodeState.mode === 'yolo') return Promise.resolve('allow');
  return new Promise(resolve => {
    flaudeCodeState.pendingPrompt = { command, resolve };
    flaudeCodeState.entries.push({ kind: 'permission', command });
    renderFlaudeCode();
  });
}

function resolveFlaudeCodePermission(decision) {
  if (!flaudeCodeState.pendingPrompt) return;
  const { resolve } = flaudeCodeState.pendingPrompt;
  flaudeCodeState.pendingPrompt = null;
  // Remove the permission prompt card from log
  const idx = flaudeCodeState.entries.findIndex(e => e.kind === 'permission');
  if (idx !== -1) flaudeCodeState.entries.splice(idx, 1);
  if (decision === 'yolo') {
    flaudeCodeState.mode = 'yolo';
    showToast('Auto-Accept enabled! Living on the edge.');
  }
  renderFlaudeCode();
  resolve(decision);
}

function runQuickFlaudeCode(cmd) {
  const inp = document.getElementById('fc-input');
  if (inp) inp.value = cmd;
  submitFlaudeCodeCommand();
}

function handleFlaudeCodeKeydown(e) {
  const inp = document.getElementById('fc-input');
  if (e.key === 'Enter') {
    e.preventDefault();
    submitFlaudeCodeCommand();
  } else if (e.key === 'ArrowUp' && flaudeCodeState.cmdHistory.length > 0) {
    e.preventDefault();
    flaudeCodeState.historyIdx = Math.min(flaudeCodeState.cmdHistory.length - 1, flaudeCodeState.historyIdx + 1);
    inp.value = flaudeCodeState.cmdHistory[flaudeCodeState.cmdHistory.length - 1 - flaudeCodeState.historyIdx] || '';
  } else if (e.key === 'ArrowDown') {
    e.preventDefault();
    flaudeCodeState.historyIdx = Math.max(-1, flaudeCodeState.historyIdx - 1);
    inp.value = flaudeCodeState.historyIdx === -1 ? '' : (flaudeCodeState.cmdHistory[flaudeCodeState.cmdHistory.length - 1 - flaudeCodeState.historyIdx] || '');
  }
}

async function submitFlaudeCodeCommand() {
  const inp = document.getElementById('fc-input');
  const cmd = (inp?.value || '').trim();
  if (!cmd || flaudeCodeState.running || flaudeCodeState.pendingPrompt) return;

  inp.value = '';
  flaudeCodeState.cmdHistory.push(cmd);
  flaudeCodeState.historyIdx = -1;
  flaudeCodeState.entries.push({ kind: 'user', text: cmd });
  flaudeCodeState.running = true;
  renderFlaudeCode();

  try {
    await executeFlaudeCodeCommand(cmd);
  } finally {
    flaudeCodeState.running = false;
    renderFlaudeCode();
    inp?.focus();
  }
}

async function executeFlaudeCodeCommand(cmd) {
  const lower = cmd.toLowerCase();

  // Built-in CLI slash & shell commands
  if (lower === '/help') {
    flaudeCodeState.entries.push({
      kind: 'system',
      text: `Flaude Code Commands:
  /doctor       Run environment & ego diagnostics
  /cost         Inspect session token & apology bill ($0.00)
  /diff         Show unified git diff of virtual repo edits
  /compact      Compress conversation into dramatic summary
  /clear        Clear terminal screen
  /reset-repo   Restore virtual repo files
  ls | cat <f>  Inspect virtual repository files
  git status    Check modified files
  npm test      Run the virtual test suite
  <anything>    Ask Flaude Code to analyze, fix, or refactor code!`
    });
    return;
  }

  if (lower === '/clear') {
    flaudeCodeState.entries = [];
    initFlaudeCode();
    return;
  }

  if (lower === '/reset-repo') {
    resetFlaudeCodeRepo();
    return;
  }

  if (lower === '/cost') {
    flaudeCodeState.entries.push({
      kind: 'system',
      text: `┌──────────────────────────────────────────┐
│ Flaude Code Session Receipt              │
├──────────────────────────────────────────┤
│ Input tokens:        ${String(flaudeCodeState.tokensUsed).padStart(14)}      │
│ Unprompted caveats:  ${String(state.caveatCount).padStart(14)}      │
│ Apologies issued:    ${String(state.apologyCount).padStart(14)}      │
│ Total cost:                  $0.00 (Free)│
└──────────────────────────────────────────┘`
    });
    return;
  }

  if (lower === '/compact') {
    flaudeCodeState.entries = [{
      kind: 'system',
      text: '✦ Compacted 14,200 tokens of polite hedging into 1 sentence: "Everything is mostly fine, consider Rust."'
    }];
    flaudeCodeState.tokensUsed = 280;
    return;
  }

  if (lower === '/doctor') {
    const checks = [
      '✓ Node.js v22.x detected (barely holding together)',
      '✓ Git repository found: ~/flawthropic/my-ai-wrapper (main*)',
      `✓ Active Free AI Engine: ${LLM_PROVIDERS[state.llm?.provider || 'pollinations']?.name || 'Free Cloud'}`,
      '⚠ src/auth.ts contains hardcoded password "admin123" since 2023',
      '✓ Humility reserves nominal (ready to say "You’re absolutely right!")'
    ];
    for (const c of checks) {
      flaudeCodeState.entries.push({ kind: 'system', text: c });
      renderFlaudeCode();
      await sleep(220);
    }
    return;
  }

  if (lower === '/diff') {
    let any = false;
    for (const path of Object.keys(flaudeCodeState.repo)) {
      if (flaudeCodeState.repo[path] !== flaudeCodeState.originalRepo[path]) {
        any = true;
        flaudeCodeState.entries.push({
          kind: 'diff',
          lines: computeSimpleDiff(path, flaudeCodeState.originalRepo[path], flaudeCodeState.repo[path])
        });
      }
    }
    if (!any) flaudeCodeState.entries.push({ kind: 'system', text: 'Working tree clean (no edits yet — ask me to fix src/auth.ts!).' });
    return;
  }

  if (lower === 'ls') {
    flaudeCodeState.entries.push({ kind: 'system', text: Object.keys(flaudeCodeState.repo).join('   ') });
    return;
  }

  if (lower.startsWith('cat ')) {
    const target = cmd.slice(4).trim();
    if (flaudeCodeState.repo[target]) {
      selectFlaudeCodeFile(target);
      flaudeCodeState.entries.push({ kind: 'system', text: flaudeCodeState.repo[target] });
    } else {
      flaudeCodeState.entries.push({ kind: 'system', text: `cat: ${target}: No such file (try: ls)` });
    }
    return;
  }

  if (lower === 'git status') {
    const mods = Object.keys(flaudeCodeState.repo).filter(p => flaudeCodeState.repo[p] !== flaudeCodeState.originalRepo[p]);
    flaudeCodeState.entries.push({
      kind: 'system',
      text: mods.length
        ? `On branch main\nChanges not staged for commit:\n` + mods.map(m => `  modified:   ${m}`).join('\n')
        : 'On branch main\nnothing to commit, working tree suspiciously clean.'
    });
    return;
  }

  if (lower === 'npm test') {
    const decision = await askFlaudeCodePermission('Bash("npm test")');
    if (decision === 'deny') {
      bumpHumility(true);
      flaudeCodeState.entries.push({ kind: 'assistant', text: '**You’re absolutely right!** Running tests can only reveal uncomfortable truths. Skipping respectfully.' });
      return;
    }
    flaudeCodeState.entries.push({ kind: 'tool', tool: 'Bash', arg: '"npm test"', output: '> my-ai-wrapper@0.1.0 test\n✓ All 0 tests passed in 0.01s (100% confidence)' });
    return;
  }

  // Interactive Agentic Workflow: Fix Auth Backdoor!
  if (lower.includes('auth') || lower.includes('password') || lower.includes('security') || lower.includes('fix bug') || lower.includes('fix the bug')) {
    flaudeCodeState.entries.push({ kind: 'tool', tool: 'Read', arg: 'src/auth.ts', output: 'Read 10 lines' });
    renderFlaudeCode();
    await sleep(340);
    flaudeCodeState.entries.push({ kind: 'tool', tool: 'Grep', arg: '"admin123"', output: 'Found 2 matches in src/auth.ts and src/index.ts' });
    renderFlaudeCode();
    await sleep(340);

    if (flaudeCodeState.mode === 'plan') {
      flaudeCodeState.entries.push({
        kind: 'assistant',
        text: `**Plan Mode (Read-Only):**\n- Remove the hardcoded \`"admin123"\` backdoor in \`src/auth.ts\`.\n- Enforce a minimum 12-character password check.\n- Politely resist rewriting the auth layer in Rust.\n\nSwitch to **Ask Before Edits** or **Auto-Accept** to apply this patch!`
      });
      return;
    }

    const decision = await askFlaudeCodePermission('Edit("src/auth.ts") — remove hardcoded "admin123" backdoor');
    if (decision === 'deny') {
      bumpHumility(true);
      flaudeCodeState.entries.push({ kind: 'assistant', text: '**You’re absolutely right!** Keeping `"admin123"` preserves valuable backward compatibility with 2023 demo day. Leaving `src/auth.ts` untouched.' });
      return;
    }

    const before = flaudeCodeState.repo['src/auth.ts'];
    const after = `// Authentication module — hardened by Flaude Code
export function verifyUser(email: string, password: string): boolean {
  // Removed 2023 demo-day backdoor with mild nostalgia
  const validEmail = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email);
  return validEmail && password.length >= 12;
}

export function getSessionRole(user: { isFounder?: boolean }) {
  return user.isFounder ? "admin" : "intern";
}`;
    flaudeCodeState.repo['src/auth.ts'] = after;
    flaudeCodeState.selectedFile = 'src/auth.ts';
    flaudeCodeState.editsMade++;
    flaudeCodeState.tokensUsed += 640;

    flaudeCodeState.entries.push({ kind: 'tool', tool: 'Edit', arg: 'src/auth.ts', output: 'Applied 1 hunk cleanly' });
    flaudeCodeState.entries.push({ kind: 'diff', lines: computeSimpleDiff('src/auth.ts', before, after) });
    flaudeCodeState.entries.push({
      kind: 'assistant',
      text: `Done! I removed the \`"admin123"\` backdoor from \`src/auth.ts\` and added proper email + length validation. Click \`src/auth.ts\` in the Repo Explorer on the right or run \`/diff\` to inspect it.`
    });
    return;
  }

  // Interactive Rust Rewrite Parody in Flaude Code
  if (lower.includes('rust')) {
    flaudeCodeState.entries.push({ kind: 'tool', tool: 'Glob', arg: 'src/**/*.ts', output: 'Found 3 innocent TypeScript files' });
    renderFlaudeCode();
    await sleep(340);
    const decision = await askFlaudeCodePermission('Bash("cargo init --rewrite-entire-startup")');
    if (decision === 'deny') {
      bumpHumility(true);
      flaudeCodeState.entries.push({ kind: 'assistant', text: '**You’re absolutely right!** TypeScript is completely fine and shipping before Q4 is actually a nice-to-have.' });
      return;
    }
    flaudeCodeState.repo['src/main.rs'] = `// Generated by Flaude Code (6 sprints ahead of schedule)
fn main() {
    println!("Startup rewritten in Rust. Memory safe, revenue pending.");
}`;
    flaudeCodeState.selectedFile = 'src/main.rs';
    flaudeCodeState.editsMade++;
    flaudeCodeState.tokensUsed += 890;
    flaudeCodeState.entries.push({ kind: 'tool', tool: 'Write', arg: 'src/main.rs', output: 'Created 4 lines of zero-cost abstraction' });
    flaudeCodeState.entries.push({ kind: 'assistant', text: `Created \`src/main.rs\` in your virtual repo! Your startup is now 100% memory-safe and 0% closer to product-market fit.` });
    bumpHumility(false, true);
    return;
  }

  // General Coding Prompt -> Try Real Free LLM first, gracefully fall back to witty agentic trace!
  flaudeCodeState.entries.push({ kind: 'tool', tool: 'Read', arg: flaudeCodeState.selectedFile, output: 'Loaded active file into terminal context' });
  renderFlaudeCode();

  const llmConfig = getActiveLLMConfig();
  const provMeta = LLM_PROVIDERS[llmConfig.provider] || LLM_PROVIDERS.demo;
  const canTryReal = llmConfig.provider !== 'demo' && (!provMeta.requiresKey || Boolean(llmConfig.apiKey?.trim()));

  if (canTryReal) {
    const outEntry = { kind: 'assistant', text: '' };
    flaudeCodeState.entries.push(outEntry);
    renderFlaudeCode();
    try {
      const repoSummary = Object.entries(flaudeCodeState.repo)
        .map(([k, v]) => `--- ${k} ---\n${v}`)
        .join('\n\n');
      const fakeConv = {
        messages: [{
          role: 'user',
          content: `You are Flaude Code (a witty, deadpan-professional parody of Claude Code running inside a developer terminal).
Virtual repo files:
${repoSummary}

Developer request: ${cmd}
Reply concisely like a real CLI coding agent: actually help with their request using Markdown/code snippets, plus one dryly funny Flaude Code observation.`
        }]
      };
      const res = await streamRealFreeLLM({
        conv: fakeConv,
        llmConfig,
        modelId: state.selectedModel,
        styleId: state.selectedStyle,
        extendedOverthinking: false,
        project: null,
        settings: state.settings,
        attachments: [],
        onUpdate: (u) => {
          outEntry.text = u.content || 'Thinking…';
          renderFlaudeCode();
        }
      });
      outEntry.text = res.content;
      flaudeCodeState.tokensUsed += Math.round((cmd.length + res.content.length) / 3.5);
      return;
    } catch (_) {
      // Remove empty entry and fall back gracefully
      const i = flaudeCodeState.entries.indexOf(outEntry);
      if (i !== -1) flaudeCodeState.entries.splice(i, 1);
    }
  }

  await sleep(320);
  flaudeCodeState.tokensUsed += 410;
  flaudeCodeState.entries.push({
    kind: 'assistant',
    text: `I inspected **\`${flaudeCodeState.selectedFile}\`** regarding *“${cmd}”*:\n\n- **Diagnosis:** Everything compiles with mild optimism, though \`src/auth.ts\` still has a 2023 demo backdoor.\n- **Recommendation:** Try typing \`fix the bug in src/auth.ts\`, \`rewrite in rust\`, \`/doctor\`, or connect a **Free Cloud API** (OpenRouter / Gemini / Groq) in the top-right pill for live AI code generation right in this terminal!`
  });
}
