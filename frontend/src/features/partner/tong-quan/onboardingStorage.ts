export const MONI_ONBOARDING_SEEN_KEY = 'moni.onboarding.v1.seen';

export function readOnboardingSeen(): boolean {
  try {
    if (
      typeof window === 'undefined' ||
      !window.localStorage ||
      typeof window.localStorage.getItem !== 'function'
    ) {
      return false;
    }
    return window.localStorage.getItem(MONI_ONBOARDING_SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

export function markOnboardingSeen(): void {
  try {
    if (
      typeof window !== 'undefined' &&
      window.localStorage &&
      typeof window.localStorage.setItem === 'function'
    ) {
      window.localStorage.setItem(MONI_ONBOARDING_SEEN_KEY, '1');
    }
  } catch {
    // Bỏ qua lỗi lưu trữ trong môi trường hạn chế
  }
}
