import { env } from '../../config/env.js';
import { logger } from '../../utils/logger.js';
import { stripCodeFences } from './text.js';

export function isGeminiEnabled() {
  return Boolean(env.geminiApiKey);
}

function extractText(payload) {
  const parts = payload?.candidates?.[0]?.content?.parts || [];
  return parts
    .filter((part) => !part.thought)
    .map((part) => part.text || '')
    .join('')
    .trim();
}

async function requestModel(model, prompt, { temperature = 0.2, maxOutputTokens = 4096 } = {}) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), env.aiTimeoutMs);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.geminiApiKey },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature,
          maxOutputTokens,
          responseMimeType: 'application/json',
          ...(model.startsWith('gemini-3') ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
        },
        safetySettings: [
          { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_ONLY_HIGH' },
          { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_ONLY_HIGH' },
          { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_ONLY_HIGH' },
          { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_ONLY_HIGH' },
        ],
      }),
    });

    if (!response.ok) {
      const detail = await response.text();
      throw new Error(`Gemini ${response.status}: ${detail.slice(0, 400)}`);
    }

    const payload = await response.json();
    const text = extractText(payload);
    if (!text) throw new Error('Gemini devolvio una respuesta vacía.');
    return text;
  } finally {
    clearTimeout(timeout);
  }
}

async function callGemini(prompt, options = {}) {
  if (!isGeminiEnabled()) return null;

  const models = [...new Set([env.geminiModel, ...env.geminiFallbackModels].filter(Boolean))];
  let lastError = null;

  for (const model of models) {
    try {
      return await requestModel(model, prompt, options);
    } catch (error) {
      lastError = error;
      logger.warn(`Gemini fallo con ${model}; se intenta el siguiente modelo`, { error: error.message });
    }
  }

  throw lastError || new Error('Gemini no está disponible.');
}

export async function geminiJson(prompt, options) {
  const text = await callGemini(prompt, options);
  if (!text) return null;
  const cleaned = stripCodeFences(text);
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1) {
    logger.warn('Gemini no devolvio JSON reconocible', { preview: cleaned.slice(0, 300) });
    return null;
  }
  try {
    return JSON.parse(cleaned.slice(start, end + 1));
  } catch (error) {
    logger.warn('JSON inválido de Gemini', { error: error.message });
    return null;
  }
}

