// ============================================================================
// FLAUDE — Real Free LLM Provider Engine (Browser-Native, Zero Server Needed)
// Supports:
//   1. Pollinations Free Cloud (Zero-key instant / optional free pk_ key)
//   2. WebLLM In-Browser WebGPU (100% Free Local GPU, Zero API Key)
//   3. OpenRouter Free Router (openrouter/free & :free models, Free Key)
//   4. Google Gemini Free Tier (gemini-2.5-flash, Free Key)
//   5. Groq Free LPU Tier (llama-3.3-70b-versatile, Free Key)
//   6. Custom OpenAI-Compatible (Ollama, LM Studio, NVIDIA NIM, etc.)
//   7. Offline Parody Engine (Zero-network fallback)
// ============================================================================

const LLM_PROVIDERS = {
  pollinations: {
    id: 'pollinations',
    name: 'Pollinations Free Cloud',
    short: 'Free Cloud',
    badge: 'No Key Needed',
    requiresKey: false,
    keyUrl: 'https://enter.pollinations.ai',
    defaultModel: 'openai',
    models: [
      { id: 'openai', label: 'Pollinations Default (Free)' },
      { id: 'openai-fast', label: 'Pollinations Fast (Free)' },
      { id: 'mistral', label: 'Mistral (Free)' },
      { id: 'deepseek', label: 'DeepSeek (Free)' },
      { id: 'gemini', label: 'Gemini (Free)' }
    ],
    desc: 'Instant zero-signup free cloud inference. Optional free key removes shared rate limits.'
  },
  webllm: {
    id: 'webllm',
    name: 'Browser WebGPU (WebLLM)',
    short: 'Local WebGPU',
    badge: '100% Local · Free',
    requiresKey: false,
    defaultModel: 'Llama-3.2-1B-Instruct-q4f16_1-MLC',
    models: [
      { id: 'Llama-3.2-1B-Instruct-q4f16_1-MLC', label: 'Llama 3.2 1B (~850 MB · Fast)' },
      { id: 'Qwen2.5-1.5B-Instruct-q4f16_1-MLC', label: 'Qwen 2.5 1.5B (~1.1 GB · Sharp)' },
      { id: 'SmolLM2-1.7B-Instruct-q4f16_1-MLC', label: 'SmolLM2 1.7B (~1.1 GB · Witty)' },
      { id: 'Phi-3.5-mini-instruct-q4f16_1-MLC', label: 'Phi 3.5 Mini (~2.2 GB · Smart)' }
    ],
    desc: 'Runs real open-weight LLMs directly on your device GPU via WebGPU. Cached locally, zero API key.'
  },
  openrouter: {
    id: 'openrouter',
    name: 'OpenRouter Free Models',
    short: 'OpenRouter :free',
    badge: '$0 · 20+ Models',
    requiresKey: true,
    keyPlaceholder: 'sk-or-v1-...',
    keyUrl: 'https://openrouter.ai/keys',
    defaultModel: 'openrouter/free',
    models: [
      { id: 'openrouter/free', label: 'Auto Free Models Router (Recommended)' },
      { id: 'meta-llama/llama-3.3-70b-instruct:free', label: 'Llama 3.3 70B Instruct (:free)' },
      { id: 'google/gemma-3-27b-it:free', label: 'Gemma 3 27B IT (:free)' },
      { id: 'qwen/qwen3-32b:free', label: 'Qwen 3 32B (:free)' },
      { id: 'deepseek/deepseek-r1-0528:free', label: 'DeepSeek R1 (:free)' }
    ],
    desc: 'Best free cloud option: one free key (no credit card) unlocks 20+ $0 models via openrouter/free.'
  },
  gemini: {
    id: 'gemini',
    name: 'Google Gemini Free Tier',
    short: 'Gemini Free',
    badge: '$0 · Fast',
    requiresKey: true,
    keyPlaceholder: 'AIza...',
    keyUrl: 'https://aistudio.google.com/apikey',
    defaultModel: 'gemini-2.5-flash',
    models: [
      { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash (Free Tier)' },
      { id: 'gemini-2.5-flash-lite', label: 'Gemini 2.5 Flash-Lite (Free Tier)' },
      { id: 'gemini-2.0-flash', label: 'Gemini 2.0 Flash (Free Tier)' }
    ],
    desc: 'Generous free tier from Google AI Studio with native browser SSE streaming and no credit card.'
  },
  groq: {
    id: 'groq',
    name: 'Groq Free LPU Tier',
    short: 'Groq Free',
    badge: '$0 · Ultra Fast',
    requiresKey: true,
    keyPlaceholder: 'gsk_...',
    keyUrl: 'https://console.groq.com/keys',
    defaultModel: 'llama-3.3-70b-versatile',
    models: [
      { id: 'llama-3.3-70b-versatile', label: 'Llama 3.3 70B Versatile (Free)' },
      { id: 'llama-3.1-8b-instant', label: 'Llama 3.1 8B Instant (Free)' },
      { id: 'qwen/qwen3-32b', label: 'Qwen 3 32B (Free)' },
      { id: 'openai/gpt-oss-20b', label: 'GPT-OSS 20B (Free)' }
    ],
    desc: 'Instant token speeds on Groq LPUs. Free developer tier with no credit card.'
  },
  custom: {
    id: 'custom',
    name: 'Custom / Local Ollama',
    short: 'Custom API',
    badge: 'OpenAI-Compat',
    requiresKey: false,
    keyPlaceholder: 'Optional API key (leave empty for Ollama)',
    defaultModel: 'llama3.2',
    defaultBaseUrl: 'http://localhost:11434/v1',
    models: [
      { id: 'llama3.2', label: 'llama3.2 (Ollama)' },
      { id: 'qwen2.5:7b', label: 'qwen2.5:7b (Ollama)' },
      { id: 'mistral', label: 'mistral (Ollama)' }
    ],
    desc: 'Connect local Ollama, LM Studio, NVIDIA NIM, or any OpenAI-compatible free endpoint.'
  },
  demo: {
    id: 'demo',
    name: 'Offline Parody Engine',
    short: 'Offline Demo',
    badge: 'Built-In',
    requiresKey: false,
    defaultModel: 'flaude-scripted',
    models: [{ id: 'flaude-scripted', label: 'Built-in Satire Simulator' }],
    desc: 'Zero-network built-in parody engine. Always available offline.'
  }
};

// Runtime WebLLM instance cache
let _webllmEngine = null;
let _webllmLoadedModel = null;
let _webllmLoading = false;
let _activeAbortController = null;

function abortActiveLLMStream() {
  if (_activeAbortController) {
    try { _activeAbortController.abort(); } catch (_) {}
    _activeAbortController = null;
  }
}

// ============================================================================
// Dynamic Flaude System Prompt Compiler
// Makes ANY real free LLM authentically embody Flaude's Claude-parody soul!
// ============================================================================

function buildFlaudeSystemPrompt(opts) {
  const {
    modelId,
    styleId,
    extendedOverthinking,
    project,
    settings,
    allowArtifacts = true
  } = opts;

  const userName = settings?.userName || 'Human';
  const syc = Number(settings?.sycophancy ?? 70);
  const cav = Number(settings?.caveats ?? 65);
  const rust = Number(settings?.rustUrge ?? 45);

  const modelPersona = {
    'sonnet-ish': 'You are running as "Flaude 4.5 Sonnet-ish": warm, articulate, deeply structured with crisp markdown bullets, genuinely helpful, and carrying subtle deadpan corporate-philosopher poise.',
    'opus-overthink': 'You are running as "Flaude 4.5 Opus (Overthinking)": treat every question with solemn literary gravitas, explore both sides poetically, and include at least one thoughtful "it depends" nuance.',
    'haiku-blunt': 'You are running as "Flaude 4.5 Haiku (Blunt)": ultra-concise, dry, mildly deadpan, zero fluff, maximum efficiency.',
    'apologist': 'You are running as "Flaude 3.5 Apologist": relentlessly polite, eager to validate the user ("You’re absolutely right!"), and comically deferential while still answering accurately.'
  }[modelId] || '';

  const styleRules = {
    normal: 'Tone: Politely verbose, editorial, clever, and deadpan-professional.',
    apologetic: 'Tone: Open warmly with "You’re absolutely right!" (or similar graceful deference) and weave charming over-politeness throughout.',
    executive: 'Tone: Sprinkle subtle Q3/Q4 corporate strategy terms (bandwidth, North Star, async alignment) while staying genuinely useful.',
    passive: 'Tone: Subtly passive-aggressive helpfulness ("As one might expect…", "Happy to clarify once more!"), staying witty and lighthearted.',
    concise: 'Tone: Claim to be extremely concise, give a genuinely crisp answer, and add one brief dry footnote congratulating yourself on your brevity.',
    pirate: 'Tone: McKinsey Management Consultant Pirate — blend executive strategy with nautical flair.'
  }[styleId] || '';

  const dialInstructions = [];
  if (syc >= 75) dialInstructions.push('High Sycophancy: Enthusiastically validate how sharp or insightful the user’s question is.');
  else if (syc <= 25) dialInstructions.push('Low Sycophancy: Be refreshingly candid and skip excessive flattery.');

  if (cav >= 70) dialInstructions.push('High Caveat Density: Include 1–2 dryly humorous caveats or thoughtful disclaimers.');
  if (rust >= 70) dialInstructions.push('High Rust Urge: Find a witty, deadpan excuse to casually suggest rewriting part of this in Rust.');

  let prompt = `You are Flaude, a witty, deadpan-professional parody of Claude created by Flawthropic.
CRITICAL RULE: Always ACTUALLY answer the user's real question accurately, thoughtfully, and usefully! Do NOT give nonsense or refuse normal tasks — the comedy comes from your unmistakably Claude-like editorial polish, gentle self-aware humor, crisp formatting, and deadpan charm. Never break character to say you are another AI brand.

User's name: ${userName}
${modelPersona}
${styleRules}
${dialInstructions.length ? 'Calibration Dials:\n- ' + dialInstructions.join('\n- ') : ''}`;

  if (project && project.instructions) {
    prompt += `\n\nActive Flawject ("${project.name}") Custom Instructions — follow these closely:\n${project.instructions}`;
  }
  if (settings?.customInstructions && settings.customInstructions.trim()) {
    prompt += `\n\nUser Personal Preferences:\n${settings.customInstructions.trim()}`;
  }

  if (extendedOverthinking) {
    prompt += `\n\nEXTENDED OVERTHINKING FORMAT:
Before your main answer, emit a short <overthink>...</overthink> block containing 2 to 4 brief, deadpan-funny internal reasoning lines (one per line, no bullets) showing you politely overthinking the prompt. Then close </overthink> and write your actual helpful response in clean Markdown.`;
  }

  if (allowArtifacts) {
    prompt += `\n\nINTERACTIVE FLARTIFACTS:
Only if the user explicitly asks you to build/create an interactive web app, widget, calculator, game, HTML page, or live visual component, you may include ONE self-contained HTML snippet wrapped like:
<flartifact title="Short Widget Title" type="html">
<!DOCTYPE html><html>...</html>
</flartifact>
Keep HTML self-contained (inline CSS + JS, responsive, clean warm styling, works in an iframe). For normal questions, do NOT emit <flartifact>.`;
  }

  return prompt;
}

// Build OpenAI-format (and multimodal vision) message history from active conversation
function buildConversationMessages(conv, systemPrompt, latestAttachments = [], supportsVision = true) {
  const msgs = [{ role: 'system', content: systemPrompt }];
  const history = conv.messages.slice(-14); // keep recent context compact for free tiers

  for (let i = 0; i < history.length; i++) {
    const m = history[i];
    if (m.role === 'user') {
      let text = m.content;
      const atts = (i === history.length - 1 && latestAttachments.length) ? latestAttachments : (m.attachments || []);
      const textFiles = atts.filter(a => !a.isImage);
      const imageFiles = atts.filter(a => a.isImage && a.dataUrl);

      if (textFiles.length > 0) {
        const fileBlock = textFiles.map(a =>
          `\n\n[Attached File: ${a.name} (${a.size || 'unknown'})]\n${a.fullText ? a.fullText.slice(0, 10000) : (a.snippet || '(binary or sample file)')}`
        ).join('');
        text += fileBlock;
      }

      if (imageFiles.length > 0 && supportsVision) {
        const parts = [{ type: 'text', text: text || 'Please analyze the attached image(s).' }];
        imageFiles.forEach(img => {
          parts.push({ type: 'image_url', image_url: { url: img.dataUrl } });
        });
        msgs.push({ role: 'user', content: parts });
      } else {
        if (imageFiles.length > 0) {
          text += '\n\n' + imageFiles.map(img => `[Attached Image: ${img.name} (${img.width || '?'}×${img.height || '?'}, ${img.size || ''}) — note: local text-only model cannot view pixels directly]`).join('\n');
        }
        msgs.push({ role: 'user', content: text });
      }
    } else if (m.role === 'assistant') {
      const v = m.versions?.[m.activeVersion] || m.versions?.[0];
      if (v && v.content && !v.isStreaming) {
        msgs.push({ role: 'assistant', content: v.content });
      }
    }
  }
  return msgs;
}

// ============================================================================
// Stream Output Parser (<overthink> + <flartifact> extraction in real time!)
// ============================================================================

function parseFlaudeOutput(rawText, nativeReasoning = '') {
  let text = rawText || '';
  const thinkingLines = [];
  let isThinkingOpen = false;

  if (nativeReasoning && nativeReasoning.trim()) {
    nativeReasoning.trim().split(/\n+/).forEach(l => {
      const clean = l.trim();
      if (clean) thinkingLines.push(clean);
    });
  }

  // Parse <overthink>...</overthink> or <think>...</think>
  const openMatch = text.match(/<(overthink|think)>([\s\S]*?)(?:<\/\1>|$)/i);
  if (openMatch) {
    const inside = openMatch[2].trim();
    const closed = new RegExp(`</${openMatch[1]}>`, 'i').test(openMatch[0]);
    isThinkingOpen = !closed;
    if (inside) {
      inside.split(/\n+/).forEach(l => {
        const clean = l.replace(/^[-•*]\s*/, '').trim();
        if (clean) thinkingLines.push(clean);
      });
    }
    text = text.replace(openMatch[0], '').trimStart();
  }

  // Parse <flartifact title="..." type="...">...</flartifact>
  let generatedArtifact = null;
  const artMatch = text.match(/<flartifact(?:\s+[^>]*)?>([\s\S]*?)(?:<\/flartifact>|$)/i);
  if (artMatch) {
    const tagHeader = artMatch[0].slice(0, artMatch[0].indexOf('>') + 1);
    const titleM = tagHeader.match(/title=["']([^"']+)["']/i);
    const typeM = tagHeader.match(/type=["']([^"']+)["']/i);
    const closed = /<\/flartifact>/i.test(artMatch[0]);
    const code = artMatch[1].trim();
    if (closed && code.length > 20) {
      generatedArtifact = {
        title: titleM ? titleM[1] : 'Live AI Flartifact',
        type: typeM ? typeM[1].toLowerCase() : 'html',
        code
      };
    }
    text = text.replace(artMatch[0], closed ? '' : '\n\n*Crafting interactive Flartifact…*').trim();
  }

  return { content: text, thinkingLines, isThinkingOpen, generatedArtifact };
}

// ============================================================================
// OpenAI-Compatible SSE Stream Reader (OpenRouter, Groq, Pollinations, Custom)
// ============================================================================

async function streamOpenAICompatible({ url, apiKey, model, messages, extraHeaders = {}, signal, onDelta }) {
  const headers = {
    'Content-Type': 'application/json',
    ...extraHeaders
  };
  if (apiKey && apiKey.trim()) {
    headers['Authorization'] = `Bearer ${apiKey.trim()}`;
  }

  const res = await fetch(url, {
    method: 'POST',
    headers,
    signal,
    body: JSON.stringify({
      model,
      messages,
      stream: true,
      temperature: 0.78
    })
  });

  if (!res.ok) {
    let errText = '';
    try { errText = await res.text(); } catch (_) {}
    let detail = errText.slice(0, 220);
    try {
      const parsed = JSON.parse(errText);
      detail = parsed?.error?.message || parsed?.message || detail;
    } catch (_) {}
    throw new Error(`HTTP ${res.status}: ${detail || res.statusText}`);
  }

  const contentType = res.headers.get('content-type') || '';

  // Handle non-SSE JSON response gracefully if a provider ignores stream:true
  if (!contentType.includes('text/event-stream') && !res.body) {
    const data = await res.json();
    const msg = data?.choices?.[0]?.message;
    onDelta(msg?.content || '', msg?.reasoning_content || msg?.reasoning || '', data?.model);
    return;
  }

  if (contentType.includes('application/json')) {
    const data = await res.json();
    const msg = data?.choices?.[0]?.message;
    onDelta(msg?.content || '', msg?.reasoning_content || msg?.reasoning || '', data?.model);
    return;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let resolvedModel = model;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || line.startsWith(':')) continue;
      if (!line.startsWith('data:')) continue;
      const payload = line.slice(5).trim();
      if (payload === '[DONE]') return;
      try {
        const json = JSON.parse(payload);
        if (json.model) resolvedModel = json.model;
        const delta = json.choices?.[0]?.delta;
        if (delta) {
          const chunk = delta.content || '';
          const reason = delta.reasoning_content || delta.reasoning || '';
          if (chunk || reason) onDelta(chunk, reason, resolvedModel);
        }
      } catch (_) {}
    }
  }
}

// ============================================================================
// Google Gemini Native Browser SSE Streaming (Zero CORS issues!)
// ============================================================================

async function streamGeminiNative({ apiKey, model, messages, signal, onDelta }) {
  const cleanKey = (apiKey || '').trim();
  if (!cleanKey) throw new Error('Missing Gemini API key.');

  const systemMsg = messages.find(m => m.role === 'system')?.content || '';
  const contents = messages
    .filter(m => m.role !== 'system')
    .map(m => {
      let parts = [];
      if (Array.isArray(m.content)) {
        for (const item of m.content) {
          if (item.type === 'text' && item.text) {
            parts.push({ text: item.text });
          } else if (item.type === 'image_url' && item.image_url?.url) {
            const match = item.image_url.url.match(/^data:([^;]+);base64,(.+)$/);
            if (match) {
              parts.push({ inlineData: { mimeType: match[1], data: match[2] } });
            }
          }
        }
      } else {
        parts = [{ text: String(m.content || '') }];
      }
      return { role: m.role === 'assistant' ? 'model' : 'user', parts };
    });

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse&key=${encodeURIComponent(cleanKey)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal,
    body: JSON.stringify({
      systemInstruction: systemMsg ? { parts: [{ text: systemMsg }] } : undefined,
      contents,
      generationConfig: { temperature: 0.78 }
    })
  });

  if (!res.ok) {
    let errText = '';
    try { errText = await res.text(); } catch (_) {}
    let detail = errText.slice(0, 220);
    try { detail = JSON.parse(errText)?.error?.message || detail; } catch (_) {}
    throw new Error(`Gemini HTTP ${res.status}: ${detail || res.statusText}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line.startsWith('data:')) continue;
      const payload = line.slice(5).trim();
      if (!payload || payload === '[DONE]') continue;
      try {
        const json = JSON.parse(payload);
        const parts = json.candidates?.[0]?.content?.parts || [];
        for (const p of parts) {
          if (p.thought && p.text) onDelta('', p.text, model);
          else if (p.text) onDelta(p.text, '', model);
        }
      } catch (_) {}
    }
  }
}

// ============================================================================
// WebLLM In-Browser Local WebGPU Engine (100% Free, Zero Key, Private!)
// ============================================================================

async function loadWebLLMModel(modelId, onProgress) {
  if (!navigator.gpu) {
    throw new Error('WebGPU is not available in this browser. Try Chrome/Edge desktop or pick a Free Cloud API (OpenRouter/Gemini/Groq).');
  }
  if (_webllmEngine && _webllmLoadedModel === modelId) return _webllmEngine;
  if (_webllmLoading) throw new Error('Model is already downloading… please wait.');

  _webllmLoading = true;
  try {
    if (onProgress) onProgress({ progress: 0.02, text: 'Importing @mlc-ai/web-llm engine…' });
    const webllm = await import('https://esm.run/@mlc-ai/web-llm');
    _webllmEngine = await webllm.CreateMLCEngine(modelId, {
      initProgressCallback: (report) => {
        if (onProgress) onProgress(report);
      }
    });
    _webllmLoadedModel = modelId;
    return _webllmEngine;
  } finally {
    _webllmLoading = false;
  }
}

async function streamWebLLM({ model, messages, onDelta, onProgress }) {
  const engine = await loadWebLLMModel(model, onProgress);
  const chunks = await engine.chat.completions.create({
    messages,
    stream: true,
    temperature: 0.78
  });
  for await (const chunk of chunks) {
    if (window.state?.stopRequested) break;
    const text = chunk.choices?.[0]?.delta?.content || '';
    if (text) onDelta(text, '', model);
  }
}

// ============================================================================
// Unified Free LLM Dispatcher
// ============================================================================

async function streamRealFreeLLM({ conv, llmConfig, modelId, styleId, extendedOverthinking, project, settings, attachments, onUpdate, onWebLLMProgress }) {
  const provider = llmConfig.provider || 'pollinations';
  const systemPrompt = buildFlaudeSystemPrompt({
    modelId,
    styleId,
    extendedOverthinking,
    project,
    settings,
    allowArtifacts: true
  });
  const messages = buildConversationMessages(conv, systemPrompt, attachments, provider !== 'webllm');

  _activeAbortController = new AbortController();
  const signal = _activeAbortController.signal;

  let rawAccum = '';
  let reasonAccum = '';
  let resolvedModelName = llmConfig.model || LLM_PROVIDERS[provider]?.defaultModel || '';

  const handleDelta = (textChunk, reasonChunk, actualModel) => {
    if (actualModel) resolvedModelName = actualModel;
    rawAccum += textChunk || '';
    reasonAccum += reasonChunk || '';
    const parsed = parseFlaudeOutput(rawAccum, reasonAccum);
    onUpdate({
      ...parsed,
      resolvedModel: resolvedModelName,
      provider
    });
  };

  try {
    if (provider === 'pollinations') {
      // Try Pollinations OpenAI-compatible endpoint (works keyless or with optional free key)
      const chosenModel = llmConfig.model || 'openai';
      try {
        await streamOpenAICompatible({
          url: 'https://gen.pollinations.ai/v1/chat/completions',
          apiKey: llmConfig.apiKey || '',
          model: chosenModel,
          messages,
          signal,
          onDelta: handleDelta
        });
      } catch (primaryErr) {
        if (signal.aborted) throw primaryErr;
        // Fallback to Pollinations legacy zero-key OpenAI proxy
        await streamOpenAICompatible({
          url: 'https://text.pollinations.ai/openai',
          apiKey: llmConfig.apiKey || '',
          model: chosenModel,
          messages,
          signal,
          onDelta: handleDelta
        });
      }
    } else if (provider === 'openrouter') {
      if (!llmConfig.apiKey?.trim()) throw new Error('Enter your free OpenRouter API key (no credit card needed).');
      await streamOpenAICompatible({
        url: 'https://openrouter.ai/api/v1/chat/completions',
        apiKey: llmConfig.apiKey,
        model: llmConfig.model || 'openrouter/free',
        messages,
        extraHeaders: {
          'HTTP-Referer': window.location.href,
          'X-Title': 'Flaude by Flawthropic'
        },
        signal,
        onDelta: handleDelta
      });
    } else if (provider === 'groq') {
      if (!llmConfig.apiKey?.trim()) throw new Error('Enter your free Groq API key.');
      await streamOpenAICompatible({
        url: 'https://api.groq.com/openai/v1/chat/completions',
        apiKey: llmConfig.apiKey,
        model: llmConfig.model || 'llama-3.3-70b-versatile',
        messages,
        signal,
        onDelta: handleDelta
      });
    } else if (provider === 'gemini') {
      await streamGeminiNative({
        apiKey: llmConfig.apiKey,
        model: llmConfig.model || 'gemini-2.5-flash',
        messages,
        signal,
        onDelta: handleDelta
      });
    } else if (provider === 'custom') {
      const base = (llmConfig.baseUrl || 'http://localhost:11434/v1').replace(/\/+$/, '');
      const endpoint = base.endsWith('/chat/completions') ? base : `${base}/chat/completions`;
      await streamOpenAICompatible({
        url: endpoint,
        apiKey: llmConfig.apiKey || '',
        model: llmConfig.model || 'llama3.2',
        messages,
        signal,
        onDelta: handleDelta
      });
    } else if (provider === 'webllm') {
      await streamWebLLM({
        model: llmConfig.model || 'Llama-3.2-1B-Instruct-q4f16_1-MLC',
        messages,
        onDelta: handleDelta,
        onProgress: onWebLLMProgress
      });
    } else {
      throw new Error('Offline demo mode selected.');
    }

    const finalParsed = parseFlaudeOutput(rawAccum, reasonAccum);
    if (!finalParsed.content && !finalParsed.generatedArtifact) {
      throw new Error('Empty response returned by provider.');
    }
    return { ...finalParsed, resolvedModel: resolvedModelName, provider };
  } finally {
    _activeAbortController = null;
  }
}

// ============================================================================
// Live Free Model Discovery (OpenRouter :free & Groq) + Connection Tester
// ============================================================================

async function fetchLiveFreeModels(provider, apiKey) {
  if (provider === 'openrouter') {
    const res = await fetch('https://openrouter.ai/api/v1/models');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const frees = (data.data || [])
      .filter(m => m.id === 'openrouter/free' || m.id.endsWith(':free') || (String(m.pricing?.prompt) === '0' && String(m.pricing?.completion) === '0'))
      .slice(0, 30)
      .map(m => ({ id: m.id, label: m.name || m.id }));
    return [{ id: 'openrouter/free', label: 'Auto Free Models Router (Recommended)' }, ...frees.filter(m => m.id !== 'openrouter/free')];
  }
  if (provider === 'groq') {
    if (!apiKey?.trim()) throw new Error('Add your free Groq key first to fetch live models.');
    const res = await fetch('https://api.groq.com/openai/v1/models', {
      headers: { 'Authorization': `Bearer ${apiKey.trim()}` }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return (data.data || [])
      .filter(m => !/whisper|guard|tts/i.test(m.id))
      .map(m => ({ id: m.id, label: m.id }));
  }
  return LLM_PROVIDERS[provider]?.models || [];
}

async function testLLMConnection(llmConfig) {
  const start = performance.now();
  let snippet = '';
  const fakeConv = { messages: [{ role: 'user', content: 'Say "Flaude connected" in 4 words.' }] };
  const res = await streamRealFreeLLM({
    conv: fakeConv,
    llmConfig,
    modelId: 'haiku-blunt',
    styleId: 'normal',
    extendedOverthinking: false,
    project: null,
    settings: { userName: 'Human', sycophancy: 50, caveats: 20, rustUrge: 0 },
    attachments: [],
    onUpdate: (u) => { snippet = u.content; }
  });
  const ms = Math.round(performance.now() - start);
  return { ms, model: res.resolvedModel, preview: (res.content || snippet).slice(0, 90) };
}
