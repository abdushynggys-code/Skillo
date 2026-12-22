export type DeviceSettings = { inAppAlerts: boolean; haptics: boolean };

const storageKey = 'skillo-device-settings';
const defaults: DeviceSettings = { inAppAlerts: true, haptics: false };
let current = defaults;

export function readDeviceSettings(): DeviceSettings {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
    if (!saved || typeof saved !== 'object') return current;
    const value = saved as Partial<DeviceSettings>;
    current = { inAppAlerts: value.inAppAlerts !== false, haptics: value.haptics === true };
    return current;
  } catch {
    return current;
  }
}

export function saveDeviceSettings(value: DeviceSettings) {
  current = value;
  try { localStorage.setItem(storageKey, JSON.stringify(value)); }
  catch { /* This device can still use the settings for this visit. */ }
}

export function pulseHaptic() {
  if (!readDeviceSettings().haptics || !('vibrate' in navigator)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  navigator.vibrate(8);
}
