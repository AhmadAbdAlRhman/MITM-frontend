import { Fragment } from 'react';
import { Monitor, Server, HardDrive, Database, Lock, Unlock, ArrowRight } from 'lucide-react';
import { NODES, LINKS } from '../../config/lab';
import './NetworkPath.css';

const ICONS = { client: Monitor, proxy: Server, backend: HardDrive, database: Database };

const linkMeta = {
  true:  { tone: 'green', label: 'Encrypted',     icon: Lock },
  false: { tone: 'red',   label: 'Not encrypted', icon: Unlock },
  null:  { tone: 'muted', label: 'Local to Ubuntu', icon: null },
};

const statusTone = { Connected: 'green', Disconnected: 'red', Unknown: 'yellow' };

// Addresses and protocols are configuration; only the database link has a live source.
export default function NetworkPath({ databaseStatus = 'Unknown' }) {
  return (
    <ol className="network-path" aria-label="Laboratory network path">
      {NODES.map((node, i) => {
        const Icon = ICONS[node.id];
        const link = LINKS[i];
        const meta = link && linkMeta[link.encrypted];
        const status = link?.id === 'backend-database' ? databaseStatus : 'Unknown';
        return (
          <Fragment key={node.id}>
            <li className={`network-path__node ${node.id === 'proxy' ? 'network-path__node--focus' : ''}`}>
              <Icon size={20} />
              <strong>{node.name}</strong>
              <span className="network-path__address">{node.address}</span>
              {node.id === 'proxy' && <span className="network-path__note">TLS terminates here</span>}
            </li>
            {link && (
              <li className={`network-path__link network-path__link--${meta.tone}`}>
                <span className="network-path__protocol">
                  {meta.icon && <meta.icon size={12} />}
                  <span>{link.protocol}</span>
                </span>
                <ArrowRight size={16} className="network-path__arrow" />
                <span className="network-path__encryption">{meta.label}</span>
                <span className={`network-path__status network-path__status--${statusTone[status]}`}>
                  Status: {status}
                </span>
              </li>
            )}
          </Fragment>
        );
      })}
    </ol>
  );
}
