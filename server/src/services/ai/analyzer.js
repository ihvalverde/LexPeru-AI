import { prisma } from '../../lib/prisma.js';
import { logger } from '../../utils/logger.js';
import { geminiJson, isGeminiEnabled } from './gemini.js';
import { analyzeWithRules, rankArticles } from './mock.js';
import { detectArea, truncate } from './text.js';

const RISKS = ['bajo', 'medio', 'alto', 'crítico'];

const GENERIC_STEPS = {
  CIVIL: [
    ['Recopilar pruebas', 'Reúna contratos, comprobantes, comunicaciones y cualquier documento que acredite los hechos.', 'Ciudadano', 15, 'Antes de iniciar', 'Art. 196 CPC'],
    ['Requerimiento a la contraparte', 'Envíe una carta notarial o comunicación formal requiriendo el cumplimiento.', 'Notaría / Abogado', 7, '5 a 15 días', 'Art. 1428 CC'],
    ['Conciliación extrajudicial', 'Intente un acuerdo conciliatorio en un centro autorizado.', 'Centro de Conciliación', 30, 'Hasta 30 días', 'Ley 26872'],
    ['Demanda judicial', 'Presente la demanda ante el juzgado competente dentro del plazo de prescripción.', 'Juzgado Civil', 30, 'Según materia', 'Arts. 424 y 425 CPC'],
    ['Audiencia y sentencia', 'Acredite sus pretensiones en audiencia y solicite la ejecución de la sentencia.', 'Juzgado Civil', 90, 'Según proceso', 'CPC'],
  ],
  PENAL: [
    ['Denuncia', 'Presente la denuncia ante la comisaría o fiscalía con toda la evidencia disponible.', 'Comisaría / Fiscalía', 1, 'Inmediato', 'Art. 326 CPP'],
    ['Diligencias preliminares', 'Aporte pruebas y solicite las diligencias urgentes que correspondan.', 'Fiscalía Penal', 20, 'Hasta 60 días', 'Art. 330 CPP'],
    ['Investigación preparatoria', 'La fiscalía reúne pruebas y determina responsabilidades.', 'Fiscalía Penal', 120, 'Plazo legal', 'Art. 336 CPP'],
    ['Etapa intermedia y juicio oral', 'Se controla la acusación y se realiza el juicio oral.', 'Juzgado Penal', 90, 'Según agenda', 'CPP'],
    ['Sentencia y reparación civil', 'Solicite la reparación civil y la ejecución de la sentencia.', 'Juzgado Penal', 30, 'Según proceso', 'Arts. 394 y 416 CPP'],
  ],
  LABORAL: [
    ['Reunir pruebas laborales', 'Conserve contrato, boletas, correos y registros de asistencia.', 'Trabajador', 10, 'Inmediato', 'Art. 26 Constitución'],
    ['Carta notarial al empleador', 'Requiera el pago o la reposición y guarde el cargo de entrega.', 'Notaría', 7, '5 a 10 días', 'Art. 27 Constitución'],
    ['Conciliación administrativa', 'Acuda al MTPE o SUNAFIL según la materia.', 'MTPE / SUNAFIL', 20, 'Hasta 30 días', 'Ley 29497'],
    ['Demanda laboral', 'Presente la demanda ante el juzgado de trabajo competente.', 'Juzgado de Trabajo', 30, 'Prescripción: 4 años', 'Ley 29497'],
    ['Audiencia y sentencia', 'Actúe pruebas en audiencia única y solicite ejecución si corresponde.', 'Juzgado de Trabajo', 60, 'Según proceso', 'Ley 29497'],
  ],
  FAMILIA: [
    ['Reunir documentación familiar', 'Partida de nacimiento, DNI, comprobantes de gastos y datos del obligado.', 'Ciudadano', 10, 'Antes de demandar', 'Art. 472 CC'],
    ['Conciliación o DEMUNA', 'Intente un acuerdo sobre pensión, tenencia o visitas.', 'DEMUNA / Centro de Conciliación', 15, 'Hasta 30 días', 'Ley 26872'],
    ['Demanda', 'Presente la demanda ante el juzgado de familia o paz letrado.', 'Juzgado de Familia', 20, 'Según materia', 'CC y CPC'],
    ['Audiencia única', 'Acredite necesidades y capacidades económicas.', 'Juzgado de Familia', 45, 'Según calendario', 'CPC'],
    ['Sentencia y ejecución', 'Solicite descuento por planilla o ejecución forzada.', 'Juzgado de Familia', 30, 'Según proceso', 'CPC'],
  ],
  CONSTITUCIONAL: [
    ['Identificar la vulneración', 'Precise el derecho fundamental afectado y la autoridad responsable.', 'Ciudadano / Abogado', 5, 'Plazo: 60 días para amparo', 'Art. 44 CPConst.'],
    ['Agotar vías previas', 'Verifique si debe agotar la vía administrativa o si existe excepción.', 'Entidad pública', 20, 'Según procedimiento', 'Art. 45 CPConst.'],
    ['Demanda constitucional', 'Presente la demanda de amparo o habeas corpus con la prueba pertinente.', 'Juzgado Constitucional', 10, 'Plazo: 60 días', 'Art. 200 Constitución'],
    ['Admisibilidad y audiencia', 'El juez califica la demanda y convoca audiencia única.', 'Juzgado Constitucional', 15, 'Según calendario', 'CPConst.'],
    ['Sentencia y apelación', 'Impugne la sentencia si es adversa y evalúe el recurso ante el TC.', 'Sala / Tribunal Constitucional', 60, 'Según plazos', 'CPConst.'],
  ],
  ADMINISTRATIVO: [
    ['Revisar el acto administrativo', 'Identifique la autoridad, el acto y los plazos de impugnación.', 'Ciudadano', 5, 'Plazo legal', 'Ley 27444'],
    ['Recurso administrativo', 'Interponga los recursos de reconsideración o apelación.', 'Entidad pública', 15, '15 días', 'Ley 27444'],
    ['Agotar la vía administrativa', 'Espere la resolución expresa o el silencio administrativo.', 'Entidad pública', 30, 'Según procedimiento', 'Ley 27444'],
    ['Demanda contencioso administrativa', 'Presente la demanda ante el juez competente.', 'Juzgado Contencioso Administrativo', 30, 'Plazo legal', 'Ley 27584'],
    ['Sentencia y ejecución', 'Solicite el cumplimiento de la sentencia.', 'Juzgado Contencioso Administrativo', 90, 'Según proceso', 'Ley 27584'],
  ],
};

async function getCandidateArticles({ description, area, take = 10 }) {
  const all = await prisma.legalArticle.findMany({
    where: { isActive: true },
    include: { category: true },
  });
  let pool = all;
  if (area) {
    const filtered = all.filter((article) => article.category?.area === area);
    if (filtered.length >= 4) pool = filtered;
  }
  return rankArticles(pool, description, area, take);
}

function buildPrompt({ description, area, urgency, location, categories, candidates }) {
  const articles = candidates.map(({ article }) => ({
    articleId: article.id,
    code: article.code,
    number: article.articleNumber,
    title: article.title,
    summary: article.summary,
    keywords: article.keywords,
  }));
  const categoryList = categories.map((category) => ({ slug: category.slug, name: category.name, area: category.area }));

  return `Eres un abogado peruano senior especializado en orientación legal ciudadana. Analiza el siguiente relato y devuelve UNICAMENTE un objeto JSON valido, sin markdown ni texto adicional.

REGLAS:
- Usa solo artículos de la lista proporcionada. Copia exactamente el articleId.
- No inventes hechos, montos, fechas ni normas.
- La orientación es preliminar; no emitas una sentencia ni garantices resultados.
- Responde en español claro y ciudadano.
- "detectedArea" debe ser uno de: CIVIL, PENAL, LABORAL, FAMILIA, CONSTITUCIONAL, ADMINISTRATIVO.
- "categorySlug" debe ser uno de los slugs de categorías o null.
- "riskLevel" debe ser: bajo, medio, alto o crítico.
- Genera entre 4 y 7 pasos procesales reales del sistema peruano, en orden, con plazos referenciales en días.

CATEGORÍAS DISPONIBLES:
${JSON.stringify(categoryList)}

ARTÍCULOS DISPONIBLES:
${JSON.stringify(articles)}

DATOS DEL CASO:
- Area sugerida: ${area}
- Urgencia (1-5): ${urgency}
- Ubicación: ${location || 'No especificada'}
- Relato: ${truncate(description, 4000)}

ESQUEMA JSON DE RESPUESTA:
{
  "summary": "resumen ciudadano de 3 a 5 frases",
  "detectedArea": "CIVIL|PENAL|LABORAL|FAMILIA|CONSTITUCIONAL|ADMINISTRATIVO",
  "categorySlug": "slug o null",
  "confidence": 0.0,
  "riskLevel": "bajo|medio|alto|crítico",
  "entities": { "people": [], "organizations": [], "amounts": [], "dates": [], "locations": [], "legalConcepts": [] },
  "route": {
    "vía": "vía procesal",
    "authority": "autoridad competente",
    "estimatedDuration": "duración estimada",
    "prescription": "plazo de prescripción",
    "recommendations": ["acción 1", "acción 2", "acción 3"]
  },
  "articles": [{ "articleId": "id exacto", "relevance": 0.9, "reasoning": "por que aplica" }],
  "steps": [
    { "title": "paso", "description": "explicación", "authority": "autoridad", "deadlineDays": 10, "deadlineLabel": "10 días", "legalBasis": "norma" }
  ]
}`;
}

function clamp(value, min, max, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, number));
}

function sanitizeDeadline(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return null;
  return Math.min(3650, Math.max(0, Math.round(number)));
}

function sanitizeSteps(steps, fallbackSteps) {
  const source = Array.isArray(steps) ? steps.filter((step) => step && typeof step.title === 'string' && step.title.trim()) : [];
  const chosen = source.length >= 3 ? source.slice(0, 8) : fallbackSteps;
  return chosen.map((step, index) => ({
    order: index + 1,
    title: String(step.title).slice(0, 160),
    description: String(step.description || 'Paso procesal referencial.').slice(0, 1200),
    authority: step.authority ? String(step.authority).slice(0, 160) : null,
    deadlineDays: sanitizeDeadline(step.deadlineDays),
    deadlineLabel: step.deadlineLabel ? String(step.deadlineLabel).slice(0, 80) : null,
    legalBasis: step.legalBasis ? String(step.legalBasis).slice(0, 200) : null,
  }));
}

async function stepsFromTemplates(categoryId, area) {
  if (categoryId) {
    const templates = await prisma.processTemplate.findMany({
      where: { categoryId },
      orderBy: { order: 'asc' },
    });
    if (templates.length) {
      return templates.map((step) => ({
        order: step.order,
        title: step.title,
        description: step.description,
        authority: step.authority,
        deadlineDays: step.deadlineDays,
        deadlineLabel: step.deadlineLabel,
        legalBasis: step.legalBasis,
      }));
    }
  }
  return (GENERIC_STEPS[area] || GENERIC_STEPS.CIVIL).map((step, index) => ({
    order: index + 1,
    title: step[0],
    description: step[1],
    authority: step[2],
    deadlineDays: step[3],
    deadlineLabel: step[4],
    legalBasis: step[5],
  }));
}

export async function analyzeCase({ description, area, urgency = 3, location, categoryId }) {
  const categories = await prisma.legalCategory.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } });
  const preferredCategory = categoryId ? categories.find((category) => category.id === categoryId) : null;
  const detectedArea = preferredCategory?.area || area || detectArea(description);
  const candidates = await getCandidateArticles({ description, area: detectedArea });
  const baseline = analyzeWithRules({ description, area: detectedArea, urgency, location, articles: candidates.map((row) => row.article), categories });

  let ai = null;
  if (isGeminiEnabled()) {
    ai = await geminiJson(
      buildPrompt({ description, area: detectedArea, urgency, location, categories, candidates }),
      { temperature: 0.2, maxOutputTokens: 4096 },
    ).catch((error) => {
      logger.warn('Análisis Gemini fallido; se usa el motor local', { error: error.message });
      return null;
    });
  }

  const allowedIds = new Set(candidates.map((row) => row.article.id));
  const aiArticles = Array.isArray(ai?.articles)
    ? ai.articles
        .filter((row) => row && allowedIds.has(row.articleId))
        .slice(0, 6)
        .map((row) => ({
          articleId: row.articleId,
          relevance: clamp(row.relevance, 0.1, 1, 0.6),
          reasoning: typeof row.reasoning === 'string' ? row.reasoning.slice(0, 600) : null,
        }))
    : [];

  const articles = aiArticles.length ? aiArticles : baseline.articles;
  const aiCategory = categories.find(
    (category) => category.slug === ai?.categorySlug && category.area === detectedArea,
  );

  const category =
    preferredCategory ||
    aiCategory ||
    categories.find((item) => item.slug === baseline.categorySlug) ||
    categories.find((item) => item.area === detectedArea) ||
    null;

  const fallbackSteps = await stepsFromTemplates(category?.id, detectedArea);
  const steps = sanitizeSteps(ai?.steps, fallbackSteps);

  const riskLevel = RISKS.includes(ai?.riskLevel) ? ai.riskLevel : baseline.riskLevel;
  const route = {
    via: typeof ai?.route?.via === 'string' ? ai.route.via.slice(0, 200) : baseline.route.via,
    authority: typeof ai?.route?.authority === 'string' ? ai.route.authority.slice(0, 200) : baseline.route.authority,
    estimatedDuration: typeof ai?.route?.estimatedDuration === 'string' ? ai.route.estimatedDuration.slice(0, 120) : baseline.route.estimatedDuration,
    prescription: typeof ai?.route?.prescription === 'string' ? ai.route.prescription.slice(0, 200) : baseline.route.prescription,
    recommendations: Array.isArray(ai?.route?.recommendations)
      ? ai.route.recommendations.filter((item) => typeof item === 'string').slice(0, 6)
      : baseline.route.recommendations,
    riskLevel,
  };

  const aiEntities = ai?.entities && typeof ai.entities === 'object' ? ai.entities : {};
  const pick = (value, max, fallback) => {
    if (!Array.isArray(value)) return fallback;
    const cleaned = value
      .filter((item) => typeof item === 'string' || typeof item === 'number')
      .map(String)
      .slice(0, max);
    return cleaned.length ? cleaned : fallback;
  };
  const entities = {
    people: pick(aiEntities.people, 10, baseline.entities.people),
    organizations: pick(aiEntities.organizations, 10, baseline.entities.organizations),
    amounts: pick(aiEntities.amounts, 10, baseline.entities.amounts),
    dates: pick(aiEntities.dates, 10, baseline.entities.dates),
    locations: pick(aiEntities.locations, 10, baseline.entities.locations),
    legalConcepts: pick(aiEntities.legalConcepts, 15, baseline.entities.legalConcepts),
  };

  return {
    summary: typeof ai?.summary === 'string' && ai.summary.length > 40 ? ai.summary.slice(0, 3000) : baseline.summary,
    detectedArea,
    category,
    categorySlug: category?.slug || null,
    confidence: clamp(ai?.confidence, 0, 1, baseline.confidence),
    riskLevel,
    entities,
    route,
    articles,
    steps,
    engine: ai ? 'gemini' : 'local',
    candidates,
  };
}
