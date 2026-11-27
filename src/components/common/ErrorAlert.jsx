import { AlertTriangle, RefreshCw } from 'lucide-react';
import './ErrorAlert.css';

export default function ErrorAlert({ title = 'Error', message, onRetry }) {
  return (
    <div className="error-alert" role="alert">
      <AlertTriangle size={18} className="error-alert__icon" />
      <div className="error-alert__content">
        <strong className="error-alert__title">{title}</strong>
        {message && <span className="error-alert__message">{message}</span>}
      </div>
      {onRetry && (
        <button className="error-alert__retry" onClick={onRetry} aria-label="Retry">
          <RefreshCw size={14} />
          Retry
        </button>
      )}
    </div>
  );
}
