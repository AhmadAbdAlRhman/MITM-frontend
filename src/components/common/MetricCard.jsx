import './MetricCard.css';

export default function MetricCard({ icon: Icon, label, value, sub, color = 'accent', trend }) {
  return (
    <div className={`metric-card metric-card--${color}`}>
      <div className="metric-card__icon">
        {Icon && <Icon size={20} />}
      </div>
      <div className="metric-card__content">
        <span className="metric-card__label">{label}</span>
        <span className="metric-card__value">{value ?? '—'}</span>
        {sub && <span className="metric-card__sub">{sub}</span>}
        {trend && (
          <span className={`metric-card__trend metric-card__trend--${trend.direction}`}>
            {trend.direction === 'up' ? '↑' : '↓'} {trend.value}
          </span>
        )}
      </div>
    </div>
  );
}
