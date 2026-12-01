import Card from '../../components/common/Card';
import StatusBadge from '../../components/common/StatusBadge';
import { formatTimestamp } from '../../utils/format';
import { experimentStatus } from './experimentStatus';

const BADGE = { Planned: 'inactive', 'Not recorded': 'pending', Recorded: 'active' };
const OUTCOME = {
  'as-expected': { status: 'active', label: 'As expected' },
  'not-as-expected': { status: 'error', label: 'Not as expected' },
};

export default function ExperimentCard({ experiment, record }) {
  const title = `Experiment ${experiment.id}: ${experiment.name}`;
  const status = experimentStatus(experiment, record);
  const outcome = OUTCOME[record?.outcome];

  return (
    <div role="group" aria-label={title} className="experiment-card">
      <Card title={title} badge={<StatusBadge status={BADGE[status]} label={status} />}>
        <h4 className="panel-label">Expected Result</h4>
        <p className="experiment-card__text">{experiment.expected}</p>

        <h4 className="panel-label">Actual Result</h4>
        {record ? (
          <>
            <p className="experiment-card__text">{record.actualResult}</p>
            {outcome && <StatusBadge {...outcome} />}
            <p className="experiment-card__meta">
              Manually recorded · {formatTimestamp(record.completedAt)}
              <br />
              Evidence: {record.evidence}
            </p>
          </>
        ) : (
          <p className="experiment-card__text experiment-card__text--empty">Not recorded</p>
        )}
      </Card>
    </div>
  );
}
