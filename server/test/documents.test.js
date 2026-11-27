import test from 'node:test';
import assert from 'node:assert/strict';
import { documentTitle, generateDocumentWithRules } from '../src/services/ai/mock.js';

const legalCase = {
  reference: 'LEX-2026-TEST01',
  title: 'Indemnizacion por accidente de transito',
  description: 'Un vehiculo impacto mi automovil y sufri danos materiales.',
  location: 'Arequipa',
  articles: [],
};

const user = {
  fullName: 'Maria Quispe',
  dni: '12345678',
  phone: '999888777',
  email: 'maria@example.com',
};

test('el documento usa la ubicacion del caso y no Lima por defecto', () => {
  const generated = generateDocumentWithRules({
    legalCase,
    type: 'CARTA_NOTARIAL',
    user,
    articles: [],
  });

  assert.match(generated.content, /^Arequipa, /);
  assert.doesNotMatch(generated.content, /^Lima, /);
  assert.match(generated.content, /LEX-2026-TEST01|Indemnizacion/);
});

test('el documento cita solo las normas recibidas', () => {
  const generated = generateDocumentWithRules({
    legalCase,
    type: 'DEMANDA',
    user,
    articles: [
      { article: { code: 'CIVIL', articleNumber: '1969', title: 'Responsabilidad extracontractual' } },
    ],
  });

  assert.match(generated.content, /Código Civil, artículo 1969/);
  assert.doesNotMatch(generated.content, /Código Penal/);
});

test('documentTitle usa la referencia del caso', () => {
  assert.match(documentTitle('DEMANDA', legalCase), /LEX-2026-TEST01/);
});
