import Card from '../../components/common/Card';
import MetricCard from '../../components/common/MetricCard';
import ErrorAlert from '../../components/common/ErrorAlert';
import LoadingSpinner from '../../components/common/LoadingSpinner';

// Renders whatever the backend reports, without assuming field names.
const humanize = (key) =>
  key
    .replace(/_/g, ' ')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/\b\w/g, (c) => c.toUpperCase());

function describe(value) {
  if (Array.isArray(value)) return value.map(describe).join(' · ') || '—';
  if (value && typeof value === 'object') {
    return Object.entries(value).map(([k, v]) => `${k}: ${describe(v)}`).join(' · ') || '—';
  }
  return String(value ?? '—');
}

export default function TrafficStats({ data, loading, error, onRetry }) {
  const entries = Object.entries(data ?? {});
  const isGroup = ([, value]) => value !== null && typeof value === 'object';
  const metrics = entries.filter((e) => !isGroup(e));
  const groups = entries.filter(isGroup);

  return (
    <Card title="Statistics">
      {loading && <LoadingSpinner label="Loading statistics..." />}
      {error && <ErrorAlert title="Could not load statistics" message={error} onRetry={onRetry} />}
      {metrics.length > 0 && (
        <div className="traffic-stats">
          {metrics.map(([key, value]) => (
            <MetricCard key={key} label={humanize(key)} value={describe(value)} />
          ))}
        </div>
      )}
      {groups.length > 0 && (
        <dl className="traffic-stats__groups">
          {groups.map(([key, value]) => (
            <div key={key}>
              <dt>{humanize(key)}</dt>
              <dd>{describe(value)}</dd>
            </div>
          ))}
        </dl>
      )}
    </Card>
  );
}
