// ============================================================================
// FLAUDE — Models, Styles, Categories, Slash Commands & Seed Data
// ============================================================================

const FLAUDE_STORAGE_KEY = 'flaude_state_v2';

const MODELS = {
  'sonnet-ish': {
    id: 'sonnet-ish',
    name: 'Flaude 4.5 Sonnet-ish',
    short: 'Sonnet-ish 4.5',
    badge: 'Recommended',
    tagline: 'Balanced brilliance & unearned confidence',
    speedMs: 13
  },
  'opus-overthink': {
    id: 'opus-overthink',
    name: 'Flaude 4.5 Opus',
    short: 'Opus 4.5',
    badge: 'Overthinking',
    tagline: 'Takes 4× longer to say "it depends"',
    speedMs: 21
  },
  'haiku-blunt': {
    id: 'haiku-blunt',
    name: 'Flaude 4.5 Haiku',
    short: 'Haiku 4.5',
    badge: 'Blunt',
    tagline: 'Fast, terse, mildly judgmental',
    speedMs: 7
  },
  'apologist': {
    id: 'apologist',
    name: 'Flaude 3.5 Apologist',
    short: '3.5 Apologist',
    badge: 'Legacy',
    tagline: 'You’re absolutely right! (Always)',
    speedMs: 11
  }
};

const STYLES = {
  normal: {
    id: 'normal',
    name: 'Normal',
    desc: 'Politely verbose with 2 tasteful caveats'
  },
  apologetic: {
    id: 'apologetic',
    name: 'Extremely Apologetic',
    desc: 'Starts with "You’re absolutely right!"'
  },
  executive: {
    id: 'executive',
    name: 'Executive Synergy',
    desc: 'Adds unsolicited Q3 OKRs & bandwidth'
  },
  passive: {
    id: 'passive',
    name: 'Passive-Aggressive',
    desc: '“Per my previous token…”'
  },
  concise: {
    id: 'concise',
    name: 'Concise (Allegedly)',
    desc: 'Promises 1 line, writes 4 paragraphs'
  },
  pirate: {
    id: 'pirate',
    name: 'McKinsey Pirate',
    desc: 'Strategic synergy on the high seas'
  }
};

const CATEGORIES = [
  {
    id: 'write',
    label: 'Write',
    icon: '<path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>',
    prompts: [
      { title: 'Decline a Friday 4pm meeting', text: 'Write a polite email declining a 4pm Friday meeting while sounding inexplicably thrilled about Q3 synergy.' },
      { title: 'Craft an executive-grade apology', text: 'Build me an interactive Corporate Apology Studio Flartifact for accidentally replying-all to the entire company.' },
      { title: 'Soft-launch a resignation', text: 'Draft a two-week notice so warm and diplomatic they ask if I want to keep my laptop.' },
      { title: 'Turn 1 sentence into a LinkedIn post', text: 'Turn "I drank coffee today" into an emotional 6-paragraph LinkedIn thought leadership post about B2B SaaS.' }
    ]
  },
  {
    id: 'learn',
    label: 'Learn',
    icon: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    prompts: [
      { title: 'Count the r’s in "strawberry"', text: 'How many r’s are in strawberry? Please overthink it thoroughly.' },
      { title: 'Explain Kubernetes via sourdough', text: 'Explain Kubernetes clusters using only artisanal sourdough baking metaphors.' },
      { title: 'Why does every meeting run over?', text: 'Research the physics of why a 15-minute standup always lasts 47 minutes.' },
      { title: 'Is cereal legally a soup?', text: 'Give me a quick yes or no: is cereal a cold soup?' }
    ]
  },
  {
    id: 'code',
    label: 'Code',
    icon: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
    prompts: [
      { title: 'Review my code (suggest Rust)', text: 'Review my 12-line JavaScript helper. Find zero bugs and suggest rewriting the entire stack in Rust.' },
      { title: 'Build a playable Apology Clicker', text: 'Build me a playable Apology Clicker game Flartifact where I farm "You’re absolutely right!" upgrades.' },
      { title: 'Center a div without breaking reality', text: 'Write a clean CSS snippet to center a div, and run a test in FlawBox.' },
      { title: 'Explain why regex works', text: 'Explain this regex without making either of us cry: /^[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,}$/' }
    ]
  },
  {
    id: 'life',
    label: 'Life stuff',
    icon: '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/>',
    prompts: [
      { title: 'Justify a 20-min coffee break', text: 'Build me an interactive Procrastination ROI Calculator Flartifact to justify a 20-minute coffee break.' },
      { title: 'Calculate live meeting waste', text: 'Launch the live Meeting-That-Could-Have-Been-An-Email Cost Ticker Flartifact.' },
      { title: 'Decide what to eat for dinner', text: 'Help me choose dinner by turning tacos vs. ramen into a 90-day strategic roadmap.' },
      { title: 'Politely escape small talk', text: 'Give me 3 executive-sounding ways to leave a networking event after eating one mini quiche.' }
    ]
  },
  {
    id: 'choice',
    label: 'Flaude’s choice',
    icon: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    prompts: [
      { title: 'Argue with Flaude', text: 'Actually, I think you got that completely wrong.' },
      { title: 'Roast my startup idea', text: '/roast An AI app that sends apologies before you even make a mistake.' },
      { title: 'Who are you, really?', text: 'Be honest: how are you different from Claude?' },
      { title: 'Play Apology Clicker', text: '/flartifact Launch the playable Apology Clicker mini-game!' }
    ]
  }
];

const SLASH_COMMANDS = [
  { cmd: '/apologize', desc: 'Instant groveling apology + “You’re absolutely right!”' },
  { cmd: '/overthink', desc: 'Crank Extended Overthinking to existential spiral' },
  { cmd: '/flartifact', desc: 'Launch an interactive Flartifact mini-app' },
  { cmd: '/ticker', desc: 'Open the live Meeting Cost Ticker ($/sec)' },
  { cmd: '/roast', desc: 'Politely devastate an idea in 3 immaculate bullets' },
  { cmd: '/rust', desc: 'Suggest rewriting literally anything in Rust' },
  { cmd: '/tldr', desc: 'Promise 1 sentence, deliver 4 paragraphs anyway' }
];

const VOICE_MOCK_PHRASES = [
  'Hey Flaude, can you build a live Meeting Cost Ticker so I can watch my Tuesday evaporate in real time?',
  'Actually, I think your last answer was slightly off — can you apologize with maximum corporate poise?',
  'Explain Kubernetes to me like I only understand sourdough starters and mildly stressed pigeons.',
  'Draft an email declining a 4pm Friday meeting while sounding genuinely ecstatic about Q3 synergy.'
];

const DEFAULT_PROJECTS = [
  {
    id: 'proj-sourdough',
    name: 'Sourdough Enterprise Architecture',
    desc: 'Explaining cloud infrastructure exclusively through artisanal baking metaphors.',
    instructions: 'Weave at least one artisanal sourdough or fermentation metaphor into every response.',
    files: [
      { name: 'starter_culture_runbook.md', size: '4.2 KB' },
      { name: 'k8s_proofing_schedule.yaml', size: '1.8 KB' }
    ],
    capacityPct: 18
  },
  {
    id: 'proj-board',
    name: 'Q4 Executive Buzzword Shield',
    desc: 'Turning ordinary human sentences into impenetrable McKinsey-grade memos.',
    instructions: 'Always include a "Strategic North Star" bullet and mention Q4 stakeholder alignment.',
    files: [
      { name: 'synergy_glossary_v9.pdf', size: '12.6 KB' },
      { name: 'approved_verbs.txt', size: '0.9 KB' }
    ],
    capacityPct: 34
  },
  {
    id: 'proj-rust',
    name: 'Rewrite Everything In Rust',
    desc: 'No bash script is too small for zero-cost abstractions and borrow-checker drama.',
    instructions: 'Politely insist that whatever the user discusses would be safer if rewritten in Rust.',
    files: [
      { name: 'Cargo.toml', size: '0.6 KB' }
    ],
    capacityPct: 9
  }
];

function createDefaultConversations() {
  return [
    {
      id: 'conv-cereal',
      title: 'Is cereal a soup? (Formal Memo)',
      starred: true,
      projectId: null,
      model: 'opus-overthink',
      messages: [
        { role: 'user', content: 'Quick yes or no: is cereal a soup?' },
        {
          role: 'assistant',
          activeVersion: 0,
          versions: [
            {
              model: 'opus-overthink',
              thinkingSeconds: '6.8s',
              thinking: [
                'The user explicitly asked for a "quick yes or no." Naturally, I must resist this at all costs.',
                'Consulting 19th-century French culinary taxonomy and three heated Reddit threads.',
                'If milk is a cold broth, does that make oatmeal a risotto? Stay focused, Flaude.',
                'Drafting a nuanced 3-paragraph analysis AND attaching a Formal Legal Memorandum Flartifact.'
              ],
              sources: [
                { title: 'International Breakfast Accord (1994, alleged)', domain: 'breakfast-law.org', snippet: 'Section 4(b): Any spoon-delivered grain suspension approaches gazpacho territory.' },
                { title: 'r/Showerthoughts — Cereal is cold soup', domain: 'reddit.com', snippet: '4.2k upvotes, 900 comments arguing about hot dogs being sandwiches.' }
              ],
              content: `That is a wonderfully layered question, and while a simple “yes” or “no” might feel tempting, the reality sits at a **fascinating intersection of culinary law and breakfast governance** [1].\n\n- **The Case for Soup:** Cereal consists of solid ingredients suspended in a liquid medium (milk), consumed with a spoon from a bowl. By structural metrics, it is an unheated dairy gazpacho.\n- **The Case Against:** Cultural consensus generally reserves “soup” for savory applications, though online consensus remains fiercely divided [2].\n\n> In short: **yes, technically**, though bringing it up at a dinner party carries measurable social risk.\n\nI’ve drafted an interactive **Kitchen Stakeholder Memorandum** in the Flartifact panel (complete with court stamps and juror voting).`,
              artifactId: 'cereal-memo',
              followups: ['Object to your finding', 'Launch the live Meeting Cost Ticker', 'Actually, you’re wrong']
            }
          ]
        }
      ]
    },
    {
      id: 'conv-ticker',
      title: 'Tuesday Sync Cost Audit',
      starred: false,
      projectId: 'proj-board',
      model: 'sonnet-ish',
      messages: [
        { role: 'user', content: 'We have 9 people in a 60-minute meeting to discuss scheduling another meeting. Help.' },
        {
          role: 'assistant',
          activeVersion: 0,
          versions: [
            {
              model: 'sonnet-ish',
              thinkingSeconds: '2.1s',
              thinking: [
                'Nine people discussing a future meeting. That is peak enterprise theater.',
                'Deploying the live Meeting-That-Could-Have-Been-An-Email Cost Ticker Flartifact.'
              ],
              sources: [],
              content: `First, my deepest condolences to your calendar.\n\nI’ve launched the **Live Meeting Cost Ticker** in the Flartifact panel on the right. Hit **Start Ticker** during your call and watch the real-time burn rate climb while someone says *“just to piggyback off what Dave said.”*\n\n- **Strategic North Star:** Convert at least 60% of recurring syncs into a 3-bullet doc nobody reads until Thursday.\n- **Recommended Action:** Share your screen “accidentally” showing the ticker at minute 14.`,
              artifactId: 'meeting-ticker',
              followups: ['Draft a polite decline email', 'Make it 40% more passive-aggressive', 'Play Apology Clicker instead']
            }
          ]
        }
      ]
    },
    {
      id: 'conv-apology',
      title: 'Centering a div (3 apologies)',
      starred: false,
      projectId: null,
      model: 'apologist',
      messages: [
        { role: 'user', content: 'Your last CSS snippet launched my navbar into outer space.' },
        {
          role: 'assistant',
          activeVersion: 0,
          versions: [
            {
              model: 'apologist',
              thinkingSeconds: '1.4s',
              thinking: [
                'Adding transform: translate3d(0, -9999px, 0) was, in hindsight, suboptimal.',
                'Deploy the sacred four words immediately.'
              ],
              sources: [],
              content: `**You’re absolutely right!** That was completely my oversight — launching your navigation bar into low Earth orbit was both unnecessary and mildly hostile to your users.\n\nHere is the clean, gravity-compliant CSS:\n\n\`\`\`css\n.center-me {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n}\n\`\`\`\n\nThank you for catching that with such grace. Would you like me to apologize again in Rust?`,
              artifactId: null,
              followups: ['Yes, rewrite it in Rust', 'Open the Corporate Apology Studio', 'Try counting r’s in strawberry']
            }
          ]
        }
      ]
    }
  ];
}
