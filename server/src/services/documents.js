import { geminiJson, isGeminiEnabled } from './ai/gemini.js';
import { documentTitle, generateDocumentWithRules } from './ai/mock.js';
import { truncate } from './ai/text.js';

const TYPE_LABELS = {
  DEMANDA: 'demanda judicial',
  CARTA_NOTARIAL: 'carta notarial de requerimiento',
  CARTA_RECLAMO: 'carta de reclamo',
  SOLICITUD: 'solicitud legal',
  DENUNCIA: 'denuncia penal',
  RECURSO: 'recurso de apelación',
  CONTRATO: 'borrador de contrato',
  OTRO: 'documento legal',
};

function buildPrompt({ legalCase, type, user }) {
  const articles = legalCase.articles.slice(0, 8).map((row) => ({
    code: row.article.code,
    number: row.article.articleNumber,
    title: row.article.title,
    summary: row.article.summary,
  }));

  return `Eres un abogado peruano redactor. Genera un borrador formal de ${TYPE_LABELS[type] || 'documento legal'} en español jurídico peruano. Devuelve SOLO JSON con las claves "title" y "content".

REGLAS ESTRICTAS:
- No inventes hechos, montos, fechas, nombres ni números de expediente. Usa marcadores [COMPLETAR: ...] cuando falte información.
- No inventes artículos; cita solo las normas proporcionadas.
- Estructura formal: lugar y fecha, destinatario, sumilla/asunto, hechos, fundamentos de derecho, petitorio, firma.
- Redacta en texto plano con saltos de línea (\\n). No uses markdown.
- Incluye al final una línea de advertencia indicando que es un borrador que requiere revisión de un abogado.
- Extensión sugerida: 500 a 1200 palabras.

DATOS DEL CASO:
- Referencia: ${legalCase.reference}
- Título: ${legalCase.title}
- Area: ${legalCase.area}
- Relato: ${truncate(legalCase.description, 2500)}
- Resumen del análisis: ${truncate(legalCase.aiSummary || '', 1000)}
- Vía procesal: ${JSON.stringify(legalCase.legalRoute || {})}
- Usuario: ${user?.fullName || '[NOMBRE]'} - DNI ${user?.dni || '[DNI]'} - ${user?.email || '[EMAIL]'} - ${user?.phone || '[TELÉFONO]'}
- Normas aplicables: ${JSON.stringify(articles)}

Devuelve exclusivamente el JSON.`;
}

export async function generateLegalDocument({ legalCase, type, user }) {
  const fallback = generateDocumentWithRules({ legalCase, type, user, articles: legalCase.articles });

  if (!isGeminiEnabled()) {
    return { ...fallback, engine: 'local' };
  }

  const result = await geminiJson(buildPrompt({ legalCase, type, user }), {
    temperature: 0.35,
    maxOutputTokens: 4096,
  }).catch(() => null);

  if (result && typeof result.content === 'string' && result.content.length > 200) {
    return {
      title: typeof result.title === 'string' && result.title.trim() ? result.title.trim().slice(0, 160) : documentTitle(type, legalCase),
      content: result.content.trim(),
      engine: 'gemini',
    };
  }

  return { ...fallback, engine: 'local' };
}
