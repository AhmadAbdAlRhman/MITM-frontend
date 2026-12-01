import { Download } from 'lucide-react';
import Button from '../../components/common/Button';
import ExperimentCard from './ExperimentCard';
import { experimentStatus } from './experimentStatus';
import evidence from '../../data/experimentEvidence.json';
import { EXPERIMENTS } from '../../config/lab';
import { validRecords, getRecord } from '../../utils/evidence';
import { exportJSON, exportCSV } from '../../utils/exportData';
import './Experiments.css';

const CSV_HEADERS = ['id', 'name', 'status', 'expected', 'actual', 'completedAt', 'evidence'];

export default function Experiments() {
  const records = validRecords(evidence);
  const experiments = EXPERIMENTS.map(experiment => ({
    experiment,
    record: getRecord(records, experiment.id),
  }));

  const rows = experiments.map(({ experiment, record }) => ({
    id: experiment.id,
    name: experiment.name,
    status: experimentStatus(experiment, record),
    expected: experiment.expected,
    actual: record?.actualResult ?? 'Not recorded',
    completedAt: record?.completedAt ?? '',
    evidence: record?.evidence ?? '',
  }));

  return (
    <div className="experiments">
      <div className="page-header">
        <h2 className="page-title">Experiments</h2>
        <p className="page-subtitle">
          Expected results come from the experiment design. Actual results appear only once evidence is recorded.
        </p>
      </div>

      <div className="experiments__toolbar">
        <Button icon={Download} variant="secondary" size="sm" onClick={() => exportJSON(rows, 'experiments.json')}>
          Export JSON
        </Button>
        <Button icon={Download} variant="secondary" size="sm" onClick={() => exportCSV(rows, CSV_HEADERS, 'experiments.csv')}>
          Export CSV
        </Button>
      </div>

      <div className="experiments__grid">
        {experiments.map(({ experiment, record }) => (
          <ExperimentCard key={experiment.id} experiment={experiment} record={record} />
        ))}
      </div>
    </div>
  );
}
