import { BookOpen } from 'lucide-react';
import Card from '../../components/common/Card';
import NetworkPath from '../../components/lab/NetworkPath';
import { THESIS_TITLE, EXPERIMENTS } from '../../config/lab';
import './Methodology.css';

const SECTIONS = [
  {
    title: 'Research Objectives',
    items: [
      'Evaluate which data is exposed when TLS is terminated at a reverse proxy and the request is forwarded to the backend over unencrypted HTTP.',
      'Compare what can be observed on the encrypted client-to-proxy segment, inside the proxy, and on the proxy-to-backend segment.',
      'Assess validation of the server certificate by the client, with an untrusted certificate and with a trusted laboratory CA.',
      'Derive defensive recommendations for reverse proxy deployments.',
    ],
  },
  {
    title: 'Laboratory Architecture',
    items: [
      'Client (192.168.56.20) connects to the Kali Nginx reverse proxy (192.168.56.10) over HTTPS in the TLS experiment.',
      'The proxy terminates TLS and forwards the request to the Ubuntu backend (192.168.56.30:8080) over HTTP.',
      'The Node.js/Express backend stores data in MySQL on the same Ubuntu host.',
      'The network is an isolated host-only segment (192.168.56.0/24) with no internet exposure.',
      'All data used is synthetic. No real users, credentials or production systems are involved.',
    ],
  },
  {
    title: 'Experiments',
    items: EXPERIMENTS.map(e =>
      `Experiment ${e.id}, ${e.name}${e.implemented ? '' : ' (planned)'}: ${e.expected}.`
    ),
  },
  {
    title: 'Evaluation Metrics',
    items: [
      'Synthetic fields readable at each observation point.',
      'Result of certificate validation in each TLS experiment.',
      'Difference between expected and recorded results.',
    ],
  },
  {
    title: 'Limitations',
    items: [
      'Observing the proxy-to-backend segment assumes access to that network segment.',
      'Plaintext inside the proxy follows from TLS termination by design.',
      'Results come from a small virtual laboratory and are not a measurement of production networks.',
      'The direct TLS baseline is planned and not yet implemented.',
      'This dashboard is not a packet capture tool; observations are recorded manually from capture evidence.',
    ],
  },
  {
    title: 'Defensive Measures',
    items: [
      'Re-encrypt traffic between the proxy and the backend (TLS on the upstream connection) and verify the backend certificate.',
      'Use mutual TLS between the proxy and the backend.',
      'Isolate the proxy-to-backend network segment and restrict who can access it.',
      'Minimise the sensitive data carried in requests and responses.',
      'Harden the proxy host and keep sensitive values out of its logs.',
    ],
  },
  {
    title: 'Future Work',
    items: [
      'Transparent Proxy interception scenarios.',
      'SSL Stripping and the effect of HSTS.',
      'Interactive interception tools such as mitmproxy and Burp Suite.',
    ],
  },
];

export default function Methodology() {
  return (
    <div className="methodology">
      <div className="page-header">
        <h2 className="page-title">Research Methodology</h2>
        <p className="page-subtitle">{THESIS_TITLE}</p>
      </div>

      <div className="methodology__notice">
        <BookOpen size={15} />
        This is an authorized research project in an isolated laboratory environment using synthetic data.
      </div>

      <Card title="Architecture Overview">
        <NetworkPath />
      </Card>

      <div className="methodology__sections">
        {SECTIONS.map(section => (
          <section key={section.title} aria-label={section.title}>
            <Card title={section.title}>
              <ul className="methodology__list">
                {section.items.map(item => (
                  <li key={item} className="methodology__list-item">{item}</li>
                ))}
              </ul>
            </Card>
          </section>
        ))}
      </div>
    </div>
  );
}
