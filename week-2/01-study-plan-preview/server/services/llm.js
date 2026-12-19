import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { ChatOpenAI } from '@langchain/openai';

export class LlmConfigError extends Error {}

const COHERE_UNSUPPORTED = ['n', 'presence_penalty', 'frequency_penalty', 'stream_options', 'logit_bias'];

/**
 * Cohere's OpenAI-compatible endpoint rejects a few OpenAI-only fields, and
 * LangChain always sends `n`. This wrapper rewrites the JSON body before the
 * request leaves the app, so the LangChain client can stay untouched.
 */
async function cohereCompatibleFetch(url, init = {}) {
  let text = null;
  if (typeof init.body === 'string') text = init.body;
  else if (init.body && typeof init.body === 'object' && init.body.byteLength !== undefined) {
    text = Buffer.from(init.body).toString('utf8');
  }
  if (text) {
    try {
      const payload = JSON.parse(text);
      for (const field of COHERE_UNSUPPORTED) delete payload[field];
      const headers = new Headers(init.headers || {});
      headers.delete('content-length');
      init = { ...init, headers, body: JSON.stringify(payload) };
    } catch {
      // not JSON: forward untouched
    }
  }
  return fetch(url, init);
}




/**
 * One reusable LangChain invocation layer for the whole app. The rest of the
 * code only knows "call the model with a system prompt and a user prompt and
 * give me plain text", so the provider can change without touching services.
 */
export function getChatModel() {
  const provider = (process.env.LLM_PROVIDER || 'groq').toLowerCase();

  if (provider === 'groq') {
    if (!process.env.GROQ_API_KEY) throw new LlmConfigError('GROQ_API_KEY is not configured');
    return new ChatOpenAI({
      apiKey: process.env.GROQ_API_KEY,
      model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
      temperature: 0.4,
      configuration: { baseURL: 'https://api.groq.com/openai/v1' },
    });
  }

  if (provider === 'cohere') {
    if (!process.env.COHERE_API_KEY) throw new LlmConfigError('COHERE_API_KEY is not configured');
    // Cohere exposes an OpenAI-compatible endpoint, so the same LangChain client works.
    return new ChatOpenAI({
      apiKey: process.env.COHERE_API_KEY,
      model: process.env.COHERE_MODEL || 'command-a-03-2025',
      temperature: 0.4,
      maxRetries: 2,
      // Cohere's OpenAI-compatible endpoint rejects a few OpenAI-only fields
      // (n, presence_penalty, frequency_penalty, stream_options), so strip them
      // before the request leaves the app.
      configuration: { baseURL: 'https://api.cohere.ai/compatibility/v1', fetch: cohereCompatibleFetch },
    });
  }

  if (provider === 'gemini') {
    if (!process.env.GEMINI_API_KEY) throw new LlmConfigError('GEMINI_API_KEY is not configured');
    return new ChatGoogleGenerativeAI({
      apiKey: process.env.GEMINI_API_KEY,
      model: process.env.GEMINI_MODEL || 'gemini-2.0-flash',
      temperature: 0.4,
    });
  }

  throw new LlmConfigError(`Unknown LLM_PROVIDER: ${provider}`);
}

/** Returns trimmed plain text, or '' when the provider returned nothing usable. */
export async function invokeText({ systemPrompt, userPrompt }) {
  const model = getChatModel();
  const result = await model.invoke([
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt },
  ]);
  const content = typeof result.content === 'string'
    ? result.content
    : Array.isArray(result.content)
      ? result.content.map((part) => (typeof part === 'string' ? part : part.text || '')).join('')
      : '';
  return content.trim();
}
