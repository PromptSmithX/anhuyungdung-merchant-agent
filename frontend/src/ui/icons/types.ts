import type { SVGProps } from 'react';

export interface IconProps extends SVGProps<SVGSVGElement> {
  size?: number;
  className?: string;
  title?: string;
  variant?: 'gold' | 'silver' | 'purple' | 'square' | 'round' | 'outline' | 'soft' | 'wordmark';
  active?: boolean;
}
