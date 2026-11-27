import test from 'node:test';
import assert from 'node:assert/strict';
import { buildDocumentPdf } from '../src/services/pdf.js';

test('genera un PDF valido con encabezados, listas y pie de pagina', async () => {
  const buffer = await buildDocumentPdf({
    document: {
      id: 'doc-test',
      title: 'Carta notarial de prueba',
      createdAt: new Date('2026-11-02T00:00:00.000Z'),
      content: [
        'Arequipa, 02 de noviembre de 2026',
        '',
        'ASUNTO: Requerimiento formal',
        '',
        'I. HECHOS',
        'Los hechos ocurrieron el 01 de octubre.',
        '- Documento uno',
        '- Documento dos',
      ].join('\n'),
    },
    legalCase: { reference: 'LEX-2026-TEST01', title: 'Caso de prueba' },
    user: { fullName: 'Maria Quispe', dni: '12345678' },
  });

  assert.ok(Buffer.isBuffer(buffer));
  assert.ok(buffer.length > 1000);
  assert.equal(buffer.subarray(0, 5).toString('latin1'), '%PDF-');
});
