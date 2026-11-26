// features/segments/index.ts — PUBLIC API
export {
  SegmentList,
  SegmentListSkeleton,
  SegmentListEmpty,
  SegmentListError,
  SegmentListContainer,
} from './components/SegmentList';
export { useCustomerSegments } from './hooks/useCustomerSegments';
export { segmentRenderers } from './renderers';
