import { useState } from 'react';
import { Search, Eye, EyeOff, AlertTriangle } from 'lucide-react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';
import ExposureComparison from './ExposureComparison';
import './DataLeakage.css';

// Synthetic patterns for lab-only analysis
const PATTERNS = [
  { id: 'email',       label: 'Email Address',       regex: /[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/g,     severity: 'medium' },
  { id: 'creditcard',  label: 'Credit Card Number',  regex: /\b(?:\d[ -]?){13,16}\b/g,                                 severity: 'critical' },
  { id: 'ssn',         label: 'SSN (US)',             regex: /\b\d{3}-\d{2}-\d{4}\b/g,                                  severity: 'critical' },
  { id: 'jwt',         label: 'JWT Token',            regex: /eyJ[A-Za-z0-9_\-]{10,}\.[A-Za-z0-9_\-]+\.[A-Za-z0-9_\-]+/g, severity: 'high' },
  { id: 'apikey',      label: 'API Key Pattern',      regex: /(?:api[_-]?key|token|secret)["\s:=]+[A-Za-z0-9_\-]{16,}/gi, severity: 'high' },
  { id: 'ipaddress',   label: 'IPv4 Address',         regex: /\b(?:\d{1,3}\.){3}\d{1,3}\b/g,                           severity: 'low' },
];

const SEVERITY_ORDER = { critical: 0, high: 1, medium: 2, low: 3 };

const DEMO_INPUT = `{
  "user": "john.doe@example.com",
  "password": "secret123",
  "credit_card": "4111 1111 1111 1111",
  "api_key": "sk-prod-xK9mQpL3rT2vY8nZ4wA1",
  "server": "192.168.56.30",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyMTIzIn0.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c"
}`;

function redact(value) {
  if (!value) return '';
  if (value.length <= 4) return '****';
  return value.slice(0, 2) + '***' + value.slice(-2);
}

function analyzeText(text) {
  const findings = [];
  for (const pattern of PATTERNS) {
    const matches = [...text.matchAll(pattern.regex)];
    for (const match of matches) {
      findings.push({
        id: `${pattern.id}-${match.index}`,
        type: pattern.id,
        label: pattern.label,
        severity: pattern.severity,
        value: match[0],
        redacted: redact(match[0]),
        position: match.index,
      });
    }
  }
  findings.sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]);
  return findings;
}

const severityMeta = {
  critical: { color: 'red',    label: 'Critical' },
  high:     { color: 'orange', label: 'High' },
  medium:   { color: 'yellow', label: 'Medium' },
  low:      { color: 'accent', label: 'Low' },
};

export default function DataLeakage() {
  const [input, setInput]       = useState(DEMO_INPUT);
  const [findings, setFindings] = useState([]);
  const [analyzed, setAnalyzed] = useState(false);
  const [showValues, setShowValues] = useState(false);

  function runAnalysis() {
    setFindings(analyzeText(input));
    setAnalyzed(true);
  }

  const counts = { critical: 0, high: 0, medium: 0, low: 0 };
  findings.forEach(f => counts[f.severity]++);

  return (
    <div className="data-leakage">
      <div className="page-header">
        <h2 className="page-title">Data Leakage Analysis</h2>
        <p className="page-subtitle">
          What synthetic response data can be observed on each part of the path.
          <strong style={{ color: 'var(--color-red)', marginLeft: 6 }}>
            Do not paste real personal or credential data.
          </strong>
        </p>
      </div>

      <ExposureComparison />

      <div className="data-leakage__notice">
        <AlertTriangle size={15} />
        The analyzer below checks pasted synthetic text; it does not capture network traffic.
        Pattern matching runs entirely in the browser and nothing is transmitted.
      </div>

      {/* Input */}
      <Card
        title="Payload Input"
        subtitle="Paste synthetic lab payload below"
        badge={<StatusBadge status="warning" label="Synthetic data" />}
        actions={
          <Button icon={Search} onClick={runAnalysis} disabled={!input.trim()}>
            Analyze
          </Button>
        }
      >
        <textarea
          className="data-leakage__textarea"
          value={input}
          onChange={e => { setInput(e.target.value); setAnalyzed(false); }}
          placeholder="Paste synthetic payload here..."
          rows={10}
          spellCheck={false}
          aria-label="Payload input"
        />
      </Card>

      {/* Results */}
      {analyzed && (
        <>
          <div className="data-leakage__summary">
            {Object.entries(counts).map(([sev, count]) => (
              <div key={sev} className={`severity-count severity-count--${severityMeta[sev].color}`}>
                <span className="severity-count__value">{count}</span>
                <span className="severity-count__label">{severityMeta[sev].label}</span>
              </div>
            ))}
          </div>

          <Card
            title={`Findings (${findings.length})`}
            actions={
              <button
                className="toggle-btn"
                onClick={() => setShowValues(v => !v)}
                aria-label={showValues ? 'Hide values' : 'Show values'}
              >
                {showValues ? <EyeOff size={14}/> : <Eye size={14}/>}
                {showValues ? 'Hide Values' : 'Show Values'}
              </button>
            }
          >
            {findings.length === 0 ? (
              <p style={{ color: 'var(--color-text-muted)', textAlign: 'center', padding: '32px 0' }}>
                No sensitive patterns detected in the payload.
              </p>
            ) : (
              <div className="data-leakage__findings">
                {findings.map(f => (
                  <div key={f.id} className={`finding-row finding-row--${severityMeta[f.severity].color}`}>
                    <span className={`finding-severity finding-severity--${severityMeta[f.severity].color}`}>
                      {severityMeta[f.severity].label}
                    </span>
                    <span className="finding-label">{f.label}</span>
                    <code className="finding-value">
                      {showValues ? f.value : f.redacted}
                    </code>
                    <span className="finding-pos">pos: {f.position}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
