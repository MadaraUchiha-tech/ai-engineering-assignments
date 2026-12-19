import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { ChatOpenAI } from '@langchain/openai';

export class LlmConfigError extends Error {}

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
