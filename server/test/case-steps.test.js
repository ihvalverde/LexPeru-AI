import test from 'node:test';
import assert from 'node:assert/strict';
import { deriveCaseStatus, isStepDone, mergeStepProgress } from '../src/services/case-steps.js';

test('isStepDone considera completados y omitidos', () => {
  assert.equal(isStepDone({ status: 'COMPLETED' }), true);
  assert.equal(isStepDone({ status: 'SKIPPED' }), true);
  assert.equal(isStepDone({ status: 'IN_PROGRESS' }), false);
  assert.equal(isStepDone({ status: 'PENDING' }), false);
});

test('mergeStepProgress conserva estado, notas, fecha y vencimiento del paso equivalente', () => {
  const dueDate = new Date('2026-12-01T00:00:00.000Z');
  const completedAt = new Date('2026-11-15T00:00:00.000Z');
  const previous = [
    {
      title: 'Reunir pruebas laborales',
      status: 'COMPLETED',
      notes: 'Tengo las boletas',
      completedAt,
      dueDate,
    },
  ];
  const next = [
    { title: 'Reunir pruebas laborales', status: undefined, dueDate: new Date('2027-01-01T00:00:00.000Z') },
    { title: 'Nuevo paso', status: undefined, dueDate: null },
  ];

  const merged = mergeStepProgress(previous, next);

  assert.equal(merged[0].status, 'COMPLETED');
  assert.equal(merged[0].notes, 'Tengo las boletas');
  assert.equal(merged[0].completedAt, completedAt);
  assert.equal(merged[0].dueDate, dueDate);
  assert.equal(merged[1].status, 'PENDING');
});

test('mergeStepProgress compara titulos sin mayusculas ni tildes', () => {
  const merged = mergeStepProgress(
    [{ title: 'Conciliación extrajudicial', status: 'SKIPPED' }],
    [{ title: 'conciliacion extrajudicial' }],
  );
  assert.equal(merged[0].status, 'SKIPPED');
});

test('deriveCaseStatus conserva archivado y resuelve solo con todos los pasos terminados', () => {
  assert.equal(deriveCaseStatus('ARCHIVED', []), 'ARCHIVED');
  assert.equal(deriveCaseStatus('ANALYZED', []), 'ANALYZED');
  assert.equal(deriveCaseStatus('ANALYZED', [{ status: 'PENDING' }, { status: 'PENDING' }]), 'ANALYZED');
  assert.equal(deriveCaseStatus('ANALYZED', [{ status: 'COMPLETED' }, { status: 'PENDING' }]), 'IN_PROGRESS');
  assert.equal(deriveCaseStatus('ANALYZED', [{ status: 'SKIPPED' }, { status: 'COMPLETED' }]), 'RESOLVED');
});
