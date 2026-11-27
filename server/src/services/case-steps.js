function normalizeTitle(value = '') {
  return String(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function isStepDone(step) {
  return step?.status === 'COMPLETED' || step?.status === 'SKIPPED';
}

export function mergeStepProgress(previousSteps = [], nextSteps = []) {
  const byTitle = new Map();
  for (const step of previousSteps) {
    const key = normalizeTitle(step.title);
    if (key && !byTitle.has(key)) byTitle.set(key, step);
  }

  return nextSteps.map((step) => {
    const previous = byTitle.get(normalizeTitle(step.title));
    if (!previous) return { ...step, status: step.status || 'PENDING' };
    return {
      ...step,
      status: previous.status,
      notes: previous.notes ?? null,
      completedAt: previous.completedAt ?? null,
      dueDate: previous.dueDate ?? step.dueDate,
    };
  });
}

export function deriveCaseStatus(previousStatus, steps = []) {
  if (previousStatus === 'ARCHIVED') return 'ARCHIVED';
  if (!steps.length) return 'ANALYZED';
  if (steps.every(isStepDone)) return 'RESOLVED';
  if (steps.some((step) => isStepDone(step) || step.status !== 'PENDING')) return 'IN_PROGRESS';
  return 'ANALYZED';
}
