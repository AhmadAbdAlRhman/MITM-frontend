import Card from '../../components/common/Card';
import evidence from '../../data/experimentEvidence.json';
import { OBSERVATION_POINTS } from '../../config/lab';
import { validRecords } from '../../utils/evidence';

export default function ExposureComparison() {
  const observations = validRecords(evidence).flatMap(record =>
    record.observations.map(o => ({ ...o, experimentId: record.experimentId }))
  );

  return (
    <Card title="Encrypted and unencrypted segments" subtitle="Expected from the design, compared with recorded observations">
      <div className="comparison-table-wrap">
        <table className="comparison-table" aria-label="Exposure comparison">
          <thead>
            <tr><th>Segment</th><th>Encrypted</th><th>Expected visibility</th><th>Observed</th></tr>
          </thead>
          <tbody>
            {OBSERVATION_POINTS.map(point => {
              const seen = observations.filter(o => o.segment === point.id);
              return (
                <tr key={point.id}>
                  <td>{point.label}</td>
                  <td className={point.encrypted ? 'text-green' : 'text-red'}>{point.encrypted ? 'Yes' : 'No'}</td>
                  <td>{point.expectedVisibility}</td>
                  <td>
                    {seen.length === 0
                      ? <span className="text-yellow">Not recorded</span>
                      : seen.map((o, i) => (
                          <p key={i}>{o.note} <small>(Experiment {o.experimentId}, manually recorded)</small></p>
                        ))}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
