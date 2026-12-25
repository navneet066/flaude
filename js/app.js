// ============================================================================
// FLAUDE — Full Interactive Application Controller (Claude.ai Parody)
// ============================================================================

function getDefaultState() {
  return {
    view: 'chat', // 'chat' | 'projects' | 'artifacts'
    conversations: createDefaultConversations(),
    projects: JSON.parse(JSON.stringify(DEFAULT_PROJECTS)),
    activeConvId: null,
    activeProjectId: null, // used when starting a new chat inside a Flawject
    selectedModel: 'sonnet-ish',
    selectedStyle: 'normal',
    extendedOverthinking: true,
    webSearchEnabled: false,
    pendingAttachments: [],
    activeCategory: null,
    isGenerating: false,
    stopRequested: false,
    activeArtifactId: null,
    artifactTab: 'preview',
    sidebarCollapsed: false,
    apologyCount: 3,
    caveatCount: 7,
    rustCount: 2,
    humilityPct: 48,
    plan: 'Free-ish Plan',
    billing: 'monthly',
    settings: {
      userName: 'Human',
      role: 'Senior Prompt Overthinker',
      customInstructions: '',
      sycophancy: 70,
      caveats: 65,
      rustUrge: 45
    },
    llm: {
      provider: 'pollinations',
      fallbackToDemo: true,
      configs: {
        pollinations: { model: 'openai', apiKey: '' },
        webllm: { model: 'Llama-3.2-1B-Instruct-q4f16_1-MLC' },
        openrouter: { model: 'openrouter/free', apiKey: '' },
        gemini: { model: 'gemini-2.5-flash', apiKey: '' },
        groq: { model: 'llama-3.3-70b-versatile', apiKey: '' },
        custom: { model: 'llama3.2', apiKey: '', baseUrl: 'http://localhost:11434/v1' },
        demo: { model: 'flaude-scripted' }
      }
    },
    dynamicArtifacts: {}
  };
}

function loadState() {
  const base = getDefaultState();
  try {
    const raw = localStorage.getItem(FLAUDE_STORAGE_KEY);
    if (!raw) return base;
    const saved = JSON.parse(raw);
    const mergedLlm = {
      ...base.llm,
      ...(saved.llm || {}),
      configs: {
        ...base.llm.configs,
        ...((saved.llm && saved.llm.configs) || {})
      }
    };
    const next = {
      ...base,
      ...saved,
      settings: { ...base.settings, ...(saved.settings || {}) },
      llm: mergedLlm,
      dynamicArtifacts: saved.dynamicArtifacts || {},
      isGenerating: false,
      stopRequested: false,
      pendingAttachments: []
    };
    // Rehydrate saved live AI Flartifacts
    Object.values(next.dynamicArtifacts).forEach(art => {
      if (art && art.id && art.code && typeof registerDynamicArtifact === 'function') {
        registerDynamicArtifact(art);
      }
    });
    return next;
  } catch (_) {
    return base;
  }
}

window.state = loadState();

function saveState() {
  try {
    const toSave = {
      conversations: state.conversations,
      projects: state.projects,
      selectedModel: state.selectedModel,
      selectedStyle: state.selectedStyle,
      extendedOverthinking: state.extendedOverthinking,
      webSearchEnabled: state.webSearchEnabled,
      apologyCount: state.apologyCount,
      caveatCount: state.caveatCount,
      rustCount: state.rustCount,
      humilityPct: state.humilityPct,
      plan: state.plan,
      settings: state.settings,
      llm: state.llm,
      dynamicArtifacts: state.dynamicArtifacts
    };
    localStorage.setItem(FLAUDE_STORAGE_KEY, JSON.stringify(toSave));
  } catch (_) {}
}

function resetDemoData() {
  try { localStorage.removeItem(FLAUDE_STORAGE_KEY); } catch (_) {}
  stopArtifactTimers();
  window.state = getDefaultState();
  toggleArtifactPanel(false);
  renderAll();
  showToast('Demo state freshly restored. Zero lingering guilt.');
}

// ============================================================================
// Utilities & Formatting
// ============================================================================

function getTimeGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function showToast(message) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const el = document.createElement('div');
  el.className = 'pointer-events-auto px-3.5 py-2 rounded-xl bg-[var(--card)] border border-[var(--border)] shadow-lg text-xs font-medium text-[var(--foreground)] animate-fade-up flex items-center gap-2 max-w-xs';
  el.innerHTML = `<span class="w-2 h-2 rounded-full bg-terracotta shrink-0"></span><span>${escapeHtml(message)}</span>`;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.25s ease';
    setTimeout(() => el.remove(), 260);
  }, 2900);
}

function copyText(text, msg) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast(msg || 'Copied! (Still recommend fact-checking.)'));
  } else {
    showToast(msg || 'Copied to spirit clipboard.');
  }
}

function formatMarkdown(text, srcBoxId) {
  const lines = String(text || '').split('\n');
  let html = '';
  let inList = false;
  let inCode = false;
  let codeLang = '';
  let codeBuf = [];

  const inlineFmt = (s) => {
    let out = escapeHtml(s);
    out = out.replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>');
    out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    out = out.replace(/\[(\d+)\]/g, (_, n) =>
      `<button type="button" onclick="highlightSource('${srcBoxId || ''}')" class="cite-pill" title="View alleged source [${n}]">${n}</button>`
    );
    return out;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim().startsWith('```')) {
      if (!inCode) {
        if (inList) { html += '</ul>'; inList = false; }
        inCode = true;
        codeLang = line.trim().slice(3) || 'code';
        codeBuf = [];
      } else {
        const rawCode = codeBuf.join('\n');
        const id = 'code-' + Math.random().toString(36).slice(2, 8);
        html += `<pre>
          <div class="flex items-center justify-between px-3 py-1.5 border-b border-[var(--card-border)] text-xs text-[var(--muted-foreground)]">
            <span class="font-code">${escapeHtml(codeLang)}</span>
            <div class="flex items-center gap-2.5">
              <button type="button" onclick="runInFlawBox('${id}', '${escapeHtml(codeLang)}')" class="brand-terracotta hover:underline font-medium">Run in FlawBox</button>
              <button type="button" onclick="copyCodeById('${id}')" class="hover:text-[var(--foreground)]">Copy</button>
            </div>
          </div>
          <code id="${id}" class="block p-3.5 text-xs font-code text-[var(--code-foreground)] overflow-x-auto leading-relaxed">${escapeHtml(rawCode)}</code>
          <div id="${id}-out" class="hidden px-3.5 py-2.5 border-t border-[var(--card-border)] bg-[var(--background)] text-xs font-code text-[var(--muted-foreground)] whitespace-pre-wrap"></div>
        </pre>`;
        inCode = false;
      }
      continue;
    }

    if (inCode) { codeBuf.push(line); continue; }

    if (line.trim().startsWith('- ') || line.trim().startsWith('• ')) {
      if (!inList) { html += '<ul>'; inList = true; }
      html += `<li>${inlineFmt(line.trim().slice(2))}</li>`;
      continue;
    } else if (inList) {
      html += '</ul>';
      inList = false;
    }

    if (line.trim().startsWith('> ')) {
      html += `<blockquote>${inlineFmt(line.trim().slice(2))}</blockquote>`;
    } else if (line.trim() !== '') {
      html += `<p>${inlineFmt(line)}</p>`;
    }
  }

  if (inList) html += '</ul>';
  if (inCode) {
    html += `<pre><code class="block p-3 text-xs font-code text-[var(--code-foreground)]">${escapeHtml(codeBuf.join('\n'))}</code></pre>`;
  }
  return html;
}

function copyCodeById(id) {
  const el = document.getElementById(id);
  if (el) copyText(el.innerText, 'Code copied! Good luck in production.');
}

async function runInFlawBox(id, lang) {
  const out = document.getElementById(id + '-out');
  if (!out) return;
  out.classList.remove('hidden');
  out.textContent = `> FlawBox (${lang}) initializing sandbox...`;
  await sleep(360);
  const jokes = [
    `> Executed in 0.004s with 0 errors and 2 mild existential warnings.\n> Output: { status: "probably_fine", shouldRewriteInRust: true }`,
    `> Compiled cleanly! Centered 1 div without disturbing nearby galaxies.\n> Confidence: 94.2% (margin of error: ±40%)`,
    `> Exit code 0. Passed all unit tests (we deleted the failing ones).`
  ];
  out.textContent = jokes[Math.floor(Math.random() * jokes.length)];
}

function highlightSource(srcBoxId) {
  if (!srcBoxId) return;
  const el = document.getElementById(srcBoxId);
  if (el) {
    el.classList.remove('hidden');
    el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

function bumpHumility(apologyAdded = false, rustMentioned = false) {
  if (apologyAdded) state.apologyCount++;
  if (rustMentioned) state.rustCount++;
  state.caveatCount += 1;
  state.humilityPct = Math.min(99, state.humilityPct + (apologyAdded ? 5 : 2));
  renderSidebarStats();
  saveState();
}

// ============================================================================
// Theme Management (Works in both standalone GitHub Pages & Antigravity)
// ============================================================================

function applyTheme(dark) {
  document.documentElement.classList.toggle('dark', dark);
  const sun = document.getElementById('theme-icon-sun');
  const moon = document.getElementById('theme-icon-moon');
  const lbl = document.getElementById('popover-theme-label');
  if (sun && moon) {
    sun.classList.toggle('hidden', !dark);
    moon.classList.toggle('hidden', dark);
  }
  if (lbl) lbl.textContent = dark ? 'Dark' : 'Light';
  try { localStorage.setItem('flaude-theme', dark ? 'dark' : 'light'); } catch (_) {}
}

function toggleTheme() {
  applyTheme(!document.documentElement.classList.contains('dark'));
}

function initTheme() {
  let saved = null;
  try { saved = localStorage.getItem('flaude-theme'); } catch (_) {}
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(saved ? saved === 'dark' : prefersDark);
}

// ============================================================================
// View Switching & Layout Rendering
// ============================================================================

function getActiveConversation() {
  return state.conversations.find(c => c.id === state.activeConvId) || null;
}

function getActiveProject() {
  const conv = getActiveConversation();
  const pid = conv ? conv.projectId : state.activeProjectId;
  return state.projects.find(p => p.id === pid) || null;
}

function switchView(viewName) {
  state.view = viewName;
  toggleMobileSidebar(false);
  closeAllComposerPopovers();

  document.getElementById('view-chat').classList.toggle('hidden', viewName !== 'chat');
  document.getElementById('view-projects').classList.toggle('hidden', viewName !== 'projects');
  document.getElementById('view-artifacts').classList.toggle('hidden', viewName !== 'artifacts');
  document.getElementById('view-code').classList.toggle('hidden', viewName !== 'code');

  if (viewName === 'code') toggleArtifactPanel(false);

  // Highlight active sidebar nav
  const projBtn = document.getElementById('nav-projects-btn');
  const artBtn = document.getElementById('nav-artifacts-btn');
  const codeBtn = document.getElementById('nav-code-btn');
  const activeNav = 'w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[var(--card)] text-[var(--foreground)] border border-[var(--card-border)] transition-colors';
  const idleNav = 'w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--card)] border border-transparent transition-colors';
  projBtn.className = viewName === 'projects' ? activeNav : idleNav;
  artBtn.className = viewName === 'artifacts' ? activeNav : idleNav;
  if (codeBtn) codeBtn.className = viewName === 'code' ? activeNav : idleNav;

  if (viewName === 'projects') renderProjectsView();
  if (viewName === 'artifacts') renderArtifactsGallery();
  if (viewName === 'code') {
    initFlaudeCode();
    setTimeout(() => document.getElementById('fc-input')?.focus(), 50);
  }
  renderHeader();
}

function renderAll() {
  renderSidebar();
  renderSidebarStats();
  renderHeader();
  renderLLMStatusPill();
  renderComposerControls();
  renderAttachments();
  renderCategoryPills();
  if (state.view === 'chat') renderMessages();
  if (state.view === 'projects') renderProjectsView();
  if (state.view === 'artifacts') renderArtifactsGallery();
  if (state.view === 'code') initFlaudeCode();
}

function renderSidebarStats() {
  document.getElementById('apology-counter-pill').textContent = `${state.apologyCount} ${state.apologyCount === 1 ? 'apology' : 'apologies'}`;
  document.getElementById('humility-pct').textContent = `${state.humilityPct}%`;
  document.getElementById('humility-bar').style.width = `${state.humilityPct}%`;
  document.getElementById('sidebar-user-name').textContent = state.settings.userName || 'Human';
  document.getElementById('sidebar-avatar').textContent = (state.settings.userName || 'H').slice(0, 1).toUpperCase();
  document.getElementById('user-plan-label').textContent = state.plan;
  document.getElementById('projects-count-badge').textContent = String(state.projects.length);
}

function renderSidebar() {
  const starredList = document.getElementById('starred-list');
  const starredSec = document.getElementById('starred-section');
  const recentList = document.getElementById('chat-list');

  const starred = state.conversations.filter(c => c.starred);
  const recents = state.conversations.filter(c => !c.starred);

  starredSec.classList.toggle('hidden', starred.length === 0);
  starredList.innerHTML = '';
  recentList.innerHTML = '';

  const buildRow = (conv) => {
    const isActive = state.view === 'chat' && conv.id === state.activeConvId;
    const row = document.createElement('div');
    row.className = `group flex items-center gap-0.5 rounded-lg transition-colors ${isActive ? 'bg-[var(--card)] border border-[var(--card-border)]' : 'hover:bg-[var(--card)]/70 border border-transparent'}`;

    const btn = document.createElement('button');
    btn.className = 'flex-1 text-left px-2.5 py-1.5 text-xs truncate focus:outline-none ' + (isActive ? 'font-medium text-[var(--foreground)]' : 'text-[var(--muted-foreground)] group-hover:text-[var(--foreground)]');
    btn.textContent = conv.title;
    btn.onclick = () => selectConversation(conv.id);

    const renameBtn = document.createElement('button');
    renameBtn.className = 'touch-visible opacity-0 group-hover:opacity-100 p-1 rounded text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-opacity';
    renameBtn.title = 'Rename';
    renameBtn.innerHTML = `<svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>`;
    renameBtn.onclick = (e) => { e.stopPropagation(); renameConversation(conv.id); };

    const delBtn = document.createElement('button');
    delBtn.className = 'touch-visible opacity-0 group-hover:opacity-100 p-1 mr-0.5 rounded text-[var(--muted-foreground)] hover:text-[var(--error)] transition-opacity';
    delBtn.title = 'Delete';
    delBtn.innerHTML = `<svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;
    delBtn.onclick = (e) => { e.stopPropagation(); deleteConversation(conv.id); };

    row.appendChild(btn);
    row.appendChild(renameBtn);
    row.appendChild(delBtn);
    return row;
  };

  starred.forEach(c => starredList.appendChild(buildRow(c)));
  recents.forEach(c => recentList.appendChild(buildRow(c)));
}

function renderHeader() {
  const titleEl = document.getElementById('header-title');
  const starBtn = document.getElementById('header-star-btn');
  const starIcon = document.getElementById('header-star-icon');
  const ctxPill = document.getElementById('context-pill');
  const projPill = document.getElementById('active-project-pill');
  const projPillName = document.getElementById('active-project-pill-name');
  const reopenBtn = document.getElementById('reopen-artifact-btn');

  if (state.view === 'projects' || state.view === 'artifacts' || state.view === 'code') {
    const titles = { projects: 'Flawjects', artifacts: 'Flartifacts', code: 'Flaude Code (CLI)' };
    titleEl.textContent = titles[state.view];
    starBtn.classList.add('hidden');
    ctxPill.classList.remove('lg:inline-flex');
    ctxPill.classList.add('hidden');
    projPill.classList.add('hidden');
    reopenBtn.classList.add('hidden');
    reopenBtn.classList.remove('inline-flex');
    return;
  }

  const conv = getActiveConversation();
  const proj = getActiveProject();

  if (proj) {
    projPill.classList.remove('hidden');
    projPill.classList.add('inline-flex');
    projPillName.textContent = proj.name;
  } else {
    projPill.classList.add('hidden');
    projPill.classList.remove('inline-flex');
  }

  if (!conv || conv.messages.length === 0) {
    titleEl.textContent = '';
    starBtn.classList.add('hidden');
    ctxPill.classList.remove('lg:inline-flex');
    ctxPill.classList.add('hidden');
    reopenBtn.classList.add('hidden');
    reopenBtn.classList.remove('inline-flex');
  } else {
    titleEl.textContent = conv.title;
    starBtn.classList.remove('hidden');
    if (conv.starred) {
      starIcon.setAttribute('fill', '#D97757');
      starIcon.setAttribute('stroke', '#D97757');
    } else {
      starIcon.setAttribute('fill', 'none');
      starIcon.setAttribute('stroke', 'currentColor');
    }

    // Token meter calculation (desktop lg+ only — never crowd mobile header!)
    const totalChars = conv.messages.reduce((acc, m) => {
      if (m.role === 'user') return acc + m.content.length;
      const v = m.versions[m.activeVersion] || m.versions[0];
      return acc + (v ? v.content.length : 0);
    }, 0);
    const tokens = Math.max(42, Math.round(totalChars / 3.6));
    const pct = Math.min(99.9, (tokens / 200000) * 100).toFixed(2);
    ctxPill.textContent = `${tokens.toLocaleString()} tok · ${pct}% context`;
    ctxPill.classList.add('hidden', 'lg:inline-flex');

    // Latest artifact
    let latestArt = null;
    for (let i = conv.messages.length - 1; i >= 0; i--) {
      const m = conv.messages[i];
      if (m.role === 'assistant') {
        const v = m.versions[m.activeVersion] || m.versions[0];
        if (v && v.artifactId) { latestArt = v.artifactId; break; }
      }
    }
    if (latestArt) {
      reopenBtn.classList.remove('hidden');
      reopenBtn.classList.add('inline-flex');
      reopenBtn.onclick = () => openArtifact(latestArt);
    } else {
      reopenBtn.classList.add('hidden');
      reopenBtn.classList.remove('inline-flex');
    }
  }
}

function mountComposer(isHome) {
  const unit = document.getElementById('composer-unit');
  const homeSlot = document.getElementById('composer-home-slot');
  const bottomSlot = document.getElementById('composer-bottom-slot');
  const disclaimer = document.getElementById('composer-disclaimer');

  if (isHome) {
    bottomSlot.classList.add('hidden');
    if (unit.parentElement !== homeSlot) homeSlot.appendChild(unit);
    disclaimer.classList.add('hidden');
  } else {
    bottomSlot.classList.remove('hidden');
    if (unit.parentElement !== bottomSlot) bottomSlot.appendChild(unit);
    disclaimer.classList.remove('hidden');
  }
}

function renderCategoryPills() {
  const container = document.getElementById('category-pills');
  const drawer = document.getElementById('category-drawer');
  if (!container || !drawer) return;

  container.innerHTML = CATEGORIES.map(cat => {
    const active = state.activeCategory === cat.id;
    return `
      <button type="button" onclick="toggleCategory('${cat.id}')" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${active ? 'bg-[var(--card)] border-terracotta brand-terracotta shadow-sm' : 'bg-[var(--card)]/70 hover:bg-[var(--card)] border-[var(--card-border)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]'}">
        <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${cat.icon}</svg>
        <span>${escapeHtml(cat.label)}</span>
      </button>
    `;
  }).join('');

  if (!state.activeCategory) {
    drawer.classList.add('hidden');
    return;
  }
  const activeCat = CATEGORIES.find(c => c.id === state.activeCategory);
  if (!activeCat) return;
  drawer.classList.remove('hidden');
  drawer.innerHTML = activeCat.prompts.map(p => `
    <button type="button" onclick="sendQuickPrompt(${JSON.stringify(p.text).replace(/"/g, '&quot;')})" class="w-full text-left px-3 py-2.5 rounded-xl hover:bg-[var(--secondary)] transition-colors flex items-center justify-between gap-3 group">
      <div class="min-w-0">
        <div class="text-xs font-medium group-hover:text-[#D97757] transition-colors">${escapeHtml(p.title)}</div>
        <div class="text-xs text-[var(--muted-foreground)] truncate">${escapeHtml(p.text)}</div>
      </div>
      <svg class="w-3.5 h-3.5 text-[var(--muted-foreground)] shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
    </button>
  `).join('');
}

function toggleCategory(id) {
  state.activeCategory = state.activeCategory === id ? null : id;
  renderCategoryPills();
}

function renderMessages() {
  const conv = getActiveConversation();
  const emptyEl = document.getElementById('empty-state');
  const msgEl = document.getElementById('messages-container');
  const welcomeHeading = document.getElementById('welcome-heading');
  const name = state.settings.userName || 'Human';

  welcomeHeading.textContent = `${getTimeGreeting()}, ${name}`;

  if (!conv || conv.messages.length === 0) {
    emptyEl.classList.remove('hidden');
    msgEl.classList.add('hidden');
    mountComposer(true);
    renderHeader();
    return;
  }

  emptyEl.classList.add('hidden');
  msgEl.classList.remove('hidden');
  mountComposer(false);
  renderHeader();

  msgEl.innerHTML = '';

  conv.messages.forEach((msg, idx) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'animate-fade-up';

    if (msg.role === 'user') {
      const filesHtml = (msg.attachments && msg.attachments.length > 0)
        ? `<div class="flex flex-wrap justify-end gap-2 mb-2">${msg.attachments.map((a, ai) => {
            if (a.isImage && a.dataUrl) {
              return `<button type="button" onclick="openMessageImage(${idx}, ${ai})" class="group/img relative rounded-xl overflow-hidden border border-[var(--border)] bg-[var(--card)] shadow-sm hover:border-terracotta transition-colors" title="Click to zoom ${escapeHtml(a.name)}"><img src="${a.dataUrl}" alt="${escapeHtml(a.name)}" class="h-24 max-w-[180px] object-cover block" /><span class="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/60 text-white text-[10px]">${escapeHtml(a.width ? `${a.width}×${a.height}` : 'IMG')}</span></button>`;
            }
            return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[var(--secondary)] border border-[var(--card-border)] text-xs text-[var(--muted-foreground)]">📎 ${escapeHtml(a.name)}</span>`;
          }).join('')}</div>`
        : '';

      if (msg.isEditing) {
        wrapper.innerHTML = `
          <div class="max-w-xl ml-auto rounded-2xl bg-[var(--card)] border border-terracotta p-3 space-y-2.5">
            <textarea id="edit-box-${idx}" rows="3" class="w-full bg-transparent text-sm focus:outline-none resize-none leading-relaxed">${escapeHtml(msg.content)}</textarea>
            <div class="flex justify-end gap-2 text-xs">
              <button onclick="cancelEditUserMessage(${idx})" class="px-3 py-1 rounded-lg bg-[var(--secondary)]">Cancel</button>
              <button onclick="saveEditUserMessage(${idx})" class="px-3 py-1 rounded-lg bg-terracotta text-white font-medium">Save &amp; Resubmit</button>
            </div>
          </div>
        `;
      } else {
        wrapper.innerHTML = `
          <div class="group flex flex-col items-end">
            ${filesHtml}
            <div class="max-w-[88%] sm:max-w-[78%] px-3.5 sm:px-4 py-2.5 rounded-2xl bg-[var(--secondary)] border border-[var(--card-border)] text-sm leading-relaxed whitespace-pre-wrap break-words">${escapeHtml(msg.content)}</div>
            <div class="touch-visible opacity-0 group-hover:opacity-100 mt-1 flex items-center gap-1 transition-opacity">
              <button onclick="startEditUserMessage(${idx})" class="px-2 py-0.5 rounded-md text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--card)]">Edit</button>
              <button onclick="copyText(${JSON.stringify(msg.content).replace(/"/g, '&quot;')}, 'Prompt copied.')" class="px-2 py-0.5 rounded-md text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--card)]">Copy</button>
            </div>
          </div>
        `;
      }
    } else {
      const ver = msg.versions[msg.activeVersion] || msg.versions[0];
      const modelInfo = MODELS[ver.model] || MODELS['sonnet-ish'];
      const thinkId = `think-${conv.id}-${idx}`;
      const srcId = `src-${conv.id}-${idx}`;

      // Collapsible Extended Overthinking
      let thinkingHtml = '';
      if (ver.thinking && ver.thinking.length > 0) {
        const live = ver.isThinkingLive;
        thinkingHtml = `
          <div class="mb-2.5">
            <button type="button" onclick="toggleBox('${thinkId}')" class="inline-flex items-center gap-1.5 text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors py-1">
              <svg class="w-3.5 h-3.5 ${live ? 'animate-pulse-soft brand-terracotta' : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>
              <span>${live ? 'Overthinking thoroughly…' : `Overthought for ${escapeHtml(ver.thinkingSeconds || '2.0s')}`}</span>
              <svg id="${thinkId}-chev" class="w-3.5 h-3.5 transition-transform ${live ? 'rotate-180' : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
            </button>
            <div id="${thinkId}" class="${live ? '' : 'hidden'} mt-1 space-y-2 py-2.5 px-3 rounded-xl bg-[var(--sidebar)] border border-[var(--card-border)]">
              ${ver.thinking.map(step => `<div class="pl-3 border-l border-[var(--border)] text-xs text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(step)}</div>`).join('')}
            </div>
          </div>
        `;
      }

      // Collapsible Web Search (Allegedly) Sources
      let sourcesHtml = '';
      if (ver.sources && ver.sources.length > 0) {
        sourcesHtml = `
          <div class="mb-2.5">
            <button type="button" onclick="toggleBox('${srcId}')" class="inline-flex items-center gap-1.5 text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors py-1">
              <svg class="w-3.5 h-3.5 brand-terracotta" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
              <span>Searched the web (${ver.sources.length} alleged sources)</span>
              <svg id="${srcId}-chev" class="w-3.5 h-3.5 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
            </button>
            <div id="${srcId}" class="hidden mt-1 space-y-1.5 p-2.5 rounded-xl bg-[var(--sidebar)] border border-[var(--card-border)]">
              ${ver.sources.map((s, si) => `
                <div class="p-2 rounded-lg bg-[var(--card)] border border-[var(--card-border)] text-xs">
                  <div class="font-medium flex items-center gap-1.5"><span class="cite-pill !ml-0 !align-baseline">${si + 1}</span><span>${escapeHtml(s.title)}</span></div>
                  <div class="text-[var(--muted-foreground)] mt-0.5">${escapeHtml(s.snippet)}</div>
                </div>
              `).join('')}
            </div>
          </div>
        `;
      }

      // Flartifact Card
      let artifactHtml = '';
      if (ver.artifactId && ARTIFACT_TEMPLATES[ver.artifactId]) {
        const art = ARTIFACT_TEMPLATES[ver.artifactId];
        artifactHtml = `
          <button type="button" onclick="openArtifact('${art.id}')" class="mt-3.5 w-full sm:w-auto sm:min-w-[300px] flex items-center gap-3 p-3 rounded-xl bg-[var(--card)] hover:bg-[var(--secondary)] border border-[var(--border)] transition-all text-left group shadow-sm">
            <div class="w-9 h-9 rounded-lg bg-[#D97757]/15 brand-terracotta flex items-center justify-center shrink-0">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="15" y1="4" x2="15" y2="20"/></svg>
            </div>
            <div class="min-w-0 flex-1">
              <div class="text-xs font-semibold truncate group-hover:text-[#D97757] transition-colors">${escapeHtml(art.title)}</div>
              <div class="text-xs text-[var(--muted-foreground)] truncate">${escapeHtml(art.subtitle)} · Click to open</div>
            </div>
            <svg class="w-4 h-4 text-[var(--muted-foreground)] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
        `;
      }

      // Version Switcher (< 1 / 2 >) just like Claude!
      const totalVers = msg.versions.length;
      const versionNav = totalVers > 1 ? `
        <div class="inline-flex items-center gap-1 text-xs text-[var(--muted-foreground)] mr-1.5">
          <button onclick="switchVersion(${idx}, -1)" class="p-1 rounded hover:bg-[var(--card)] disabled:opacity-30" ${msg.activeVersion === 0 ? 'disabled' : ''}>‹</button>
          <span class="tabular-nums">${msg.activeVersion + 1} / ${totalVers}</span>
          <button onclick="switchVersion(${idx}, 1)" class="p-1 rounded hover:bg-[var(--card)] disabled:opacity-30" ${msg.activeVersion === totalVers - 1 ? 'disabled' : ''}>›</button>
        </div>
      ` : '';

      const actionsHtml = ver.isStreaming ? '' : `
        <div class="mt-3 flex flex-wrap items-center gap-1 text-[var(--muted-foreground)]">
          ${versionNav}
          <button onclick="copyMessage(${idx})" class="p-1.5 rounded-lg hover:bg-[var(--card)] hover:text-[var(--foreground)] transition-colors" title="Copy">
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
          </button>
          <button onclick="regenerateMessage(${idx})" class="p-1.5 rounded-lg hover:bg-[var(--card)] hover:text-[var(--foreground)] transition-colors" title="Retry (creates new branch)">
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
          </button>
          <button onclick="rateMessage('up')" class="p-1.5 rounded-lg hover:bg-[var(--card)] hover:text-[var(--success)] transition-colors" title="Good response">
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>
          </button>
          <button onclick="rateMessage('down')" class="p-1.5 rounded-lg hover:bg-[var(--card)] hover:text-[var(--error)] transition-colors" title="Trigger immediate apology">
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3zm7-13h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17"/></svg>
          </button>
          <span class="ml-1 text-xs opacity-75">${escapeHtml(modelInfo.short)}${ver.realModelLabel ? ` · ${escapeHtml(ver.realModelLabel)}` : ''}</span>
        </div>
      `;

      // Follow-up Suggestion Chips on the very last message
      const isLast = idx === conv.messages.length - 1;
      const followupsHtml = (isLast && !ver.isStreaming && ver.followups && ver.followups.length > 0) ? `
        <div class="mt-3.5 flex flex-wrap gap-1.5">
          ${ver.followups.map(f => `<button type="button" onclick="sendQuickPrompt(${JSON.stringify(f).replace(/"/g, '&quot;')})" class="px-2.5 py-1 rounded-full text-xs bg-[var(--card)] hover:bg-[var(--secondary)] border border-[var(--card-border)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors">${escapeHtml(f)}</button>`).join('')}
        </div>
      ` : '';

      wrapper.innerHTML = `
        <div class="flex items-start gap-3">
          <div class="w-7 h-7 rounded-full bg-[var(--card)] border border-[var(--card-border)] flex items-center justify-center shrink-0 mt-0.5">
            <svg class="w-4 h-4 brand-terracotta ${ver.isStreaming ? 'animate-spin-slow' : ''}" viewBox="0 0 32 32" fill="none">
              <g stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
                <line x1="16" y1="4" x2="16" y2="11"/><line x1="16" y1="21" x2="16" y2="28"/>
                <line x1="4" y1="16" x2="11" y2="16"/><line x1="21" y1="16" x2="28" y2="16"/>
                <line x1="7.5" y1="7.5" x2="12.5" y2="12.5"/><line x1="19.5" y1="19.5" x2="25" y2="24"/>
                <line x1="24.5" y1="7.5" x2="19.5" y2="12.5"/><line x1="12.5" y1="19.5" x2="6.5" y2="26.5"/>
              </g>
              <circle cx="16" cy="16" r="2.2" fill="currentColor"/>
            </svg>
          </div>
          <div class="flex-1 min-w-0">
            ${thinkingHtml}
            ${sourcesHtml}
            <div class="flaude-prose text-sm text-[var(--foreground)]">${ver.content ? formatMarkdown(ver.content, srcId) : (ver.isThinkingLive ? '' : '<span class="inline-block w-2 h-4 bg-terracotta animate-pulse-soft rounded-sm"></span>')}</div>
            ${artifactHtml}
            ${actionsHtml}
            ${followupsHtml}
          </div>
        </div>
      `;
    }
    msgEl.appendChild(wrapper);
  });

  const scrollEl = document.getElementById('chat-scroll');
  scrollEl.scrollTop = scrollEl.scrollHeight;
}

function toggleBox(id) {
  const el = document.getElementById(id);
  const chev = document.getElementById(id + '-chev');
  if (!el) return;
  el.classList.toggle('hidden');
  if (chev) chev.classList.toggle('rotate-180');
}

// ============================================================================
// Composer Popovers, Slash Commands, Attachments & Voice Input
// ============================================================================

function renderComposerControls() {
  const ot = document.getElementById('overthink-toggle');
  const ws = document.getElementById('search-toggle');
  const onCls = 'inline-flex items-center gap-1.5 px-1.5 sm:px-2 py-1 rounded-lg text-xs font-medium border border-terracotta bg-[#D97757]/15 brand-terracotta transition-colors shrink-0';
  const offCls = 'inline-flex items-center gap-1.5 px-1.5 sm:px-2 py-1 rounded-lg text-xs font-medium border border-transparent text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--secondary)] transition-colors shrink-0';
  ot.className = state.extendedOverthinking ? onCls : offCls;
  ws.className = state.webSearchEnabled ? onCls : offCls;

  document.getElementById('model-btn-label').textContent = (MODELS[state.selectedModel] || MODELS['sonnet-ish']).short;
  document.getElementById('style-btn-label').textContent = (STYLES[state.selectedStyle] || STYLES.normal).name;
}

function closeAllComposerPopovers() {
  ['model-popover', 'style-popover', 'attach-popover', 'slash-menu'].forEach(id => {
    document.getElementById(id)?.classList.add('hidden');
  });
}

function toggleComposerPopover(which) {
  const targetId = `${which}-popover`;
  const target = document.getElementById(targetId);
  const wasHidden = target.classList.contains('hidden');
  closeAllComposerPopovers();
  if (!wasHidden) return;

  if (which === 'model') {
    const provInfo = LLM_PROVIDERS[state.llm.provider] || LLM_PROVIDERS.pollinations;
    target.innerHTML = Object.values(MODELS).map(m => {
      const sel = state.selectedModel === m.id;
      return `
        <button type="button" onclick="selectModel('${m.id}')" class="w-full text-left px-3 py-2 rounded-xl hover:bg-[var(--secondary)] transition-colors flex items-start justify-between gap-2 ${sel ? 'bg-[var(--secondary)]' : ''}">
          <div>
            <div class="text-xs font-semibold flex items-center gap-1.5">
              <span>${escapeHtml(m.name)}</span>
              <span class="px-1.5 py-0.5 rounded text-[11px] bg-[#D97757]/15 brand-terracotta">${escapeHtml(m.badge)}</span>
            </div>
            <div class="text-xs text-[var(--muted-foreground)] mt-0.5">${escapeHtml(m.tagline)}</div>
          </div>
          ${sel ? '<span class="brand-terracotta text-sm font-bold">✓</span>' : ''}
        </button>
      `;
    }).join('') + `
      <div class="my-1 border-t border-[var(--card-border)]"></div>
      <button type="button" onclick="closeAllComposerPopovers(); openLLMModal();" class="w-full text-left px-3 py-2 rounded-xl hover:bg-[var(--secondary)] transition-colors flex items-center justify-between gap-2 text-xs">
        <span class="font-medium brand-terracotta">Under the hood: ${escapeHtml(provInfo.short)}</span>
        <span class="text-[var(--muted-foreground)]">Configure →</span>
      </button>
    `;
  } else if (which === 'style') {
    target.innerHTML = Object.values(STYLES).map(s => {
      const sel = state.selectedStyle === s.id;
      return `
        <button type="button" onclick="selectStyle('${s.id}')" class="w-full text-left px-3 py-2 rounded-xl hover:bg-[var(--secondary)] transition-colors flex items-start justify-between gap-2 ${sel ? 'bg-[var(--secondary)]' : ''}">
          <div>
            <div class="text-xs font-semibold">${escapeHtml(s.name)}</div>
            <div class="text-xs text-[var(--muted-foreground)]">${escapeHtml(s.desc)}</div>
          </div>
          ${sel ? '<span class="brand-terracotta text-sm font-bold">✓</span>' : ''}
        </button>
      `;
    }).join('');
  }

  target.classList.remove('hidden');
}

function selectModel(id) {
  state.selectedModel = id;
  closeAllComposerPopovers();
  renderComposerControls();
  saveState();
  showToast(`${MODELS[id].short}: ${MODELS[id].tagline}`);
}

function selectStyle(id) {
  state.selectedStyle = id;
  closeAllComposerPopovers();
  renderComposerControls();
  saveState();
  showToast(`Writing style: ${STYLES[id].name}`);
}

function toggleOverthinking() {
  state.extendedOverthinking = !state.extendedOverthinking;
  renderComposerControls();
  saveState();
  showToast(state.extendedOverthinking ? 'Extended Overthinking ON.' : 'Overthinking paused (mildly stressful).');
}

function toggleWebSearch() {
  state.webSearchEnabled = !state.webSearchEnabled;
  renderComposerControls();
  saveState();
  showToast(state.webSearchEnabled ? 'Web Search (Allegedly) enabled.' : 'Web Search disabled.');
}

function handleInputChange(el) {
  el.style.height = 'auto';
  el.style.height = Math.min(el.scrollHeight, 176) + 'px';

  const val = el.value;
  const menu = document.getElementById('slash-menu');
  if (val.startsWith('/') && !val.includes('\n') && val.length < 24) {
    const q = val.toLowerCase();
    const matches = SLASH_COMMANDS.filter(c => c.cmd.startsWith(q));
    if (matches.length > 0) {
      menu.innerHTML = matches.map(c => `
        <button type="button" onclick="applySlashCommand('${c.cmd}')" class="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl hover:bg-[var(--secondary)] text-left transition-colors">
          <span class="font-code text-xs font-semibold brand-terracotta">${c.cmd}</span>
          <span class="text-xs text-[var(--muted-foreground)] truncate">${escapeHtml(c.desc)}</span>
        </button>
      `).join('');
      menu.classList.remove('hidden');
      return;
    }
  }
  menu.classList.add('hidden');
}

function applySlashCommand(cmd) {
  const input = document.getElementById('prompt-input');
  input.value = cmd + ' ';
  document.getElementById('slash-menu').classList.add('hidden');
  input.focus();
}

function handleInputKeydown(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    document.getElementById('slash-menu').classList.add('hidden');
    if (!state.isGenerating) sendMessage();
  }
}

// File Attachments + Real Drag & Drop
function triggerRealFileUpload() {
  closeAllComposerPopovers();
  document.getElementById('hidden-file-input').click();
}

function handleRealFileSelected(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  ingestRealFile(file);
  e.target.value = '';
}

function ingestRealFile(file) {
  const sizeKb = file.size > 1024 ? `${(file.size / 1024).toFixed(1)} KB` : `${file.size} B`;

  if (file.type.startsWith('image/') || /\.(png|jpe?g|webp|gif)$/i.test(file.name)) {
    const reader = new FileReader();
    reader.onload = () => {
      const rawUrl = String(reader.result || '');
      const img = new Image();
      img.onload = () => {
        const maxDim = 1024;
        let w = img.naturalWidth || 512;
        let h = img.naturalHeight || 512;
        if (w > maxDim || h > maxDim) {
          const scale = maxDim / Math.max(w, h);
          w = Math.round(w * scale);
          h = Math.round(h * scale);
        }
        let finalUrl = rawUrl;
        try {
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          finalUrl = canvas.toDataURL('image/jpeg', 0.82);
        } catch (_) {}

        state.pendingAttachments.push({
          name: file.name || 'pasted-image.jpg',
          size: sizeKb,
          isImage: true,
          width: img.naturalWidth || w,
          height: img.naturalHeight || h,
          dataUrl: finalUrl
        });
        renderAttachments();
        showToast(`Attached image ${file.name || 'clipboard'} (${img.naturalWidth}×${img.naturalHeight}). Vision ready!`);
      };
      img.onerror = () => showToast('Could not read that image file.');
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    const txt = typeof reader.result === 'string' ? reader.result : '';
    const lines = txt ? txt.split('\n').length : 0;
    state.pendingAttachments.push({
      name: file.name,
      size: sizeKb,
      lines,
      snippet: txt.slice(0, 120).replace(/\s+/g, ' ').trim(),
      fullText: txt.slice(0, 15000)
    });
    renderAttachments();
    showToast(`Attached ${file.name} (${sizeKb}). Ready to overanalyze.`);
  };
  if (file.type.startsWith('text/') || /\.(js|ts|py|md|json|css|html|csv|txt|rs|go|yaml|yml)$/i.test(file.name)) {
    reader.readAsText(file);
  } else {
    state.pendingAttachments.push({ name: file.name, size: sizeKb, lines: 0, snippet: '' });
    renderAttachments();
    showToast(`Attached ${file.name} (${sizeKb}).`);
  }
}

function attachSampleFile(name, snippet) {
  closeAllComposerPopovers();
  state.pendingAttachments.push({ name, size: '3.8 KB', lines: 42, snippet });
  renderAttachments();
  showToast(`Attached ${name}.`);
}

function removeAttachment(i) {
  state.pendingAttachments.splice(i, 1);
  renderAttachments();
}

function openImageLightbox(src, caption) {
  const img = document.getElementById('lightbox-img');
  const cap = document.getElementById('lightbox-caption');
  if (!img) return;
  img.src = src;
  if (cap) cap.textContent = caption || 'Image Preview';
  openModal('image-lightbox');
}

function openMessageImage(msgIdx, attIdx) {
  const conv = getActiveConversation();
  const att = conv?.messages?.[msgIdx]?.attachments?.[attIdx];
  if (att && att.dataUrl) openImageLightbox(att.dataUrl, `${att.name} (${att.width || '?'}×${att.height || '?'})`);
}

function openPendingImage(attIdx) {
  const att = state.pendingAttachments?.[attIdx];
  if (att && att.dataUrl) openImageLightbox(att.dataUrl, `${att.name} (${att.width || '?'}×${att.height || '?'})`);
}

function renderAttachments() {
  const strip = document.getElementById('attachment-strip');
  if (!strip) return;
  if (state.pendingAttachments.length === 0) {
    strip.classList.add('hidden');
    strip.innerHTML = '';
    return;
  }
  strip.classList.remove('hidden');
  strip.innerHTML = state.pendingAttachments.map((a, i) => {
    if (a.isImage && a.dataUrl) {
      return `
        <div class="relative inline-flex items-center gap-2 p-1 pr-2 rounded-xl bg-[var(--secondary)] border border-[var(--card-border)] text-xs">
          <button type="button" onclick="openPendingImage(${i})" class="shrink-0 rounded-lg overflow-hidden border border-[var(--border)]">
            <img src="${a.dataUrl}" alt="${escapeHtml(a.name)}" class="w-10 h-10 object-cover block" />
          </button>
          <div class="min-w-0 max-w-[130px]">
            <div class="font-medium truncate">${escapeHtml(a.name)}</div>
            <div class="text-[11px] text-[var(--muted-foreground)]">${escapeHtml(a.width ? `${a.width}×${a.height}` : (a.size || 'Image'))}</div>
          </div>
          <button type="button" onclick="removeAttachment(${i})" class="text-[var(--muted-foreground)] hover:text-[var(--foreground)] ml-0.5">✕</button>
        </div>
      `;
    }
    return `
      <div class="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-[var(--secondary)] border border-[var(--card-border)] text-xs">
        <span class="font-medium max-w-[160px] truncate">${escapeHtml(a.name)}</span>
        <span class="text-[var(--muted-foreground)]">${escapeHtml(a.size || '')}</span>
        <button type="button" onclick="removeAttachment(${i})" class="text-[var(--muted-foreground)] hover:text-[var(--foreground)]">✕</button>
      </div>
    `;
  }).join('');
}

// Voice Input (Real SpeechRecognition if supported, witty parody fallback otherwise)
let _voiceActive = false;
function toggleVoiceInput() {
  const micIcon = document.getElementById('voice-mic-icon');
  const bars = document.getElementById('voice-bars');
  const input = document.getElementById('prompt-input');

  if (_voiceActive) {
    _voiceActive = false;
    micIcon.classList.remove('hidden');
    bars.classList.add('hidden');
    bars.classList.remove('inline-flex');
    return;
  }

  _voiceActive = true;
  micIcon.classList.add('hidden');
  bars.classList.remove('hidden');
  bars.classList.add('inline-flex');
  showToast('Listening nervously…');

  setTimeout(() => {
    if (!_voiceActive) return;
    _voiceActive = false;
    micIcon.classList.remove('hidden');
    bars.classList.add('hidden');
    bars.classList.remove('inline-flex');
    const phrase = VOICE_MOCK_PHRASES[Math.floor(Math.random() * VOICE_MOCK_PHRASES.length)];
    input.value = phrase;
    handleInputChange(input);
    input.focus();
    showToast('Transcribed with 96% creative liberty.');
  }, 1500);
}

// ============================================================================
// Chat Lifecycle, Editing, Branching & Streaming
// ============================================================================

function startNewChat(projectId = null) {
  if (state.isGenerating) state.stopRequested = true;
  state.activeConvId = null;
  state.activeProjectId = projectId;
  state.activeCategory = null;
  state.view = 'chat';
  toggleArtifactPanel(false);
  toggleMobileSidebar(false);
  switchView('chat');
  renderAll();
  document.getElementById('prompt-input').focus();
}

function selectConversation(id) {
  if (state.isGenerating) state.stopRequested = true;
  state.activeConvId = id;
  state.view = 'chat';
  toggleMobileSidebar(false);
  switchView('chat');
  renderAll();

  const conv = getActiveConversation();
  let artId = null;
  if (conv) {
    for (let i = conv.messages.length - 1; i >= 0; i--) {
      const m = conv.messages[i];
      if (m.role === 'assistant') {
        const v = m.versions[m.activeVersion] || m.versions[0];
        if (v && v.artifactId) { artId = v.artifactId; break; }
      }
    }
  }
  if (artId && window.innerWidth >= 1024) openArtifact(artId);
  else toggleArtifactPanel(false);
}

function toggleStarActiveChat() {
  const conv = getActiveConversation();
  if (!conv) return;
  conv.starred = !conv.starred;
  saveState();
  renderSidebar();
  renderHeader();
  showToast(conv.starred ? 'Starred for future overthinking.' : 'Removed from Starred.');
}

function renameConversation(id) {
  const conv = state.conversations.find(c => c.id === id);
  if (!conv) return;
  const next = prompt('Rename conversation:', conv.title);
  if (next && next.trim()) {
    conv.title = next.trim();
    saveState();
    renderSidebar();
    renderHeader();
  }
}

function deleteConversation(id) {
  state.conversations = state.conversations.filter(c => c.id !== id);
  if (state.activeConvId === id) {
    state.activeConvId = null;
    toggleArtifactPanel(false);
  }
  saveState();
  renderAll();
  showToast('Conversation discreetly forgotten.');
}

function sendQuickPrompt(text) {
  state.view = 'chat';
  switchView('chat');
  const input = document.getElementById('prompt-input');
  input.value = text;
  handleInputChange(input);
  sendMessage();
}

function setGeneratingUI(active) {
  state.isGenerating = active;
  document.getElementById('send-icon').classList.toggle('hidden', active);
  document.getElementById('stop-icon').classList.toggle('hidden', !active);
}

function handleSendOrStop() {
  if (state.isGenerating) {
    state.stopRequested = true;
    abortActiveLLMStream();
    showToast('Stopped mid-caveat.');
  } else {
    sendMessage();
  }
}

async function sendMessage() {
  const input = document.getElementById('prompt-input');
  const text = input.value.trim();
  if ((!text && state.pendingAttachments.length === 0) || state.isGenerating) return;

  const finalText = text || `Please analyze the attached file (${state.pendingAttachments[0].name}).`;
  const attachments = [...state.pendingAttachments];
  state.pendingAttachments = [];
  input.value = '';
  handleInputChange(input);
  renderAttachments();
  closeAllComposerPopovers();

  let conv = getActiveConversation();
  if (!conv) {
    const cleanTitle = finalText.replace(/^\/\w+\s*/, '');
    conv = {
      id: 'conv-' + Date.now(),
      title: cleanTitle.length > 36 ? cleanTitle.slice(0, 36).trim() + '…' : (cleanTitle || 'New Overthinking'),
      starred: false,
      projectId: state.activeProjectId,
      model: state.selectedModel,
      messages: []
    };
    state.conversations.unshift(conv);
    state.activeConvId = conv.id;
  }

  conv.messages.push({ role: 'user', content: finalText, attachments });
  saveState();
  renderSidebar();
  renderMessages();

  await streamAssistantReply(conv, finalText, attachments, null);
}

function getActiveLLMConfig() {
  const provider = state.llm?.provider || 'pollinations';
  const cfg = (state.llm?.configs && state.llm.configs[provider]) || {};
  const meta = LLM_PROVIDERS[provider] || LLM_PROVIDERS.pollinations;
  return {
    provider,
    model: cfg.model || meta.defaultModel,
    apiKey: cfg.apiKey || '',
    baseUrl: cfg.baseUrl || meta.defaultBaseUrl || ''
  };
}

async function streamAssistantReply(conv, promptText, attachments, targetAssistantIdx) {
  state.stopRequested = false;
  setGeneratingUI(true);

  const proj = state.projects.find(p => p.id === conv.projectId) || null;
  const useThinking = state.extendedOverthinking || state.selectedModel === 'opus-overthink' || promptText.trim().startsWith('/overthink');
  const llmConfig = getActiveLLMConfig();
  const providerMeta = LLM_PROVIDERS[llmConfig.provider] || LLM_PROVIDERS.demo;
  const startTime = performance.now();

  const newVersion = {
    model: state.selectedModel,
    realModelLabel: '',
    thinking: useThinking ? [] : null,
    thinkingSeconds: '…',
    isThinkingLive: useThinking,
    sources: state.webSearchEnabled ? buildFakeSources(extractTopic(promptText)) : [],
    content: '',
    artifactId: null,
    followups: [],
    isStreaming: true
  };

  if (targetAssistantIdx !== null && conv.messages[targetAssistantIdx]?.role === 'assistant') {
    const msg = conv.messages[targetAssistantIdx];
    msg.versions.push(newVersion);
    msg.activeVersion = msg.versions.length - 1;
  } else {
    conv.messages.push({ role: 'assistant', activeVersion: 0, versions: [newVersion] });
  }
  renderMessages();

  const canTryRealModel = llmConfig.provider !== 'demo' && (!providerMeta.requiresKey || Boolean(llmConfig.apiKey?.trim()));
  let usedRealModel = false;

  if (canTryRealModel) {
    try {
      let lastRender = 0;
      const result = await streamRealFreeLLM({
        conv,
        llmConfig,
        modelId: state.selectedModel,
        styleId: state.selectedStyle,
        extendedOverthinking: useThinking,
        project: proj,
        settings: state.settings,
        attachments: attachments || [],
        onWebLLMProgress: (rep) => {
          const pct = Math.round((rep.progress || 0) * 100);
          newVersion.thinking = [`[Local WebGPU ${pct}%] ${rep.text || 'Loading model weights into browser cache…'}`];
          newVersion.isThinkingLive = true;
          renderMessages();
        },
        onUpdate: (u) => {
          if (u.thinkingLines && u.thinkingLines.length > 0) {
            newVersion.thinking = u.thinkingLines;
            newVersion.isThinkingLive = u.isThinkingOpen;
          } else if (u.content && newVersion.isThinkingLive) {
            newVersion.isThinkingLive = false;
          }
          newVersion.content = u.content;
          const shortModel = (u.resolvedModel || llmConfig.model || '').split('/').pop().slice(0, 28);
          newVersion.realModelLabel = `${providerMeta.short}${shortModel ? ` (${shortModel})` : ''}`;
          const now = performance.now();
          if (now - lastRender > 45) {
            lastRender = now;
            renderMessages();
          }
        }
      });

      usedRealModel = true;
      const elapsed = ((performance.now() - startTime) / 1000).toFixed(1) + 's';
      newVersion.thinkingSeconds = elapsed;
      newVersion.isThinkingLive = false;
      if (result.thinkingLines && result.thinkingLines.length > 0) {
        newVersion.thinking = result.thinkingLines;
      } else {
        newVersion.thinking = null;
      }
      newVersion.content = result.content || newVersion.content;
      const shortModel = (result.resolvedModel || llmConfig.model || '').split('/').pop().slice(0, 28);
      newVersion.realModelLabel = `${providerMeta.short}${shortModel ? ` (${shortModel})` : ''}`;
      newVersion.followups = ['Actually, you’re wrong', 'Make it 40% more corporate', 'Build an interactive HTML widget for this'];

      if (result.generatedArtifact && !state.stopRequested) {
        const dynId = registerDynamicArtifact(result.generatedArtifact);
        state.dynamicArtifacts[dynId] = { id: dynId, ...result.generatedArtifact };
        newVersion.artifactId = dynId;
        openArtifact(dynId);
      }
    } catch (err) {
      if (state.stopRequested || err.name === 'AbortError') {
        usedRealModel = true;
        newVersion.isThinkingLive = false;
        newVersion.content = (newVersion.content || '') + (newVersion.content ? ' *[gracefully interrupted]*' : '*[gracefully interrupted]*');
      } else if (!state.llm.fallbackToDemo) {
        usedRealModel = true;
        newVersion.isThinkingLive = false;
        newVersion.thinking = null;
        newVersion.realModelLabel = `${providerMeta.short} · error`;
        newVersion.content = `**Connection hiccup with ${providerMeta.name}**\n\n> \`${err.message}\`\n\nClick the **${providerMeta.short}** badge in the top right to paste a free API key (OpenRouter / Gemini / Groq — $0, no card), switch to **Browser WebGPU (Local)**, or enable automatic offline fallback.`;
        showToast(`${providerMeta.short} unavailable — open AI Engine to switch.`);
      } else {
        showToast(`${providerMeta.short} busy (${err.message.slice(0, 48)}) — switched to Offline Parody.`);
      }
    }
  } else if (llmConfig.provider !== 'demo' && providerMeta.requiresKey && !llmConfig.apiKey?.trim()) {
    showToast(`Add your free ${providerMeta.short} key in the top-right AI Engine menu (using Offline Parody for now).`);
  }

  // Seamless Offline Parody Engine fallback (or when Demo mode selected)
  if (!usedRealModel) {
    const reply = generateFlaudeReply(promptText, {
      modelId: state.selectedModel,
      styleId: state.selectedStyle,
      webSearch: state.webSearchEnabled,
      attachments: attachments || [],
      project: proj,
      settings: state.settings
    });

    newVersion.thinking = useThinking ? [] : null;
    newVersion.thinkingSeconds = reply.thinkingSeconds;
    newVersion.isThinkingLive = useThinking;
    newVersion.sources = reply.sources || [];
    newVersion.followups = reply.followups || [];
    newVersion.realModelLabel = 'Offline Parody';
    renderMessages();

    if (useThinking && reply.thinking.length > 0) {
      for (const step of reply.thinking) {
        if (state.stopRequested) break;
        newVersion.thinking.push(step);
        renderMessages();
        await sleep(state.selectedModel === 'opus-overthink' ? 440 : 280);
      }
      newVersion.isThinkingLive = false;
      renderMessages();
    }

    const tokens = reply.content.split(/(\s+)/);
    const speed = (MODELS[state.selectedModel] || MODELS['sonnet-ish']).speedMs;
    for (let i = 0; i < tokens.length; i++) {
      if (state.stopRequested) {
        newVersion.content += ' *[gracefully interrupted]*';
        break;
      }
      newVersion.content += tokens[i];
      if (i % 3 === 0 || i === tokens.length - 1) renderMessages();
      await sleep(speed);
    }

    if (!state.stopRequested && reply.artifactId) {
      newVersion.artifactId = reply.artifactId;
      openArtifact(reply.artifactId);
    }
  }

  newVersion.isStreaming = false;
  const saidSorry = /absolutely right|apologiz|oversight/i.test(newVersion.content);
  bumpHumility(saidSorry, /\brust\b/i.test(newVersion.content));
  setGeneratingUI(false);
  saveState();
  renderMessages();
}

function startEditUserMessage(idx) {
  const conv = getActiveConversation();
  if (!conv || state.isGenerating) return;
  conv.messages[idx].isEditing = true;
  renderMessages();
}

function cancelEditUserMessage(idx) {
  const conv = getActiveConversation();
  if (!conv) return;
  conv.messages[idx].isEditing = false;
  renderMessages();
}

async function saveEditUserMessage(idx) {
  const conv = getActiveConversation();
  if (!conv) return;
  const box = document.getElementById(`edit-box-${idx}`);
  const val = box ? box.value.trim() : '';
  if (!val) return;
  conv.messages[idx].content = val;
  conv.messages[idx].isEditing = false;
  // Truncate messages after this edited prompt
  conv.messages.splice(idx + 1);
  renderMessages();
  await streamAssistantReply(conv, val, conv.messages[idx].attachments || [], null);
}

function switchVersion(idx, delta) {
  const conv = getActiveConversation();
  if (!conv || !conv.messages[idx]) return;
  const msg = conv.messages[idx];
  const next = msg.activeVersion + delta;
  if (next >= 0 && next < msg.versions.length) {
    msg.activeVersion = next;
    renderMessages();
    saveState();
  }
}

async function regenerateMessage(idx) {
  if (state.isGenerating) return;
  const conv = getActiveConversation();
  if (!conv) return;
  let userText = 'Try again with more poise.';
  let atts = [];
  for (let i = idx - 1; i >= 0; i--) {
    if (conv.messages[i].role === 'user') {
      userText = conv.messages[i].content;
      atts = conv.messages[i].attachments || [];
      break;
    }
  }
  await streamAssistantReply(conv, userText, atts, idx);
}

function copyMessage(idx) {
  const conv = getActiveConversation();
  if (!conv || !conv.messages[idx]) return;
  const msg = conv.messages[idx];
  const v = msg.versions[msg.activeVersion] || msg.versions[0];
  copyText(v.content, 'Copied! (Still recommend double-checking.)');
}

function rateMessage(dir) {
  if (dir === 'up') {
    showToast('Thanks! Feeding this directly into Flaude’s ego.');
  } else {
    bumpHumility(true);
    showToast('You’re absolutely right. Bringing shame to Flawthropic.');
  }
}

// ============================================================================
// Flawjects (Projects) & Flartifacts Gallery Views
// ============================================================================

function renderProjectsView() {
  const grid = document.getElementById('projects-grid');
  if (!grid) return;
  grid.innerHTML = state.projects.map(p => `
    <div class="rounded-2xl bg-[var(--card)] border border-[var(--card-border)] p-5 flex flex-col justify-between gap-4 hover:border-terracotta transition-colors">
      <div class="space-y-2.5">
        <div class="flex items-start justify-between gap-2">
          <h3 class="font-editorial text-xl font-normal">${escapeHtml(p.name)}</h3>
          <span class="text-xs font-code text-[var(--muted-foreground)] shrink-0">${p.capacityPct}% knowledge</span>
        </div>
        <p class="text-xs text-[var(--muted-foreground)] leading-relaxed">${escapeHtml(p.desc)}</p>
        <div class="p-2.5 rounded-xl bg-[var(--background)] border border-[var(--card-border)] text-xs">
          <div class="text-[var(--muted-foreground)] font-medium mb-0.5">Custom Instructions</div>
          <div class="leading-relaxed">${escapeHtml(p.instructions)}</div>
        </div>
        <div class="flex flex-wrap gap-1.5">
          ${(p.files || []).map(f => `<span class="px-2 py-0.5 rounded-md bg-[var(--secondary)] text-xs text-[var(--muted-foreground)]">📄 ${escapeHtml(f.name)}</span>`).join('')}
        </div>
      </div>
      <div class="flex items-center justify-between pt-2 border-t border-[var(--card-border)]">
        <button onclick="startNewChat('${p.id}')" class="px-3.5 py-1.5 rounded-xl bg-terracotta text-white text-xs font-medium">Start chat in Flawject</button>
        <button onclick="deleteProject('${p.id}')" class="text-xs text-[var(--muted-foreground)] hover:text-[var(--error)]">Remove</button>
      </div>
    </div>
  `).join('');
}

function openNewProjectModal() {
  document.getElementById('proj-name').value = '';
  document.getElementById('proj-desc').value = '';
  document.getElementById('proj-instr').value = '';
  openModal('project-modal');
}

function createNewProject() {
  const name = document.getElementById('proj-name').value.trim();
  const desc = document.getElementById('proj-desc').value.trim() || 'A deeply strategic workspace.';
  const instructions = document.getElementById('proj-instr').value.trim() || 'Always sound calm, articulate, and mildly overprepared.';
  if (!name) { showToast('Give your Flawject a name first!'); return; }
  const proj = {
    id: 'proj-' + Date.now(),
    name,
    desc,
    instructions,
    files: [{ name: 'project_manifesto.md', size: '1.2 KB' }],
    capacityPct: 6
  };
  state.projects.unshift(proj);
  saveState();
  closeModal('project-modal');
  renderSidebarStats();
  renderProjectsView();
  showToast(`Flawject "${name}" created!`);
}

function deleteProject(id) {
  state.projects = state.projects.filter(p => p.id !== id);
  saveState();
  renderSidebarStats();
  renderProjectsView();
  showToast('Flawject archived into the void.');
}

function renderArtifactsGallery() {
  const grid = document.getElementById('artifacts-gallery-grid');
  if (!grid) return;
  grid.innerHTML = Object.values(ARTIFACT_TEMPLATES).map(a => `
    <button type="button" onclick="openArtifact('${a.id}')" class="text-left rounded-2xl bg-[var(--card)] hover:bg-[var(--secondary)] border border-[var(--card-border)] hover:border-terracotta p-4 flex flex-col justify-between gap-3 transition-all group">
      <div class="space-y-1.5">
        <span class="inline-block px-2 py-0.5 rounded-md text-xs bg-[#D97757]/15 brand-terracotta font-medium">${escapeHtml(a.category)}</span>
        <h3 class="font-editorial text-lg font-normal group-hover:text-[#D97757] transition-colors">${escapeHtml(a.title)}</h3>
        <p class="text-xs text-[var(--muted-foreground)]">${escapeHtml(a.subtitle)}</p>
      </div>
      <div class="text-xs font-medium brand-terracotta">Launch interactive Flartifact →</div>
    </button>
  `).join('');
}

// ============================================================================
// Flartifact Panel, Download & Desktop Resizable Split Pane
// ============================================================================

function openArtifact(id) {
  const art = ARTIFACT_TEMPLATES[id];
  if (!art) return;
  stopArtifactTimers();
  state.activeArtifactId = id;
  state.artifactTab = 'preview';
  toggleArtifactPanel(true);
  renderArtifactPanel();
}

function toggleArtifactPanel(show) {
  const panel = document.getElementById('artifact-panel');
  const resizer = document.getElementById('split-resizer');
  if (show && state.activeArtifactId) {
    panel.classList.remove('hidden');
    panel.classList.add('flex');
    if (resizer) { resizer.classList.remove('hidden'); resizer.classList.add('lg:block'); }
  } else {
    stopArtifactTimers();
    panel.classList.add('hidden');
    panel.classList.remove('flex');
    if (resizer) { resizer.classList.add('hidden'); resizer.classList.remove('lg:block'); }
  }
}

function setArtifactTab(tab) {
  state.artifactTab = tab;
  renderArtifactPanel();
}

function renderArtifactPanel() {
  const art = ARTIFACT_TEMPLATES[state.activeArtifactId];
  if (!art) return;

  document.getElementById('artifact-title').textContent = art.title;
  document.getElementById('artifact-meta').textContent = art.subtitle;

  const activeCls = 'px-2.5 py-1 rounded-md font-medium bg-[var(--card)] text-[var(--foreground)] shadow-sm';
  const idleCls = 'px-2.5 py-1 rounded-md font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)]';
  document.getElementById('tab-preview').className = state.artifactTab === 'preview' ? activeCls : idleCls;
  document.getElementById('tab-code').className = state.artifactTab === 'code' ? activeCls : idleCls;

  const body = document.getElementById('artifact-body');
  if (state.artifactTab === 'preview') {
    body.innerHTML = art.renderPreview();
    if (typeof art.onMount === 'function') art.onMount();
  } else {
    stopArtifactTimers();
    body.innerHTML = `
      <div class="rounded-2xl bg-[var(--card)] border border-[var(--card-border)] overflow-hidden">
        <pre class="p-4 text-xs font-code overflow-x-auto leading-relaxed text-[var(--code-foreground)] m-0 whitespace-pre-wrap">${escapeHtml(art.source)}</pre>
      </div>
    `;
  }
}

function copyActiveArtifact() {
  const art = ARTIFACT_TEMPLATES[state.activeArtifactId];
  if (art) copyText(art.source, 'Flartifact source copied!');
}

function downloadActiveArtifact() {
  const art = ARTIFACT_TEMPLATES[state.activeArtifactId];
  if (!art) return;
  const blob = new Blob([art.source], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = art.filename || 'flartifact.txt';
  a.click();
  URL.revokeObjectURL(a.href);
  showToast(`Downloaded ${a.download}`);
}

// ============================================================================
// Modals, Search Palette, Settings Dials & Sidebar Toggles
// ============================================================================

function openModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove('hidden');
  el.classList.add('flex');
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.add('hidden');
  el.classList.remove('flex');
}

function openSearchModal() {
  openModal('search-modal');
  const inp = document.getElementById('search-modal-input');
  inp.value = '';
  renderSearchResults('');
  setTimeout(() => inp.focus(), 40);
}

function renderSearchResults(query) {
  const q = query.trim().toLowerCase();
  const box = document.getElementById('search-results');
  const items = [];

  state.conversations.forEach(c => {
    if (!q || c.title.toLowerCase().includes(q)) {
      items.push({ kind: 'Chat', title: c.title, action: () => { closeModal('search-modal'); selectConversation(c.id); } });
    }
  });
  Object.values(ARTIFACT_TEMPLATES).forEach(a => {
    if (!q || a.title.toLowerCase().includes(q) || a.category.toLowerCase().includes(q)) {
      items.push({ kind: 'Flartifact', title: a.title, action: () => { closeModal('search-modal'); openArtifact(a.id); } });
    }
  });
  state.projects.forEach(p => {
    if (!q || p.name.toLowerCase().includes(q)) {
      items.push({ kind: 'Flawject', title: p.name, action: () => { closeModal('search-modal'); startNewChat(p.id); } });
    }
  });

  if (items.length === 0) {
    box.innerHTML = `<div class="p-6 text-center text-xs text-[var(--muted-foreground)]">No matches found — though Flaude is happy to hallucinate one.</div>`;
    return;
  }

  box.innerHTML = '';
  items.slice(0, 12).forEach(item => {
    const btn = document.createElement('button');
    btn.className = 'w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl hover:bg-[var(--secondary)] text-left text-xs transition-colors';
    btn.innerHTML = `<span class="truncate font-medium">${escapeHtml(item.title)}</span><span class="px-1.5 py-0.5 rounded bg-[var(--background)] border border-[var(--card-border)] text-[var(--muted-foreground)] shrink-0">${item.kind}</span>`;
    btn.onclick = item.action;
    box.appendChild(btn);
  });
}

function openSettingsModal() {
  document.getElementById('set-name').value = state.settings.userName || 'Human';
  document.getElementById('set-role').value = state.settings.role || '';
  document.getElementById('set-instructions').value = state.settings.customInstructions || '';
  document.getElementById('dial-sycophancy').value = state.settings.sycophancy;
  document.getElementById('dial-caveats').value = state.settings.caveats;
  document.getElementById('dial-rust').value = state.settings.rustUrge;
  previewDials();
  openModal('settings-modal');
}

function previewDials() {
  document.getElementById('dial-sycophancy-val').textContent = document.getElementById('dial-sycophancy').value + '%';
  document.getElementById('dial-caveats-val').textContent = document.getElementById('dial-caveats').value + '%';
  document.getElementById('dial-rust-val').textContent = document.getElementById('dial-rust').value + '%';
}

function saveSettings() {
  state.settings.userName = document.getElementById('set-name').value.trim() || 'Human';
  state.settings.role = document.getElementById('set-role').value.trim();
  state.settings.customInstructions = document.getElementById('set-instructions').value.trim();
  state.settings.sycophancy = Number(document.getElementById('dial-sycophancy').value);
  state.settings.caveats = Number(document.getElementById('dial-caveats').value);
  state.settings.rustUrge = Number(document.getElementById('dial-rust').value);
  saveState();
  closeModal('settings-modal');
  renderAll();
  showToast(`Preferences saved, ${state.settings.userName}! Flaude has recalibrated.`);
}

function openPricingModal() { openModal('pricing-modal'); }
function openShortcutsModal() { openModal('shortcuts-modal'); }

function openUsageModal() {
  const body = document.getElementById('usage-stats-body');
  body.innerHTML = `
    <div class="p-3 rounded-xl bg-[var(--background)] border border-[var(--card-border)]"><div class="text-[var(--muted-foreground)]">Apologies Issued</div><div class="font-editorial text-2xl brand-terracotta mt-0.5">${state.apologyCount}</div></div>
    <div class="p-3 rounded-xl bg-[var(--background)] border border-[var(--card-border)]"><div class="text-[var(--muted-foreground)]">Caveats Deployed</div><div class="font-editorial text-2xl mt-0.5">${state.caveatCount}</div></div>
    <div class="p-3 rounded-xl bg-[var(--background)] border border-[var(--card-border)]"><div class="text-[var(--muted-foreground)]">Rust Rewrites Pitched</div><div class="font-editorial text-2xl mt-0.5">${state.rustCount}</div></div>
    <div class="p-3 rounded-xl bg-[var(--background)] border border-[var(--card-border)]"><div class="text-[var(--muted-foreground)]">Humility Remaining</div><div class="font-editorial text-2xl mt-0.5">${100 - state.humilityPct}%</div></div>
  `;
  openModal('usage-modal');
}

function setBilling(mode) {
  state.billing = mode;
  const mBtn = document.getElementById('bill-monthly');
  const aBtn = document.getElementById('bill-annual');
  const on = 'px-3 py-1.5 rounded-lg font-medium bg-[var(--secondary)] border border-[var(--border)]';
  const off = 'px-3 py-1.5 rounded-lg font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)]';
  mBtn.className = mode === 'monthly' ? on : off;
  aBtn.className = mode === 'annual' ? on : off;
  if (mode === 'annual') showToast('Annual billing selected: proudly saving $0.00/year.');
}

function selectPlan(planName) {
  state.plan = planName + ' (Complimentary)';
  saveState();
  renderSidebarStats();
  closeModal('pricing-modal');
  showToast(`Card declined out of respect for your savings. Upgraded to ${planName} for free.`);
}

function toggleProfileMenu(force) {
  const el = document.getElementById('profile-popover');
  if (typeof force === 'boolean') el.classList.toggle('hidden', !force);
  else el.classList.toggle('hidden');
}

function toggleMobileSidebar(open) {
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  sidebar.classList.toggle('-translate-x-full', !open);
  backdrop.classList.toggle('hidden', !open);
}

function toggleSidebar() {
  if (window.innerWidth < 768) {
    const isClosed = document.getElementById('sidebar').classList.contains('-translate-x-full');
    toggleMobileSidebar(isClosed);
  } else {
    state.sidebarCollapsed = !state.sidebarCollapsed;
    document.getElementById('sidebar').classList.toggle('md:hidden', state.sidebarCollapsed);
    document.getElementById('desktop-expand-btn').classList.toggle('hidden', !state.sidebarCollapsed);
  }
}

// ============================================================================
// Drag & Drop, Split-Pane Resizing & Global Shortcuts
// ============================================================================

function setupDragAndDrop() {
  const shell = document.getElementById('composer-shell');
  if (!shell) return;
  ['dragenter', 'dragover'].forEach(evt => {
    shell.addEventListener(evt, e => { e.preventDefault(); shell.classList.add('drag-over'); });
  });
  ['dragleave', 'drop'].forEach(evt => {
    shell.addEventListener(evt, e => { e.preventDefault(); shell.classList.remove('drag-over'); });
  });
  shell.addEventListener('drop', e => {
    const files = e.dataTransfer?.files;
    if (files && files.length > 0) ingestRealFile(files[0]);
  });

  // Support pasting screenshots/images directly into composer (Ctrl/Cmd+V)
  const inp = document.getElementById('prompt-input');
  if (inp) {
    inp.addEventListener('paste', e => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type && item.type.startsWith('image/')) {
          const blob = item.getAsFile();
          if (blob) {
            e.preventDefault();
            ingestRealFile(blob);
            break;
          }
        }
      }
    });
  }
}

function setupSplitResizer() {
  const resizer = document.getElementById('split-resizer');
  const panel = document.getElementById('artifact-panel');
  if (!resizer || !panel) return;
  let dragging = false;

  resizer.addEventListener('mousedown', () => {
    dragging = true;
    resizer.classList.add('dragging');
    document.body.style.cursor = 'col-resize';
  });
  window.addEventListener('mousemove', e => {
    if (!dragging) return;
    const width = Math.min(720, Math.max(320, window.innerWidth - e.clientX));
    panel.style.width = width + 'px';
  });
  window.addEventListener('mouseup', () => {
    if (!dragging) return;
    dragging = false;
    resizer.classList.remove('dragging');
    document.body.style.cursor = '';
  });
}

document.addEventListener('click', (e) => {
  if (!e.target.closest('#composer-unit')) closeAllComposerPopovers();
  if (!e.target.closest('#profile-popover') && !e.target.closest('#profile-menu-btn')) {
    document.getElementById('profile-popover')?.classList.add('hidden');
  }
});

// ============================================================================
// Free AI Engine Modal Controller
// ============================================================================

let _modalDraftProvider = 'pollinations';
let _modalDraftConfigs = {};

function renderLLMStatusPill() {
  const dot = document.getElementById('llm-status-dot');
  const lbl = document.getElementById('llm-status-label');
  if (!dot || !lbl) return;

  const cfg = getActiveLLMConfig();
  const meta = LLM_PROVIDERS[cfg.provider] || LLM_PROVIDERS.demo;
  const needsKey = meta.requiresKey && !cfg.apiKey?.trim();

  if (cfg.provider === 'demo') {
    dot.className = 'w-2 h-2 rounded-full bg-[#D97757] shrink-0';
    lbl.textContent = 'Offline Parody';
  } else if (needsKey) {
    dot.className = 'w-2 h-2 rounded-full bg-[var(--warning)] shrink-0';
    lbl.textContent = `${meta.short} (Add Key)`;
  } else {
    dot.className = 'w-2 h-2 rounded-full bg-[var(--success)] shrink-0';
    lbl.textContent = meta.short;
  }
}

function openLLMModal() {
  _modalDraftProvider = state.llm.provider || 'pollinations';
  _modalDraftConfigs = JSON.parse(JSON.stringify(state.llm.configs || {}));
  document.getElementById('llm-fallback-check').checked = state.llm.fallbackToDemo !== false;
  document.getElementById('llm-test-result').textContent = '';
  renderLLMModalBody();
  openModal('llm-modal');
}

function stashCurrentLLMInputs() {
  const meta = LLM_PROVIDERS[_modalDraftProvider];
  if (!meta) return;
  const cur = _modalDraftConfigs[_modalDraftProvider] || {};
  const keyInp = document.getElementById('llm-apikey-input');
  const baseInp = document.getElementById('llm-baseurl-input');
  const customModel = document.getElementById('llm-model-custom')?.value.trim();
  const selModel = document.getElementById('llm-model-select')?.value;

  if (keyInp && !document.getElementById('llm-apikey-wrap').classList.contains('hidden')) {
    cur.apiKey = keyInp.value.trim();
  }
  if (baseInp && !document.getElementById('llm-baseurl-wrap').classList.contains('hidden')) {
    cur.baseUrl = baseInp.value.trim();
  }
  if (!document.getElementById('llm-model-wrap').classList.contains('hidden')) {
    cur.model = customModel || selModel || meta.defaultModel;
  }
  _modalDraftConfigs[_modalDraftProvider] = cur;
}

function selectLLMProvider(id) {
  stashCurrentLLMInputs();
  _modalDraftProvider = id;
  document.getElementById('llm-test-result').textContent = '';
  renderLLMModalBody();
}

function renderLLMModalBody() {
  const grid = document.getElementById('llm-provider-grid');
  grid.innerHTML = Object.values(LLM_PROVIDERS).map(p => {
    const active = p.id === _modalDraftProvider;
    return `
      <button type="button" onclick="selectLLMProvider('${p.id}')" class="text-left p-2.5 rounded-xl border transition-all ${active ? 'bg-[var(--background)] border-terracotta shadow-sm' : 'bg-[var(--background)]/50 hover:bg-[var(--secondary)] border-[var(--card-border)]'}">
        <div class="flex items-center justify-between gap-2">
          <span class="font-semibold text-xs truncate">${escapeHtml(p.name)}</span>
          <span class="px-1.5 py-0.5 rounded text-[11px] shrink-0 ${active ? 'bg-[#D97757]/15 brand-terracotta font-medium' : 'bg-[var(--secondary)] text-[var(--muted-foreground)]'}">${escapeHtml(p.badge)}</span>
        </div>
      </button>
    `;
  }).join('');

  const meta = LLM_PROVIDERS[_modalDraftProvider] || LLM_PROVIDERS.pollinations;
  const cur = _modalDraftConfigs[_modalDraftProvider] || { model: meta.defaultModel, apiKey: '', baseUrl: meta.defaultBaseUrl || '' };

  document.getElementById('llm-cfg-title').textContent = meta.name;
  document.getElementById('llm-cfg-desc').textContent = meta.desc;

  const keyLink = document.getElementById('llm-key-link');
  if (meta.keyUrl) {
    keyLink.href = meta.keyUrl;
    keyLink.textContent = meta.requiresKey ? 'Get Free Key →' : 'Optional Key →';
    keyLink.classList.remove('hidden');
  } else {
    keyLink.classList.add('hidden');
  }

  // Base URL (Custom/Ollama)
  const baseWrap = document.getElementById('llm-baseurl-wrap');
  const baseInp = document.getElementById('llm-baseurl-input');
  if (meta.id === 'custom') {
    baseWrap.classList.remove('hidden');
    baseInp.value = cur.baseUrl || meta.defaultBaseUrl || 'http://localhost:11434/v1';
  } else {
    baseWrap.classList.add('hidden');
  }

  // API Key field (shown for keyed providers + optional for pollinations & custom)
  const keyWrap = document.getElementById('llm-apikey-wrap');
  const keyInp = document.getElementById('llm-apikey-input');
  const keyHint = document.getElementById('llm-apikey-hint');
  if (['openrouter', 'gemini', 'groq', 'pollinations', 'custom'].includes(meta.id)) {
    keyWrap.classList.remove('hidden');
    keyInp.value = cur.apiKey || '';
    keyInp.placeholder = meta.keyPlaceholder || (meta.id === 'pollinations' ? 'Optional free pk_ key from enter.pollinations.ai' : 'Optional API key');
    keyHint.textContent = meta.requiresKey ? '(free, no credit card — stored only in your browser)' : '(optional — works without a key)';
  } else {
    keyWrap.classList.add('hidden');
  }

  // Model selector
  const modelWrap = document.getElementById('llm-model-wrap');
  const sel = document.getElementById('llm-model-select');
  const customInp = document.getElementById('llm-model-custom');
  const refreshBtn = document.getElementById('llm-refresh-models-btn');

  if (meta.id === 'demo') {
    modelWrap.classList.add('hidden');
  } else {
    modelWrap.classList.remove('hidden');
    refreshBtn.classList.toggle('hidden', !['openrouter', 'groq'].includes(meta.id));
    populateModelSelect(meta.models, cur.model || meta.defaultModel);
    const inList = meta.models.some(m => m.id === cur.model);
    customInp.value = inList ? '' : (cur.model || '');
  }

  // WebGPU section
  const wgWrap = document.getElementById('llm-webgpu-wrap');
  const wgBadge = document.getElementById('webgpu-support-badge');
  if (meta.id === 'webllm') {
    wgWrap.classList.remove('hidden');
    if (navigator.gpu) {
      wgBadge.textContent = _webllmLoadedModel ? `✓ Loaded in GPU: ${_webllmLoadedModel}` : '✓ WebGPU detected! Model downloads once and caches locally.';
    } else {
      wgBadge.textContent = '⚠ WebGPU unavailable in this browser — try Chrome/Edge desktop or OpenRouter Free.';
    }
  } else {
    wgWrap.classList.add('hidden');
  }

  document.getElementById('llm-test-row').classList.toggle('hidden', meta.id === 'demo');
}

function populateModelSelect(modelsList, selectedId) {
  const sel = document.getElementById('llm-model-select');
  sel.innerHTML = modelsList.map(m => `<option value="${escapeHtml(m.id)}" ${m.id === selectedId ? 'selected' : ''}>${escapeHtml(m.label)}</option>`).join('');
}

function onLLMModelSelectChange(val) {
  document.getElementById('llm-model-custom').value = '';
  const cur = _modalDraftConfigs[_modalDraftProvider] || {};
  cur.model = val;
  _modalDraftConfigs[_modalDraftProvider] = cur;
}

async function refreshProviderModels() {
  stashCurrentLLMInputs();
  const btn = document.getElementById('llm-refresh-models-btn');
  const orig = btn.textContent;
  btn.textContent = 'Fetching…';
  try {
    const cur = _modalDraftConfigs[_modalDraftProvider] || {};
    const list = await fetchLiveFreeModels(_modalDraftProvider, cur.apiKey);
    if (list.length > 0) {
      LLM_PROVIDERS[_modalDraftProvider].models = list;
      populateModelSelect(list, cur.model || list[0].id);
      showToast(`Loaded ${list.length} live free models!`);
    }
  } catch (err) {
    showToast(`Could not fetch models: ${err.message}`);
  } finally {
    btn.textContent = orig;
  }
}

async function preloadWebLLMFromModal() {
  stashCurrentLLMInputs();
  const model = _modalDraftConfigs.webllm?.model || LLM_PROVIDERS.webllm.defaultModel;
  const wrap = document.getElementById('webgpu-progress-wrap');
  const bar = document.getElementById('webgpu-progress-bar');
  const txt = document.getElementById('webgpu-progress-text');
  const btn = document.getElementById('webgpu-load-btn');

  wrap.classList.remove('hidden');
  btn.disabled = true;
  btn.textContent = 'Downloading…';
  try {
    await loadWebLLMModel(model, (rep) => {
      const pct = Math.max(2, Math.min(100, Math.round((rep.progress || 0) * 100)));
      bar.style.width = pct + '%';
      txt.textContent = rep.text || `Loading ${pct}%…`;
    });
    bar.style.width = '100%';
    txt.textContent = `Ready! ${model} is cached in browser GPU.`;
    document.getElementById('webgpu-support-badge').textContent = `✓ Loaded in GPU: ${model}`;
    showToast('Local WebGPU model loaded and ready!');
  } catch (err) {
    txt.textContent = `Error: ${err.message}`;
    showToast(err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Load Model in Browser GPU';
  }
}

async function runLLMConnectionTest() {
  stashCurrentLLMInputs();
  const resEl = document.getElementById('llm-test-result');
  const btn = document.getElementById('llm-test-btn');
  const meta = LLM_PROVIDERS[_modalDraftProvider];
  const cur = _modalDraftConfigs[_modalDraftProvider] || {};

  btn.disabled = true;
  resEl.textContent = 'Testing live connection…';
  resEl.className = 'text-xs text-[var(--muted-foreground)] truncate max-w-sm';

  try {
    const out = await testLLMConnection({
      provider: _modalDraftProvider,
      model: cur.model || meta.defaultModel,
      apiKey: cur.apiKey || '',
      baseUrl: cur.baseUrl || meta.defaultBaseUrl || ''
    });
    resEl.textContent = `✓ Connected in ${out.ms}ms (${out.model})`;
    resEl.className = 'text-xs text-[var(--success)] font-medium truncate max-w-sm';
    showToast(`Live connection verified in ${out.ms}ms!`);
  } catch (err) {
    resEl.textContent = `✕ ${err.message}`;
    resEl.className = 'text-xs text-[var(--error)] truncate max-w-sm';
  } finally {
    btn.disabled = false;
  }
}

function saveLLMConfig() {
  stashCurrentLLMInputs();
  state.llm.provider = _modalDraftProvider;
  state.llm.configs = _modalDraftConfigs;
  state.llm.fallbackToDemo = document.getElementById('llm-fallback-check').checked;
  saveState();
  closeModal('llm-modal');
  renderLLMStatusPill();
  if (state.view === 'code' && typeof renderFlaudeCode === 'function') renderFlaudeCode();
  const meta = LLM_PROVIDERS[state.llm.provider];
  showToast(`AI Engine set to ${meta.name}!`);
}

document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    openSearchModal();
  } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'n') {
    e.preventDefault();
    startNewChat();
  } else if (e.key === 'Escape') {
    closeAllComposerPopovers();
    ['search-modal', 'settings-modal', 'pricing-modal', 'project-modal', 'usage-modal', 'shortcuts-modal', 'llm-modal', 'image-lightbox'].forEach(closeModal);
  }
});

// ============================================================================
// Boot
// ============================================================================
initTheme();
setupDragAndDrop();
setupSplitResizer();
renderAll();

