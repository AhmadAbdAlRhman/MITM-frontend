import { EXPERIMENTS, OBSERVATION_POINTS } from '../config/lab';

// The evidence file is hand-edited, so anything malformed counts as "Not recorded".
const RECORDABLE = new Set(EXPERIMENTS.filter(e => e.implemented).map(e => e.id));
const SEGMENTS = new Set(OBSERVATION_POINTS.map(p => p.id));
const OUTCOMES = new Set(['as-expected', 'not-as-expected']);

const hasText = (v) => typeof v === 'string' && v.trim() !== '';
const time = (record) => Date.parse(record.completedAt);

export function validRecords(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(r =>
      r && RECORDABLE.has(r.experimentId) &&
      hasText(r.actualResult) && hasText(r.evidence) &&
      hasText(r.completedAt) && !Number.isNaN(time(r))
    )
    .map(r => ({
      experimentId: r.experimentId,
      actualResult: r.actualResult,
      completedAt: r.completedAt,
      evidence: r.evidence,
      outcome: OUTCOMES.has(r.outcome) ? r.outcome : undefined,
      observations: Array.isArray(r.observations)
        ? r.observations.filter(o => o && SEGMENTS.has(o.segment) && hasText(o.note))
        : [],
    }));
}

export const latestRecord = (records) =>
  records.reduce((best, r) => (!best || time(r) > time(best) ? r : best), null);

export const getRecord = (records, experimentId) =>
  latestRecord(records.filter(r => r.experimentId === experimentId));
