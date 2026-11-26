// features/anomaly/index.ts — PUBLIC API
export {
  AnomalyAlert,
  AnomalyAlertSkeleton,
  AnomalyAlertEmpty,
  AnomalyAlertError,
  AnomalyAlertContainer,
} from './components/AnomalyAlert';
export { useAnomalies } from './hooks/useAnomalies';
export { anomalyRenderers } from './renderers';
