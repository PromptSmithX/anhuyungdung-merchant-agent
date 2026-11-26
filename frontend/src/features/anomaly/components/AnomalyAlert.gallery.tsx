import { DetectAnomalyOutputSchema } from '@/contracts';
import raw from '@/data/mock/fixtures/tiem-banh-an-nhien/detect_anomaly.json';
import { AnomalyAlert, AnomalyAlertSkeleton, AnomalyAlertEmpty, AnomalyAlertError } from './AnomalyAlert';

const data = DetectAnomalyOutputSchema.parse(raw);
const none = { hasAnomaly: false, anomalies: [], isSimulated: true as const };

function Label({ children }: { children: React.ReactNode }) {
  return <h3 className="text-caption font-bold text-text-muted uppercase mt-2">{children}</h3>;
}

export function AnomalyAlertGallery() {
  return (
    <div className="flex flex-col gap-3 p-4 bg-bg">
      <Label>AnomalyAlert — đầy đủ</Label>
      <AnomalyAlert data={data} />
      <Label>AnomalyAlert — compact</Label>
      <div className="w-72">
        <AnomalyAlert data={data} compact />
      </div>
      <Label>Không có bất thường</Label>
      <AnomalyAlert data={none} />
      <Label>Loading</Label>
      <AnomalyAlertSkeleton />
      <Label>Empty</Label>
      <AnomalyAlertEmpty />
      <Label>Error</Label>
      <AnomalyAlertError onRetry={() => undefined} />
    </div>
  );
}

export default AnomalyAlertGallery;
