export function experimentStatus(experiment, record) {
  if (!experiment.implemented) return 'Planned';
  return record ? 'Recorded' : 'Not recorded';
}
