import { createContext, useContext } from 'react';

/** Phần tử khung điện thoại (MobileFrame) để Portal (BottomSheet…) gắn vào trong khung thay vì body. */
export const FrameContainerContext = createContext<HTMLElement | null>(null);

export function useFrameContainer(): HTMLElement | null {
  return useContext(FrameContainerContext);
}
