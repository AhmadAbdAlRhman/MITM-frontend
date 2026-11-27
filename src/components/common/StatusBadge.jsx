import './StatusBadge.css';

const variants = {
  online:    { label: 'Online',    color: 'green' },
  offline:   { label: 'Offline',   color: 'red' },
  connected: { label: 'Connected', color: 'green' },
  error:     { label: 'Error',     color: 'red' },
  warning:   { label: 'Warning',   color: 'yellow' },
  pending:   { label: 'Pending',   color: 'yellow' },
  unknown:   { label: 'Unknown',   color: 'muted' },
  active:    { label: 'Active',    color: 'green' },
  inactive:  { label: 'Inactive',  color: 'muted' },
};

export default function StatusBadge({ status, label, pulse = false }) {
  const variant = variants[status] || variants.unknown;
  const displayLabel = label || variant.label;

  return (
    <span className={`status-badge status-badge--${variant.color}`}>
      <span className={`status-badge__dot${pulse ? ' status-badge__dot--pulse' : ''}`} />
      {displayLabel}
    </span>
  );
}
