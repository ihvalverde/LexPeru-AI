import test from 'node:test';
import assert from 'node:assert/strict';
import { detectArea, suggestCategorySlug } from '../src/services/ai/text.js';

const CASES = [
  {
    name: 'despido verbal',
    text: 'Mi empleador me despidio verbalmente despues de tres anos, sin carta ni pago de beneficios.',
    area: 'LABORAL',
    category: 'laboral-despido',
  },
  {
    name: 'robo con violencia',
    text: 'Me robaron el celular con violencia en la calle y hice la denuncia en la fiscalia.',
    area: 'PENAL',
    category: 'penal-patrimonio',
  },
  {
    name: 'pension de alimentos',
    text: 'El padre de mi hija no paga la pension de alimentos desde hace seis meses.',
    area: 'FAMILIA',
    category: 'familia-alimentos',
  },
  {
    name: 'contrato de alquiler',
    text: 'Firme un contrato de alquiler y el inquilino lleva cuatro meses sin pagar la deuda.',
    area: 'CIVIL',
    category: 'civil-contratos',
  },
  {
    name: 'accidente e indemnizacion',
    text: 'Sufri un accidente de transito y quiero una indemnizacion por los danos causados.',
    area: 'CIVIL',
    category: 'civil-danos',
  },
  {
    name: 'CTS y gratificaciones',
    text: 'Me despidieron y no me pagaron la CTS ni las gratificaciones de julio.',
    area: 'LABORAL',
    category: 'laboral-despido',
  },
  {
    name: 'amparo por debido proceso',
    text: 'Vulneraron mi derecho al debido proceso y quiero presentar una demanda de amparo.',
    area: 'CONSTITUCIONAL',
    category: 'constitucional-amparo',
  },
  {
    name: 'sancion municipal',
    text: 'La municipalidad me impuso una sancion y no admitio mi recurso de apelacion administrativo.',
    area: 'ADMINISTRATIVO',
    category: 'administrativo-procedimiento',
  },
];

for (const item of CASES) {
  test(`detecta area y categoria: ${item.name}`, () => {
    assert.equal(detectArea(item.text), item.area);
    assert.equal(suggestCategorySlug(item.text), item.category);
  });
}
