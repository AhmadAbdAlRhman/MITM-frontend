import { useState, useCallback } from 'react';
import { Send, Plus, Trash2, Clock, CheckCircle, XCircle } from 'lucide-react';
import client from '../../api/client';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import { formatDuration, statusColor } from '../../utils/format';
import './ApiTesting.css';

const HTTP_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'];

const PRESET_ENDPOINTS = [
  { label: 'Health Check', method: 'GET', path: '/health' },
  { label: 'Traffic Records', method: 'GET', path: '/traffic?limit=20&offset=0' },
  { label: 'Traffic Statistics', method: 'GET', path: '/traffic/stats' },
];

function parseHeaders(headerStr) {
  const headers = {};
  headerStr.split('\n').forEach(line => {
    const idx = line.indexOf(':');
    if (idx > 0) {
      const key = line.slice(0, idx).trim();
      const val = line.slice(idx + 1).trim();
      if (key) headers[key] = val;
    }
  });
  return headers;
}

export default function ApiTesting() {
  const [method, setMethod]       = useState('GET');
  const [path, setPath]           = useState('/health');
  const [headersText, setHeaders] = useState('Content-Type: application/json');
  const [bodyText, setBody]       = useState('');
  const [loading, setLoading]     = useState(false);
  const [response, setResponse]   = useState(null);
  const [error, setError]         = useState(null);

  const send = useCallback(async () => {
    if (!path.trim()) return;
    setLoading(true);
    setError(null);
    setResponse(null);
    const start = Date.now();
    try {
      const headers = parseHeaders(headersText);
      let data;
      if (['POST', 'PUT', 'PATCH'].includes(method) && bodyText.trim()) {
        try { data = JSON.parse(bodyText); } catch { data = bodyText; }
      }
      const res = await client.request({ method, url: path, headers, data });
      setResponse({
        status:  res.status,
        statusText: res.statusText,
        headers: res.headers,
        data:    res.data,
        duration: Date.now() - start,
      });
    } catch (err) {
      setError({
        status:  err.response?.status || 0,
        statusText: err.response?.statusText || 'Network Error',
        data:    err.response?.data || { error: err.message },
        duration: Date.now() - start,
      });
    } finally {
      setLoading(false);
    }
  }, [method, path, headersText, bodyText]);

  const isSuccess = response && response.status >= 200 && response.status < 300;
  const result    = response || error;

  return (
    <div className="api-testing">
      <div className="page-header">
        <h2 className="page-title">API Testing Lab</h2>
        <p className="page-subtitle">Send requests directly to the backend API endpoints</p>
      </div>

      {/* Presets */}
      <Card title="Quick Endpoints" subtitle="Documented backend endpoints">
        <div className="api-testing__presets">
          {PRESET_ENDPOINTS.map(p => (
            <button
              key={p.label}
              className="preset-btn"
              onClick={() => { setMethod(p.method); setPath(p.path); }}
            >
              <span className={`method-tag method-tag--${p.method.toLowerCase()}`}>{p.method}</span>
              <span className="preset-btn__path">{p.path}</span>
              <span className="preset-btn__label">{p.label}</span>
            </button>
          ))}
        </div>
      </Card>

      {/* Request Builder */}
      <Card title="Request Builder">
        <div className="api-testing__builder">
          <div className="api-testing__url-row">
            <select
              className="method-select"
              value={method}
              onChange={e => setMethod(e.target.value)}
              aria-label="HTTP Method"
            >
              {HTTP_METHODS.map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <input
              className="url-input"
              type="text"
              value={path}
              onChange={e => setPath(e.target.value)}
              placeholder="/api/endpoint"
              aria-label="Endpoint path"
              onKeyDown={e => e.key === 'Enter' && send()}
            />
            <Button icon={Send} onClick={send} loading={loading} disabled={!path.trim()}>
              Send
            </Button>
          </div>

          <div className="api-testing__panels">
            <div className="api-testing__panel">
              <label className="panel-label">Request Headers</label>
              <textarea
                className="code-textarea"
                value={headersText}
                onChange={e => setHeaders(e.target.value)}
                placeholder="Header-Name: value"
                rows={4}
                spellCheck={false}
                aria-label="Request headers"
              />
            </div>
            {['POST', 'PUT', 'PATCH'].includes(method) && (
              <div className="api-testing__panel">
                <label className="panel-label">Request Body (JSON)</label>
                <textarea
                  className="code-textarea"
                  value={bodyText}
                  onChange={e => setBody(e.target.value)}
                  placeholder='{"key": "value"}'
                  rows={6}
                  spellCheck={false}
                  aria-label="Request body"
                />
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Response */}
      {result && (
        <Card
          title="Response"
          badge={
            <div className="response-meta">
              <span className={`status-code status-code--${statusColor(result.status)}`}>
                {isSuccess ? <CheckCircle size={13}/> : <XCircle size={13}/>}
                {result.status} {result.statusText}
              </span>
              <span className="response-duration">
                <Clock size={12}/> {formatDuration(result.duration)}
              </span>
            </div>
          }
        >
          <div className="api-testing__response">
            {result.headers && (
              <div className="response-section">
                <span className="panel-label">Response Headers</span>
                <pre className="code-block">
                  {Object.entries(result.headers)
                    .map(([k, v]) => `${k}: ${v}`)
                    .join('\n')}
                </pre>
              </div>
            )}
            <div className="response-section">
              <span className="panel-label">Response Body</span>
              <pre className="code-block code-block--response">
                {JSON.stringify(result.data, null, 2)}
              </pre>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
