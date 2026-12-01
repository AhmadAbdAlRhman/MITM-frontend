// Fixed lab facts and experiment design. Nothing here is a measured result:
// live state comes from the backend, results from data/experimentEvidence.json.

export const THESIS_TITLE =
  'Evaluating Data Exposure Risks in TLS-Terminating Reverse Proxy Architectures';

export const NODES = [
  { id: 'client',   name: 'Client',            address: '192.168.56.20' },
  { id: 'proxy',    name: 'Kali Nginx Proxy',  address: '192.168.56.10' },
  { id: 'backend',  name: 'Ubuntu Backend',    address: '192.168.56.30:8080' },
  { id: 'database', name: 'MySQL Database',    address: 'Hosted on Ubuntu' },
];

// In path order: LINKS[i] connects NODES[i] to NODES[i + 1].
export const LINKS = [
  { id: 'client-proxy',     protocol: 'HTTPS', encrypted: true },
  { id: 'proxy-backend',    protocol: 'HTTP',  encrypted: false },
  { id: 'backend-database', protocol: 'MySQL', encrypted: null },
];

export const EXPERIMENTS = [
  {
    id: 'A',
    name: 'Direct TLS Baseline',
    expected: 'Client completes TLS directly with the backend, with no proxy in the path',
    implemented: false,
  },
  { id: 'B', name: 'Untrusted Certificate',  expected: 'TLS validation should fail',    implemented: true },
  { id: 'C', name: 'Trusted Laboratory CA',  expected: 'TLS validation should succeed', implemented: true },
];

export const OBSERVATION_POINTS = [
  {
    id: 'client-proxy',
    label: 'Network: Client → Kali proxy',
    encrypted: true,
    expectedVisibility: 'Connection metadata (addresses, ports, sizes, timing). HTTP content is encrypted.',
  },
  {
    id: 'inside-proxy',
    label: 'Inside the Kali proxy, after TLS termination',
    encrypted: false,
    expectedVisibility: 'Full HTTP request and response in plaintext, by design of TLS termination.',
  },
  {
    id: 'proxy-backend',
    label: 'Network: Kali proxy → Ubuntu backend',
    encrypted: false,
    expectedVisibility: 'Full HTTP content, to anyone able to capture traffic on this segment.',
  },
];
