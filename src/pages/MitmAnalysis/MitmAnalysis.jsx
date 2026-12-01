import { Shield } from 'lucide-react';
import Card from '../../components/common/Card';
import StatusBadge from '../../components/common/StatusBadge';
import NetworkPath from '../../components/lab/NetworkPath';
import { THESIS_TITLE, OBSERVATION_POINTS } from '../../config/lab';
import './MitmAnalysis.css';

const COMPARISON = [
  { aspect: 'HTTP headers', https: 'Encrypted in transit', http: 'Readable on the segment' },
  { aspect: 'Request and response body', https: 'Encrypted in transit', http: 'Readable on the segment' },
  { aspect: 'Server identity', https: 'Checked through the certificate chain', http: 'Not verified' },
  { aspect: 'Connection metadata', https: 'Observable', http: 'Observable' },
];

export default function MitmAnalysis() {
  return (
    <div className="mitm-analysis">
      <div className="page-header">
        <h2 className="page-title">MITM Analysis</h2>
        <p className="page-subtitle">{THESIS_TITLE}</p>
      </div>

      <div className="mitm-analysis__notice">
        <Shield size={16} />
        <div>
          <strong>Authorized Research Environment Only.</strong>{' '}
          The proxy is part of an isolated laboratory network and handles synthetic data.
        </div>
      </div>

      <Card title="Reverse Proxy Traffic Path" subtitle="TLS ends at the proxy; the request is forwarded to the backend over HTTP">
        <NetworkPath />
      </Card>

      <section>
        <h3 className="section-title">Where data can be observed</h3>
        <ol className="mitm-analysis__points">
          {OBSERVATION_POINTS.map((point, i) => (
            <li key={point.id}>
              <Card>
                <span className="mitm-analysis__step">{i + 1}</span>
                <h4>{point.label}</h4>
                <StatusBadge status={point.encrypted ? 'active' : 'error'} label={point.encrypted ? 'Encrypted' : 'Plaintext'} />
                <p>{point.expectedVisibility}</p>
              </Card>
            </li>
          ))}
        </ol>
      </section>

      <Card title="HTTPS and HTTP segments compared">
        <div className="comparison-table-wrap">
          <table className="comparison-table" aria-label="HTTPS and HTTP segments">
            <thead>
              <tr><th>Aspect</th><th>HTTPS (Client → Proxy)</th><th>HTTP (Proxy → Backend)</th></tr>
            </thead>
            <tbody>
              {COMPARISON.map(row => (
                <tr key={row.aspect}>
                  <td className="comparison-table__aspect">{row.aspect}</td>
                  <td>{row.https}</td>
                  <td>{row.http}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card title="Scope of the claim">
        <p className="mitm-analysis__scope">
          Plaintext inside the proxy is an expected result of TLS termination, not a flaw in TLS. Observing the
          proxy-to-backend segment requires access to that network segment. These are expected properties of the
          design; observed results are recorded separately under Experiments and Data Leakage.
        </p>
      </Card>
    </div>
  );
}
