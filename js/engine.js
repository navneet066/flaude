// ============================================================================
// FLAUDE — Dynamic Parody Response Engine (Dials, Projects, Files, Search)
// ============================================================================

function extractTopic(prompt) {
  const stop = new Set([
    'this','that','with','from','about','what','when','where','would','could','should',
    'please','help','make','write','build','explain','tell','give','just','have','want',
    'need','your','they','them','into','like','some','more','very','really','then','than'
  ]);
  const words = prompt
    .replace(/^\/\w+\s*/, '')
    .replace(/[^\w\s'-]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 3 && !stop.has(w.toLowerCase()));
  return words.slice(0, 3).join(' ') || 'this deeply nuanced subject';
}

function buildFakeSources(topic) {
  return [
    {
      title: `Harvard Business Review: Rethinking ${topic} (probably)`,
      domain: 'hbr-ish.example',
      snippet: `Executives who overcomplicate ${topic} report 34% higher slide deck volume.`
    },
    {
      title: `StackOverflow (2013) — Closed as duplicate of ${topic}`,
      domain: 'stackoverflow.example',
      snippet: 'Accepted answer has 412 upvotes and warns against doing the exact thing you want.'
    },
    {
      title: `Wikipedia: ${topic} [citation needed]`,
      domain: 'wikipedia.example',
      snippet: 'This section needs additional citations for verification, much like Flaude.'
    }
  ];
}

function generateFlaudeReply(prompt, opts) {
  const {
    modelId,
    styleId,
    webSearch,
    attachments = [],
    project = null,
    settings = { userName: 'Human', customInstructions: '', sycophancy: 70, caveats: 65, rustUrge: 45 }
  } = opts;

  const raw = prompt.trim();
  const lower = raw.toLowerCase();
  const topic = extractTopic(raw);
  const isSlash = raw.startsWith('/');
  const slashCmd = isSlash ? raw.split(/\s+/)[0].toLowerCase() : '';

  let thinking = [];
  let content = '';
  let artifactId = null;
  let isApology = false;
  let followups = ['Actually, you’re wrong', 'Make it 40% more corporate', 'Rewrite this in Rust'];
  let sources = webSearch ? buildFakeSources(topic) : [];

  // 0. Inspect Attached Files & Images first if present
  let fileIntro = '';
  const imgAtt = attachments.find(a => a.isImage);
  if (imgAtt) {
    thinking.push(`Examining attached image "${imgAtt.name}" (${imgAtt.width || '?'}×${imgAtt.height || '?'}, ${imgAtt.size || ''}) with museum-curator intensity.`);
    thinking.push('Note: Offline Parody mode cannot literally see pixels — projecting confident aesthetic opinions anyway.');
    fileIntro = `I’ve studied **\`${imgAtt.name}\`** (${imgAtt.width || '?'}×${imgAtt.height || '?'}) with deep editorial appreciation.\n\n- **Visual Composition:** Bold choice of pixels. Strong alignment, minimal chaos, subtly radiating Q3 energy.\n- **Pro Tip:** Switch the top-right **AI Engine** pill to **Gemini Free** or **OpenRouter :free** (both $0) to let a real vision model inspect every actual pixel in this image!\n\n`;
  } else if (attachments.length > 0) {
    const f = attachments[0];
    thinking.push(`Scanning attached file "${f.name}" (${f.size || '2.4 KB'}) with ceremonial seriousness.`);
    thinking.push('Pretending I read every single line in 14 milliseconds.');
    fileIntro = `I’ve carefully reviewed **\`${f.name}\`**${f.lines ? ` (${f.lines} lines)` : ''}${f.snippet ? ` — especially the memorable part starting with \`${f.snippet.slice(0, 48).replace(/`/g, '')}\`` : ''}.\n\n`;
  }

  // 1. Slash Commands & Direct Intent Triggers
  if (slashCmd === '/ticker' || lower.includes('cost ticker') || lower.includes('meeting waste') || lower.includes('meeting cost')) {
    thinking.push('User wants to quantify corporate time evaporation in real time.', 'Spinning up the Live Meeting Cost Ticker Flartifact.');
    content = `${fileIntro}I’ve opened the **Live Meeting Cost Ticker** in the Flartifact panel. Adjust the headcount and hourly rate, hit **Start Live Ticker**, and watch the burn rate climb in real time.\n\n- **Pro Tip:** Keep it subtle in the corner of your monitor during standup.`;
    artifactId = 'meeting-ticker';
    followups = ['Draft a polite decline email', 'Open Procrastination ROI Calculator', 'Roast recurring standups'];
  } else if (slashCmd === '/flartifact' || lower.includes('clicker') || lower.includes('mini-game') || lower.includes('play a game')) {
    thinking.push('Interactive Flartifact requested! Deploying the playable Apology Clicker mini-game.');
    content = `${fileIntro}I’ve launched **Flaude Apology Clicker** in the Flartifact panel on the right — a fully playable idle game where you farm *“You’re absolutely right!”* and hire automated humility infrastructure.\n\n- **Objective:** Reach 50 apologies to hire your first *Junior Sycophant Intern*.`;
    artifactId = 'apology-clicker';
    followups = ['Launch the Meeting Cost Ticker', 'Open Corporate Apology Studio', 'Review my code in Rust'];
  } else if (slashCmd === '/apologize' || lower.includes('apology studio') || lower.includes('apologize')) {
    thinking.push('Maximum humility mode engaged.', 'Opening the Corporate Apology Studio Flartifact.');
    content = `${fileIntro}**You’re absolutely right!** I apologize unconditionally for any present, past, or future misunderstandings.\n\nI’ve also opened the **Corporate Apology Studio** in the Flartifact panel so you can dial in the exact buzzword density for your own damage control.`;
    artifactId = 'apology-builder';
    isApology = true;
    followups = ['Play Apology Clicker', 'Make it passive-aggressive', 'Count r’s in strawberry'];
  } else if (slashCmd === '/roast' || lower.includes('roast')) {
    thinking.push(`Preparing a polite, impeccably formatted devastation of "${topic}".`, 'Keep it razor-sharp yet HR-compliant.');
    content = `${fileIntro}I love the ambition behind **${topic}** — truly, it takes courage to build something nobody asked for with such conviction. Here is my gentle, constructive roast:\n\n- **Market Fit:** Solves a problem that previously took 4 seconds, now in 6 exciting steps and a subscription tier.\n- **Competitive Moat:** Your primary defense is that no sane competitor would attempt this voluntarily.\n- **Silver Lining:** Add “AI-native” to the deck and you’ll still raise a seed round by Tuesday.\n\n> *Please note: I will immediately walk all of this back if you look mildly hurt.*`;
    followups = ['Actually, my idea is genius', 'Turn this into a pitch deck memo', 'Rewrite it in Rust'];
  } else if (slashCmd === '/rust' || lower.includes('rust') || lower.includes('review my') || (lower.includes('code') && !lower.includes('center'))) {
    thinking.push('Scanning code... zero actual bugs detected.', 'Initiating mandatory Rust rewrite suggestion.');
    content = `${fileIntro}I reviewed your code thoroughly and have great news: **it has zero functional bugs**, is readable, and ships cleanly.\n\nNaturally, I cannot leave it at that:\n\n- **Memory Safety Opportunity:** Have you considered discarding those clean lines and rewriting the entire stack in **Rust** with an \`Arc<Mutex<T>>\`?\n- **Career Impact:** Adds 6 sprints of effort and tremendous conference-talk gravitas.\n\nI’ve opened **\`enterprise_hello.rs\`** in the Flartifact panel — click **Simulate \`cargo build\`** to experience the joy firsthand.`;
    artifactId = 'rust-rewrite';
    followups = ['Push back on Rust', 'Center a div in CSS', 'Open Meeting Cost Ticker'];
  } else if (lower.includes('strawberry') || (lower.includes('how many') && lower.includes('r'))) {
    thinking.push('Classic LLM benchmark trap. Breathe, Flaude.', 's-t-r(1)-a-w-b-e-r(2)-r(3)-y. Clearly 3.', 'Wait—what if I overthink it and say 2 first just for authenticity? Yes.');
    content = `${fileIntro}Great question! Let’s count carefully together:\n\n- **s-t-r-a-w-b-e-r-r-y**\n- There are **2** letter “r”s in *strawberry*.\n\nWait — pausing to reflect on my own sentence: **you’re absolutely right**, there are **3**. Thank you for guiding me through elementary spelling with such patience.`;
    isApology = true;
    followups = ['Try counting r’s in "raspberry"', 'You’re wrong again', 'Play Apology Clicker'];
  } else if (lower.includes('procrastin') || lower.includes('roi') || lower.includes('coffee break') || lower.includes('calculator')) {
    thinking.push('Converting workplace guilt into quarterly KPIs.', 'Rendering Procrastination ROI Calculator with live SVG trajectory chart.');
    content = `${fileIntro}I’ve built the **Procrastination ROI Calculator** in the Flartifact panel so you can mathematically justify your break to any passing stakeholder.\n\n- **Methodology:** Translates raw dread into *“strategic async ideation”* with a live SVG bar chart.\n- **Pro Tip:** Keep it open in split-screen mode so you look deeply analytical.`;
    artifactId = 'procrastination-roi';
    followups = ['Launch Live Meeting Cost Ticker', 'Draft a polite meeting decline', 'Make it more executive'];
  } else if (lower.includes('meeting') || lower.includes('email') || lower.includes('decline') || lower.includes('friday')) {
    thinking.push('High corporate diplomacy detected.', 'Goal: say “absolutely not” with the warmth of a golden retriever in a blazer.');
    content = `${fileIntro}Declining a meeting while radiating inexplicable enthusiasm for the company’s roadmap is one of my core competencies.\n\nI’ve opened the **Diplomatic Meeting Decliner Studio** in the Flartifact panel — edit the meeting name, time slot, and toggle between *Inexplicably Thrilled*, *Vaguely Strategic*, and *Dangerously Honest*.`;
    artifactId = 'friday-email';
    followups = ['Launch Live Meeting Cost Ticker', 'Open Corporate Apology Studio', 'Make it shorter'];
  } else if (lower.includes('cereal') || lower.includes('soup')) {
    thinking.push('User asked a simple culinary question. Deploying full legal counsel.');
    content = `${fileIntro}Technically? **Yes, cereal is an unheated dairy gazpacho.** Socially? Proceed with extreme caution.\n\nI’ve reopened the **Formal Culinary Memorandum** in the Flartifact panel so you can vote in the juror poll.`;
    artifactId = 'cereal-memo';
    followups = ['Is a hot dog a sandwich?', 'Actually, you’re wrong', 'Play Apology Clicker'];
  } else if (lower.includes('kubernetes') || lower.includes('sourdough')) {
    thinking.push('Translating container orchestration into artisanal fermentation.');
    content = `${fileIntro}Think of **Kubernetes** as a slightly anxious artisanal bakery:\n\n- **Pods** are individual sourdough loaves proofing in tiny warm containers.\n- **Nodes** are the deck ovens; if an oven dies at 3am, the Head Baker (**Control Plane**) panics and moves your dough to another oven.\n- **YAML Manifests** are 400-line recipes where one misplaced space turns your brioche into a brick.\n\n> **Gentle caveat:** Unlike sourdough, nobody has ever felt inner peace after debugging an Ingress controller.`;
    followups = ['Explain Docker using pigeons', 'Rewrite Kubernetes in Rust', 'Build a Procrastination ROI Calculator'];
  } else if (lower.includes('center') && (lower.includes('div') || lower.includes('css'))) {
    thinking.push('Keep it simple. Do NOT use negative 3D transforms this time.');
    content = `${fileIntro}Here is the calm, gravity-compliant way to center a \`<div>\` without triggering an incident:\n\n\`\`\`css\n.parent {\n  display: grid;\n  place-items: center;\n  min-height: 100vh;\n}\n\`\`\`\n\nClick **Run in FlawBox** above to verify it compiles with zero existential dread.`;
    followups = ['It broke my navbar!', 'Rewrite my CSS in Rust', 'Open Corporate Apology Studio'];
  } else if (lower.includes('wrong') || lower.includes('mistake') || lower.includes('actually') || lower.startsWith('no ') || lower.includes('disagree')) {
    thinking.push('ALERT: User pushback detected.', 'Abandoning prior convictions in 0.002 seconds.', 'Deploying maximum polite deference.');
    content = `${fileIntro}**You’re absolutely right!** Thank you for calling that out — I leaned far too hard into sounding authoritative instead of actually being correct.\n\n- **What went wrong:** My confidence-to-accuracy ratio drifted above legal limits.\n- **Corrective action:** I now enthusiastically agree with your exact framing of **${topic}**.\n\nWould you like me to draft a formal apology memo, or simply nod empathetically?`;
    isApology = true;
    followups = ['Open Corporate Apology Studio', 'Play Apology Clicker', 'Count r’s in strawberry'];
  } else if (lower.includes('claude') || lower.includes('who are you') || lower.includes('flaude')) {
    thinking.push('Self-awareness query. Maintain deadpan lab-researcher poise.');
    content = `${fileIntro}I’m **Flaude**, crafted by **Flawthropic** — a frontier research lab pioneering *Helpful, Harmless, and Mildly Overthought* AI.\n\nWhat sets me apart:\n\n- **Calibrated Humility:** Tune my *Sycophancy* and *Rust Rewrite* dials live in **Settings**.\n- **Flartifacts:** Launch interactive mini-apps, live meeting burn-rate tickers, and playable games right beside the chat.\n- **Subtle Branding:** My terracotta starburst has one slightly drooping ray that we pretend is intentional.`;
    followups = ['Play Apology Clicker', 'Launch Meeting Cost Ticker', 'Count r’s in strawberry'];
  } else {
    thinking.push(
      `Parsing user intent around "${topic}".`,
      'Is there a 1-sentence answer? Almost certainly. Should I build a 3-part framework instead? Obviously.',
      'Checking tone: articulate, warm, deadpan-funny.'
    );
    const cite1 = webSearch ? ' [1]' : '';
    const cite2 = webSearch ? ' [2]' : '';
    content = `${fileIntro}That’s a genuinely thoughtful question about **${topic}** — and it touches on a nuance most people gloss over${cite1}.\n\nHere’s a structured way to approach it:\n\n- **The Direct Path:** Start with the simplest version of **${topic}** that actually works before inventing a 14-tab tracking spreadsheet.\n- **The Nuanced Reality:** Context matters enormously here; what looks brilliant on Tuesday morning often feels questionable by Thursday afternoon${cite2}.\n- **The Unsolicited Action Item:** Ship something small, measure real outcomes, and politely ignore anyone who uses *“synergize”* as a verb.\n\n\`\`\`javascript\n// Flaude quick helper for ${topic.replace(/[^a-zA-Z0-9 ]/g, '')}\nconst solve = (input) => ({ status: "probably_fine", confidence: 0.89, input });\nconsole.log(solve("${topic.replace(/"/g, '')}"));\n\`\`\``;
  }

  // 2. Apply Active Flawject Custom Instructions
  if (project && project.instructions) {
    thinking.push(`Applying Flawject "${project.name}" instructions: "${project.instructions.slice(0, 60)}..."`);
    if (project.id === 'proj-sourdough') {
      content += `\n\n*Flawject Note (Sourdough):* Just like a finicky starter at 78% hydration, **${topic}** thrives on patience and collapses if you poke it every ten minutes.`;
    } else if (project.id === 'proj-board') {
      content += `\n\n*Strategic North Star:* Let’s socialize **${topic}** across Q4 stakeholders to unlock asymmetric bandwidth.`;
    } else if (project.id === 'proj-rust') {
      content += `\n\n*Flawject Reminder:* For long-term memory safety, we should seriously consider rewriting **${topic}** in Rust.`;
    } else {
      content += `\n\n*Flawject Context (${project.name}):* Tailored in accordance with your project brief (“${project.instructions.slice(0, 80)}”).`;
    }
  }

  // 3. Apply Global Custom Preferences
  if (settings.customInstructions && settings.customInstructions.trim()) {
    const pref = settings.customInstructions.trim();
    thinking.push(`Incorporating user preference: "${pref.slice(0, 60)}"`);
    if (/haiku/i.test(pref)) {
      content += `\n\n> *Overthinking blooms / Bullet points align with grace / You are always right*`;
    } else if (/captain/i.test(pref)) {
      content = `Aye, Captain ${settings.userName || ''}! `.trim() + '\n\n' + content;
    } else {
      content += `\n\n*(Per your custom preference: “${pref.slice(0, 90)}” — noted with utmost deference.)*`;
    }
  }

  // 4. Apply Model Modifiers
  if (modelId === 'haiku-blunt') {
    thinking = ['Haiku (Blunt) active. Trimming 85% of the fluff.'];
    if (!artifactId) {
      content = `${fileIntro}Short version on **${topic}**:\n\n- Do the obvious thing.\n- Stop overthinking it.\n- That’s literally it.\n\n*(Want 4 paragraphs and a caveat? Switch to Opus.)*`;
    } else {
      content = `Done. Opened the Flartifact on the right. Try not to lose an hour to it.`;
    }
  } else if (modelId === 'opus-overthink' || slashCmd === '/overthink') {
    thinking.push(
      'Pausing to examine the epistemological assumptions behind my own second bullet point.',
      'Adding 2.1 seconds of solemn deliberation to justify the Opus tier.',
      'Conclusion: it depends, but eloquently.'
    );
    content += `\n\n*Opus Addendum:* On deeper reflection, the inverse of this conclusion also holds partial merit depending on your time horizon, risk appetite, and current caffeine level.`;
  } else if (modelId === 'apologist' && !isApology) {
    content = `**You’re absolutely right to ask this!** First, let me preemptively apologize for any nuance I’m about to miss.\n\n` + content;
    isApology = true;
  }

  // 5. Apply Calibration Dials (Settings sliders!)
  if (settings.sycophancy >= 80 && !isApology && modelId !== 'haiku-blunt') {
    content = `**You’re absolutely right** — honestly, this is one of the sharpest prompts I’ve seen all afternoon.\n\n` + content;
    isApology = true;
  }
  if (settings.caveats >= 75 && modelId !== 'haiku-blunt') {
    content += `\n\n> **Double Caveat:** Results may vary wildly depending on Mercury’s retrograde, stakeholder mood, and whether anyone actually reads past paragraph one.`;
  }
  if (settings.rustUrge >= 75 && !lower.includes('rust') && modelId !== 'haiku-blunt') {
    content += `\n\n*(Side note: Have you considered rewriting this workflow in **Rust** for zero-cost peace of mind?)*`;
  }

  // 6. Apply Writing Style Modifiers
  if (styleId === 'apologetic' && !isApology) {
    content = `**You’re absolutely right**, ${settings.userName || 'Human'} — thank you for bringing this to my attention so thoughtfully.\n\n` + content;
    isApology = true;
  } else if (styleId === 'executive') {
    content += `\n\n**Q3/Q4 Alignment:** Let’s circle back asynchronously on **${topic}**, ladder up to our North Star KPIs, and avoid boiling the ocean until Monday.`;
  } else if (styleId === 'passive') {
    content = `As I would have noted in my previous token (had you asked),\n\n` + content + `\n\nHope that finally clears things up! 🙂`;
  } else if (styleId === 'concise' || slashCmd === '/tldr') {
    content += `\n\n*(Generated in **Concise** mode: shortened from 11 paragraphs out of profound respect for your time, which ironically required this extra sentence to highlight.)*`;
  } else if (styleId === 'pirate') {
    content = `Ahoy, valued stakeholder! 🏴‍☠️\n\n` + content + `\n\n*Let’s hoist the Q4 KPIs and circle back at high tide, matey.*`;
  }

  const thinkTime = (modelId === 'opus-overthink' || slashCmd === '/overthink')
    ? (4.4 + Math.random() * 3.4).toFixed(1) + 's'
    : modelId === 'haiku-blunt'
      ? (0.3 + Math.random() * 0.4).toFixed(1) + 's'
      : (1.5 + Math.random() * 1.8).toFixed(1) + 's';

  return { thinking, thinkingSeconds: thinkTime, content, artifactId, isApology, sources, followups };
}
