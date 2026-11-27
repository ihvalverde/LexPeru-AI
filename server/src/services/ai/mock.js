import { detectArea, extractEntities, normalizeText, suggestCategorySlug, tokenize, truncate } from './text.js';

export function rankArticles(articles = [], description = '', area = null, take = 6) {
  const tokens = tokenize(description);
  const normalized = normalizeText(description);

  const scored = articles.map((article) => {
    const haystackKeywords = (article.keywords || []).map((keyword) => normalizeText(keyword));
    const title = normalizeText(article.title);
    const summary = normalizeText(article.summary);
    let score = 0;

    for (const token of tokens) {
      if (haystackKeywords.some((keyword) => keyword.includes(token) || token.includes(keyword))) score += 3;
      if (title.includes(token)) score += 2;
      if (summary.includes(token)) score += 1;
    }
    for (const keyword of haystackKeywords) {
      if (keyword.length > 3 && normalized.includes(keyword)) score += 2;
    }
    if (area && article.category?.area === area) score += 1;
    return { article, score };
  });

  const sorted = scored.sort((a, b) => b.score - a.score);
  const withSignal = sorted.filter((row) => row.score > 0);
  const pool = withSignal.length >= 2 ? withSignal : sorted;
  const maxScore = pool[0]?.score || 1;

  return pool.slice(0, take).map(({ article, score }) => ({
    articleId: article.id,
    article,
    relevance: Number(Math.min(0.97, 0.55 + 0.4 * (score / maxScore)).toFixed(2)),
    matchedKeywords: (article.keywords || []).filter((keyword) => normalized.includes(normalizeText(keyword))).slice(0, 5),
  }));
}

const AREA_ROUTES = {
  CIVIL: {
    via: 'Vía civil - proceso de conocimiento o abreviado',
    authority: 'Juzgado Civil o Juzgado de Paz Letrado',
    estimatedDuration: '6 a 18 meses',
    prescription: '10 años para acciones personales (art. 2001 CC)',
    recommendations: [
      'Reunir el contrato y todas las comunicaciones con la otra parte.',
      'Enviar una carta notarial de requerimiento antes de demandar.',
      'Evaluar la conciliación extrajudicial como paso previo.',
    ],
  },
  PENAL: {
    via: 'Vía penal - denuncia e investigación preparatoria',
    authority: 'Fiscalía Penal y Juzgado Penal',
    estimatedDuration: '8 a 24 meses',
    prescription: 'Según la gravedad y el tipo penal',
    recommendations: [
      'Presentar la denuncia de inmediato y conservar evidencia digital.',
      'Solicitar medidas de protección si existe riesgo para la víctima.',
      'Evaluar la constitución en actor civil para la reparación.',
    ],
  },
  LABORAL: {
    via: 'Vía laboral - proceso ordinario laboral',
    authority: 'Juzgado de Trabajo o Juzgado de Paz Letrado Laboral',
    estimatedDuration: '8 a 14 meses',
    prescription: '4 años para creditos laborales',
    recommendations: [
      'Reunir boletas, contrato y pruebas de la relación laboral.',
      'Enviar carta notarial al empleador y guardar el cargo.',
      'Acudir a conciliación del MTPE antes de la demanda.',
    ],
  },
  FAMILIA: {
    via: 'Vía familia - proceso único o de alimentos',
    authority: 'Juzgado de Familia o Juzgado de Paz Letrado',
    estimatedDuration: '4 a 12 meses',
    prescription: 'Sin prescripción para alimentos de menores',
    recommendations: [
      'Reunir partida de nacimiento y comprobantes de gastos.',
      'Solicitar pensión provisional al admitirse la demanda.',
      'Considerar conciliación o DEMUNA antes de judicializar.',
    ],
  },
  CONSTITUCIONAL: {
    via: 'Vía constitucional - amparo o habeas corpus',
    authority: 'Juzgado Constitucional y Tribunal Constitucional',
    estimatedDuration: '6 a 18 meses',
    prescription: '60 días para la demanda de amparo',
    recommendations: [
      'Identificar con precisión el derecho fundamental vulnerado.',
      'Agotar la vía administrativa cuando sea exigible.',
      'Evaluar una medida cautelar para evitar daños irreparables.',
    ],
  },
  ADMINISTRATIVO: {
    via: 'Vía contencioso administrativa',
    authority: 'Juzgado Contencioso Administrativo',
    estimatedDuration: '10 a 24 meses',
    prescription: 'Según el acto administrativo impugnado',
    recommendations: [
      'Revisar los plazos de impugnación administrativa.',
      'Solicitar copia del expediente administrativo.',
      'Evaluar medidas cautelares frente a la ejecución del acto.',
    ],
  },
};

function riskFromUrgency(urgency = 3) {
  if (urgency >= 5) return 'crítico';
  if (urgency >= 4) return 'alto';
  if (urgency >= 3) return 'medio';
  return 'bajo';
}

export function analyzeWithRules({ description, area, urgency = 3, location, articles = [], categories = [] }) {
  const detectedArea = area || detectArea(description);
  const entities = extractEntities(description);
  const categorySlug = suggestCategorySlug(description);
  const category =
    categories.find((item) => item.slug === categorySlug && item.area === detectedArea) ||
    categories.find((item) => item.area === detectedArea) ||
    null;
  const ranked = rankArticles(articles, description, detectedArea, 5);
  const route = AREA_ROUTES[detectedArea] || AREA_ROUTES.CIVIL;
  const concepts = entities.legalConcepts.slice(0, 5);
  const conceptText = concepts.length ? concepts.join(', ') : 'una controversia legal';

  const summary = [
    `El relato se enmarca preliminarmente en el área ${detectedArea.toLowerCase()}`,
    category ? `, categoría "${category.name}"` : '',
    ` y describe hechos vinculados con ${conceptText}.`,
    location ? ` Se identifica como lugar relevante: ${location}.` : '',
    ` La urgencia declarada es ${urgency}/5, por lo que el riesgo preliminar se califica como ${riskFromUrgency(urgency)}.`,
    ranked.length
      ? ` Se identificaron ${ranked.length} normas potencialmente aplicables, entre ellas ${ranked.slice(0, 3).map((row) => `${row.article.code === 'CONSTITUCION' ? 'Const.' : row.article.code === 'CIVIL' ? 'Art.' : row.article.code === 'PENAL' ? 'Art.' : ''} ${row.article.articleNumber}`).join(', ')}.`
      : '',
    ' Este análisis es orientativo y no reemplaza la evaluación de un abogado.',
  ].join('');

  return {
    summary,
    detectedArea,
    categorySlug: category?.slug || null,
    entities,
    confidence: Number(Math.min(0.9, 0.6 + ranked.length * 0.04).toFixed(2)),
    riskLevel: riskFromUrgency(urgency),
    route: {
      via: route.via,
      authority: route.authority,
      estimatedDuration: route.estimatedDuration,
      prescription: route.prescription,
      recommendations: route.recommendations,
      riskLevel: riskFromUrgency(urgency),
    },
    articles: ranked.map((row) => ({
      articleId: row.articleId,
      relevance: row.relevance,
      reasoning: row.matchedKeywords.length
        ? `Coincide con los términos: ${row.matchedKeywords.join(', ')}.`
        : 'Norma relacionada con el área y los hechos narrados.',
    })),
    steps: [],
  };
}

const TYPE_TITLES = {
  CARTA_NOTARIAL: 'Carta notarial de requerimiento',
  DEMANDA: 'Demanda judicial',
  DENUNCIA: 'Denuncia penal',
  SOLICITUD: 'Solicitud legal',
  CARTA_RECLAMO: 'Carta de reclamo',
  RECURSO: 'Recurso de apelación',
  CONTRATO: 'Borrador de contrato',
  OTRO: 'Documento legal',
};

export function documentTitle(type, legalCase) {
  return `${TYPE_TITLES[type] || TYPE_TITLES.OTRO} - ${legalCase.reference}`;
}

export function generateDocumentWithRules({ legalCase, type, user, articles = [] }) {
  const today = new Date().toLocaleDateString('es-PE', { day: '2-digit', month: 'long', year: 'numeric' });
  const client = user?.fullName || '[NOMBRE DEL USUARIO]';
  const dni = user?.dni || '[DNI]';
  const facts = truncate(legalCase.description, 900);
  const basis = articles.length
    ? articles.slice(0, 5).map((row) => {
        const article = row.article || row;
        return `- ${article.code === 'CONSTITUCION' ? 'Constitución Política' : article.code === 'CIVIL' ? 'Código Civil' : article.code === 'PENAL' ? 'Código Penal' : article.code === 'LABORAL' ? 'Norma laboral' : 'Norma'}, artículo ${article.articleNumber}: ${article.title}.`;
      }).join('\n')
    : '- [COMPLETAR: normas aplicables]';

  const header = `${legalCase.location || 'Lima'}, ${today}\n\n`;
  const signature = `\n\nAtentamente,\n\n${client}\nDNI ${dni}\nTeléfono: ${user?.phone || '[TELÉFONO]'}\nEmail: ${user?.email || '[EMAIL]'}\n\n---\nDocumento borrador generado con apoyo de LexPeru AI. Requiere revisión y firma de un abogado antes de su presentación.`;

  const blocks = {
    CARTA_NOTARIAL: `${header}Señores [NOMBRE DEL DESTINATARIO]\nPresente.-\n\nAsunto: Requerimiento formal - ${legalCase.title}\n\nPor medio de la presente, yo, ${client}, identificado con DNI ${dni}, me dirijo a usted para requerirle el cumplimiento de las obligaciones que se detallan a continuación, en relación con los siguientes hechos:\n\n${facts}\n\nFUNDAMENTOS DE DERECHO\n${basis}\n\nEn consecuencia, solicito que en el plazo de cinco (5) días hábiles proceda a [COMPLETAR: cumplimiento, pago o respuesta], bajo apercibimiento de iniciar las acciones legales correspondientes.${signature}`,
    DEMANDA: `${header}SUMILLA: ${legalCase.title}\n\nSeñor JUEZ DEL [JUZGADO COMPETENTE]\n\n${client}, identificado con DNI ${dni}, con domicilio en [DOMICILIO], interpone DEMANDA sobre ${legalCase.title} en contra de [NOMBRE DEL DEMANDADO], con domicilio en [DOMICILIO DEL DEMANDADO], y solicita se declare fundada conforme a los siguientes fundamentos:\n\nI. HECHOS\n${facts}\n\nII. FUNDAMENTOS DE DERECHO\n${basis}\n\nIII. PETITORIO\nSolicito que se declare fundada la demanda y se ordene [COMPLETAR: pretensión concreta], con costas y costos del proceso.\n\nIV. MEDIOS PROBATORIOS\n- [COMPLETAR: documentos, testigos, pericias]\n\nV. ANEXOS\n- Copia del DNI del demandante.\n- [COMPLETAR: anexos].${signature}`,
    DENUNCIA: `${header}Señor FISCAL PROVINCIAL PENAL DE [DISTRITO]\n\n${client}, identificado con DNI ${dni}, denuncia los siguientes hechos:\n\n${facts}\n\nTIPIFICACIÓN PRELIMINAR\n${basis}\n\nSOLICITO\n1. Se disponga la investigación correspondiente.\n2. Se dicten las medidas de protección y cautelares que correspondan.\n3. Se me reconozca como agraviado y se señale fecha para mi declaración.\n\nAdjunto los medios probatorios que acreditan los hechos denunciados.${signature}`,
    SOLICITUD: `${header}Señor [AUTORIDAD DESTINATARIA]\n\n${client}, identificado con DNI ${dni}, solicita lo siguiente en mérito a los hechos que se exponen:\n\n${facts}\n\nFUNDAMENTOS\n${basis}\n\nPOR LO EXPUESTO, solicito [COMPLETAR: petición concreta].${signature}`,
    CARTA_RECLAMO: `${header}Estimados señores [NOMBRE DE LA EMPRESA]:\n\nPor la presente, ${client}, identificado con DNI ${dni}, formula reclamo formal por los siguientes hechos:\n\n${facts}\n\nFUNDAMENTOS\n${basis}\n\nSolicito atender el presente reclamo en el plazo legal de treinta (30) días calendario y comunicarme la decisión por escrito.${signature}`,
    RECURSO: `${header}Señor [ÓRGANO JURISDICCIONAL]\n\nEXPEDIENTE: [NÚMERO]\n\n${client}, identificado con DNI ${dni}, interpone RECURSO DE APELACIÓN contra la resolución [NÚMERO], notificada el [FECHA], solicitando se revoque por los siguientes fundamentos:\n\n${facts}\n\nAGRAVIOS\n${basis}\n\nSolicito se declare fundado el recurso y se revoque la resolución impugnada.${signature}`,
    CONTRATO: `${header}CONTRATO DE [TIPO DE CONTRATO]\n\nConste por el presente documento el contrato que celebran, de una parte, [PARTE A], identificado con DNI/RUC [DOCUMENTO], y de la otra, [PARTE B], identificado con DNI/RUC [DOCUMENTO], en los términos siguientes:\n\nANTECEDENTES\n${facts}\n\nCLÁUSULAS\nPRIMERA: Objeto. [COMPLETAR].\nSEGUNDA: Obligaciones de las partes. [COMPLETAR].\nTERCERA: Plazo y forma de pago. [COMPLETAR].\nCUARTA: Resolución y penalidades. [COMPLETAR].\nQUINTA: Solución de controversias. [COMPLETAR].\n\nFUNDAMENTOS LEGALES\n${basis}${signature}`,
    OTRO: `${header}ASUNTO: ${legalCase.title}\n\n${client}, identificado con DNI ${dni}, expone:\n\n${facts}\n\nFUNDAMENTOS\n${basis}\n\nPor lo expuesto, solicito [COMPLETAR].${signature}`,
  };

  return {
    title: documentTitle(type, legalCase),
    content: blocks[type] || blocks.OTRO,
  };
}

export function chatWithRules({ legalCase, question, articles = [], steps = [] }) {
  const nextStep = steps.find((step) => step.status === 'PENDING' || step.status === 'IN_PROGRESS');
  const articleText = articles
    .slice(0, 4)
    .map((row) => {
      const article = row.article || row;
      return `${article.code === 'CONSTITUCION' ? 'Const.' : 'Art.'} ${article.articleNumber} (${article.title})`;
    })
    .join(', ');
  const normalized = normalizeText(question);

  const pieces = [
    `Sobre tu consulta: "${truncate(question, 220)}"`,
    '',
    `En el caso ${legalCase.reference} ("${legalCase.title}") se identificó un escenario de ${legalCase.area.toLowerCase()}.`,
    legalCase.aiSummary ? `Resumen del análisis: ${truncate(legalCase.aiSummary, 500)}` : '',
    articleText ? `Normas relevantes: ${articleText}.` : '',
    nextStep
      ? `El siguiente paso procesal sugerido es "${nextStep.title}"${nextStep.dueDate ? ` con referencia al ${new Date(nextStep.dueDate).toLocaleDateString('es-PE')}` : ''}.`
      : '',
  ];

  if (normalized.includes('plazo') || normalized.includes('prescrip')) {
    pieces.push('Los plazos dependen de la vía y del acto procesal. Revisa la línea de tiempo del caso y verifica la fecha de notificación o del hecho para no perder tu derecho.');
  }
  if (normalized.includes('documento') || normalized.includes('carta') || normalized.includes('demanda')) {
    pieces.push('Puedes generar un borrador desde la pestana Documentos del caso; el texto incluira campos [COMPLETAR] que debes revisar con un abogado.');
  }
  if (normalized.includes('costo') || normalized.includes('abogado')) {
    pieces.push('La app ofrece orientación preliminar. Para presentar escritos o asumir la defensa necesitas un abogado habilitado o los servicios de defensa pública/consultorio jurídico gratuito.');
  }

  pieces.push('', 'Esta respuesta es orientativa y no constituye asesoría legal formal.');
  return pieces.filter((line) => line !== '').join('\n');
}
