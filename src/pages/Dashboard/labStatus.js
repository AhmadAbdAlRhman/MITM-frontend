export function backendState({ healthStatus, loading, error }) {
  if (loading) return { value: 'Unknown', color: 'yellow', sub: 'Checking…' };
  if (healthStatus?.success === true) return { value: 'Online', color: 'green', sub: 'Health check passed' };
  if (healthStatus?.database) return { value: 'Online', color: 'yellow', sub: 'Health check reports a failure' };
  if (error) return { value: 'Offline', color: 'red', sub: error };
  return { value: 'Unknown', color: 'yellow', sub: 'No health result' };
}

export function databaseState({ healthStatus, loading }) {
  const reported = loading ? undefined : healthStatus?.database;
  if (reported === 'connected') return { value: 'Connected', color: 'green', sub: 'Reported by the backend' };
  if (reported) return { value: 'Disconnected', color: 'red', sub: 'Reported by the backend' };
  return { value: 'Unknown', color: 'yellow', sub: 'Not reported' };
}
