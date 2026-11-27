import './Card.css';

export default function Card({ title, subtitle, children, className = '', actions, badge }) {
  return (
    <div className={`card ${className}`}>
      {(title || actions || badge) && (
        <div className="card__header">
          <div className="card__header-left">
            {title && <h3 className="card__title">{title}</h3>}
            {subtitle && <p className="card__subtitle">{subtitle}</p>}
          </div>
          {(actions || badge) && (
            <div className="card__header-right">
              {badge}
              {actions}
            </div>
          )}
        </div>
      )}
      <div className="card__body">{children}</div>
    </div>
  );
}
