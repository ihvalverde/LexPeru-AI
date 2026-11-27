const STOPWORDS = new Set([
  'para', 'pero', 'porque', 'como', 'cuando', 'donde', 'este', 'esta', 'estos', 'estas', 'aquel',
  'aquella', 'desde', 'hasta', 'entre', 'sobre', 'tambien', 'tambien', 'hace', 'todo', 'toda',
  'todos', 'todas', 'otro', 'otra', 'otros', 'otras', 'mas', 'menos', 'muy', 'sin', 'con', 'por',
  'los', 'las', 'del', 'que', 'una', 'uno', 'unos', 'unas', 'sus', 'nuestro', 'nuestra', 'ellos',
  'ellas', 'usted', 'ustedes', 'sido', 'esto', 'eso', 'esa', 'ese', 'han', 'haber', 'tiene', 'tienen',
  'hacer', 'hizo', 'estoy', 'esta', 'estan', 'estaba', 'fue', 'son', 'ser', 'era', 'mi', 'mis',
  'su', 'su', 'le', 'les', 'me', 'te', 'se', 'lo', 'la', 'el', 'de', 'en', 'a', 'y', 'o', 'u',
  'al', 'es', 'un', 'una', 'no', 'si', 'ya', 'nos', 'les', 'les',
]);

export function normalizeText(text = '') {
  return String(text)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s.,/%-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenize(text = '') {
  return [
    ...new Set(
      normalizeText(text)
        .replace(/[.,/%-]/g, ' ')
        .split(' ')
        .filter((word) => word.length > 3 && !STOPWORDS.has(word)),
    ),
  ];
}

const AREA_KEYWORDS = {
  LABORAL: ['despido', 'trabajo', 'trabajador', 'empleador', 'sueldo', 'salario', 'remuneracion', 'cts', 'gratificacion', 'vacaciones', 'contrato laboral', 'empresa', 'jornada', 'hostigamiento', 'renuncia', 'utilidades', 'sunafil'],
  PENAL: ['robo', 'hurto', 'estafa', 'delito', 'denuncia', 'fiscalia', 'agresion', 'lesion', 'violencia', 'amenaza', 'arma', 'victima', 'penal', 'carcel', 'detencion', 'apoderamiento'],
  FAMILIA: ['alimentos', 'pension', 'tenencia', 'divorcio', 'hijo', 'hija', 'menor', 'visita', 'familia', 'matrimonio', 'custodia', 'patria potestad'],
  CONSTITUCIONAL: ['amparo', 'constitucional', 'debido proceso', 'libertad', 'habeas', 'derecho fundamental', 'discriminacion', 'igualdad', 'tribunal constitucional'],
  ADMINISTRATIVO: ['acto administrativo', 'procedimiento administrativo', 'silencio administrativo', 'recurso de apelacion', 'reconsideracion', 'contencioso administrativo', 'entidad publica', 'municipalidad', 'sunat', 'licencia', 'clausura', 'sancion administrativa'],
  CIVIL: ['contrato', 'deuda', 'incumplimiento', 'arrendamiento', 'alquiler', 'indemnizacion', 'dano', 'accidente', 'obligacion', 'compraventa', 'garantia', 'letra de cambio', 'pagare', 'propiedad', 'desalojo', 'posesion', 'herencia', 'sucesion'],
};

const AREA_STEMS = {
  LABORAL: ['despid', 'trabaj', 'emplead', 'sueldo', 'salario', 'remuner', 'cts', 'gratific', 'vacacion', 'laboral', 'empresa', 'jornada', 'hostig', 'renunci', 'utilidad', 'sunafil', 'beneficio'],
  PENAL: ['robo', 'robar', 'rob', 'hurt', 'estaf', 'delit', 'denunci', 'fiscal', 'agres', 'lesion', 'violenc', 'amenaz', 'arma', 'victim', 'penal', 'carcel', 'detenc', 'apoderamiento', 'feminicid', 'homicid'],
  FAMILIA: ['aliment', 'pension', 'tenenci', 'divorci', 'hij', 'menor', 'visit', 'famili', 'matrimoni', 'custodi', 'patria potestad'],
  CONSTITUCIONAL: ['ampar', 'constitucional', 'debido proceso', 'libertad', 'habeas', 'derecho fundamental', 'discrimin', 'igualdad', 'tribunal constitucional'],
  ADMINISTRATIVO: ['administrativ', 'contencioso', 'municipal', 'sunat', 'entidad publica', 'acto administrativo', 'silencio administrativo', 'reconsideracion', 'licencia', 'clausura', 'sancion', 'expediente administrativo'],
  CIVIL: ['contrat', 'deud', 'incumpl', 'arrend', 'alquil', 'indemniz', 'dano', 'accident', 'obligacion', 'compravent', 'garant', 'letra de cambio', 'pagare', 'propiedad', 'desalojo', 'posesion', 'herencia', 'sucesion'],
};

function wordsOf(text) {
  return text.split(/[^a-z0-9]+/).filter(Boolean);
}

function scoreStems(words, text, stems) {
  let score = 0;
  for (const stem of stems) {
    if (stem.includes(' ')) {
      if (text.includes(stem)) score += 2;
    } else if (words.some((word) => word.startsWith(stem))) {
      score += 1;
    }
  }
  return score;
}

export function detectArea(description = '') {
  const text = normalizeText(description);
  const words = wordsOf(text);
  let best = { area: 'CIVIL', score: 0 };
  for (const [area, stems] of Object.entries(AREA_STEMS)) {
    const score = scoreStems(words, text, stems);
    if (score > best.score) best = { area, score };
  }
  return best.area;
}

const CATEGORY_RULES = [
  { slug: 'laboral-despido', stems: ['despid', 'trabaj', 'emplead', 'cts', 'gratific', 'vacacion', 'remuner', 'sueldo', 'sunafil', 'jornada', 'laboral', 'beneficio'] },
  { slug: 'penal-patrimonio', stems: ['robo', 'robar', 'rob', 'hurt', 'estaf', 'apoderamiento', 'patrimonio', 'apropiacion', 'fraude'] },
  { slug: 'penal-lesiones', stems: ['lesion', 'agres', 'violenc', 'golpe', 'amenaz', 'feminicid', 'arma'] },
  { slug: 'familia-alimentos', stems: ['aliment', 'pension', 'tenenci', 'divorci', 'hij', 'visit', 'custodi', 'menor'] },
  { slug: 'administrativo-procedimiento', stems: ['administrativ', 'contencioso', 'municipal', 'sunat', 'acto administrativo', 'silencio administrativo', 'reconsideracion', 'licencia', 'clausura', 'sancion'] },
  { slug: 'civil-contratos', stems: ['contrat', 'deud', 'incumpl', 'arrend', 'alquil', 'pagare', 'letra de cambio', 'obligacion'] },
  { slug: 'civil-danos', stems: ['dano', 'indemniz', 'accident', 'responsabilidad', 'perjuicio'] },
  { slug: 'constitucional-amparo', stems: ['ampar', 'constitucional', 'habeas', 'debido proceso', 'discrimin', 'libertad'] },
];

export function suggestCategorySlug(description = '') {
  const text = normalizeText(description);
  const words = wordsOf(text);
  let best = { slug: null, score: 0 };
  for (const rule of CATEGORY_RULES) {
    const score = scoreStems(words, text, rule.stems);
    if (score > best.score) best = { slug: rule.slug, score };
  }
  return best.slug;
}

export function extractEntities(description = '') {
  const text = String(description);
  const amounts = [...text.matchAll(/(?:S\/\.?\s*)?(\d{1,3}(?:[.,]\d{3})*(?:[.,]\d{2})?)\s*(?:soles|s\/\.?|nuevos soles)/gi)]
    .map((match) => match[0].trim())
    .slice(0, 8);
  const dates = [...text.matchAll(/\b(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})\b|\b(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre)(?:\s+de\s+\d{4})?/gi)]
    .map((match) => match[0].trim())
    .slice(0, 8);
  const dnis = [...text.matchAll(/\b\d{8}\b/g)].map((match) => match[0]).slice(0, 5);
  const phones = [...text.matchAll(/(?:\+51\s?)?9\d{2}\s?\d{3}\s?\d{3}/g)].map((match) => match[0]).slice(0, 5);
  const emails = [...text.matchAll(/[\w.+-]+@[\w-]+\.[\w.]+/g)].map((match) => match[0]).slice(0, 5);
  const locations = [...text.matchAll(/\b(Lima|Arequipa|Trujillo|Cusco|Piura|Chiclayo|Huancayo|Iquitos|Puno|Tacna|Junin|Callao|La Libertad|Lambayeque)\b/gi)]
    .map((match) => match[0])
    .filter((value, index, list) => list.findIndex((item) => item.toLowerCase() === value.toLowerCase()) === index)
    .slice(0, 5);
  const concepts = [];
  for (const [, keywords] of Object.entries(AREA_KEYWORDS)) {
    for (const keyword of keywords) {
      if (keywords.length && normalizeText(text).includes(keyword) && !concepts.includes(keyword)) {
        concepts.push(keyword);
      }
    }
  }
  return {
    amounts: [...new Set(amounts)],
    dates: [...new Set(dates)],
    dnis,
    phones,
    emails,
    locations,
    legalConcepts: concepts.slice(0, 12),
    people: [],
    organizations: [],
  };
}

export function stripCodeFences(text = '') {
  return String(text)
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

export function truncate(text = '', max = 600) {
  const value = String(text).trim();
  return value.length <= max ? value : `${value.slice(0, max)}...`;
}
