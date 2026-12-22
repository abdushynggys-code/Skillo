import { useState } from 'react';
import { readDeviceSettings, saveDeviceSettings, type DeviceSettings } from '../../lib/deviceSettings';
import { useI18n } from '../../lib/i18n';

export function DeviceControls() {
  const { t } = useI18n();
  const [settings, setSettings] = useState<DeviceSettings>(readDeviceSettings);

  function update(change: Partial<DeviceSettings>) {
    const next = { ...settings, ...change };
    setSettings(next);
    saveDeviceSettings(next);
  }

  return <div className="device-controls">
    <label className="sound-setting"><input type="checkbox" checked={settings.inAppAlerts}
      onChange={(event) => update({ inAppAlerts: event.target.checked })} />
      <span><strong>{t('In-app alerts')}</strong><small>{t('Show a brief message when a new update arrives while Skillo is open.')}</small></span>
    </label>
    <label className="sound-setting"><input type="checkbox" checked={settings.haptics}
      onChange={(event) => update({ haptics: event.target.checked })} />
      <span><strong>{t('Haptic feedback')}</strong><small>{t('A light tap when you use controls on supported devices.')}</small></span>
    </label>
    <p>{t('These controls apply to this device. Your updates remain available below.')}</p>
  </div>;
}
