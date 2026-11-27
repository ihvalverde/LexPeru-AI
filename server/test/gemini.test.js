import test from 'node:test';
import assert from 'node:assert/strict';
import { env } from '../src/config/env.js';
import { geminiJson } from '../src/services/ai/gemini.js';

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

test('usa el modelo de respaldo cuando el principal devuelve 503', async () => {
  const originalFetch = global.fetch;
  const original = {
    apiKey: env.geminiApiKey,
    model: env.geminiModel,
    fallbackModels: env.geminiFallbackModels,
  };
  const calls = [];

  global.fetch = async (url) => {
    calls.push(String(url));
    if (calls.length === 1) return jsonResponse({ error: { message: 'busy' } }, 503);
    return jsonResponse({ candidates: [{ content: { parts: [{ text: '{"reply":"ok"}' }] } }] });
  };

  env.geminiApiKey = 'test-key';
  env.geminiModel = 'gemini-test-primary';
  env.geminiFallbackModels = ['gemini-test-fallback'];

  try {
    const result = await geminiJson('responde JSON');
    assert.deepEqual(result, { reply: 'ok' });
    assert.equal(calls.length, 2);
    assert.match(calls[0], /gemini-test-primary/);
    assert.match(calls[1], /gemini-test-fallback/);
  } finally {
    global.fetch = originalFetch;
    env.geminiApiKey = original.apiKey;
    env.geminiModel = original.model;
    env.geminiFallbackModels = original.fallbackModels;
  }
});

test('propaga el error cuando todos los modelos fallan', async () => {
  const originalFetch = global.fetch;
  const original = {
    apiKey: env.geminiApiKey,
    model: env.geminiModel,
    fallbackModels: env.geminiFallbackModels,
  };

  global.fetch = async () => jsonResponse({ error: { message: 'busy' } }, 503);
  env.geminiApiKey = 'test-key';
  env.geminiModel = 'gemini-test-primary';
  env.geminiFallbackModels = [];

  try {
    await assert.rejects(() => geminiJson('responde JSON'), /Gemini 503/);
  } finally {
    global.fetch = originalFetch;
    env.geminiApiKey = original.apiKey;
    env.geminiModel = original.model;
    env.geminiFallbackModels = original.fallbackModels;
  }
});
