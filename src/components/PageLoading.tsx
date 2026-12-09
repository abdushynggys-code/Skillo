import { useI18n } from '../lib/i18n';
import { BrandMark } from './BrandMark';

export function PageLoading() {
  const { t } = useI18n();
  return (
    <div className="page-loading" role="status" aria-live="polite" aria-busy="true">
      <div className="page-loading-panel">
        <div className="page-loading-mark" aria-hidden="true"><BrandMark size={58} /></div>
        <div className="page-loading-copy">
          <strong>Skillo<span>.</span></strong>
          <p>{t('Opening your workspace…')}</p>
        </div>
        <div className="page-loading-progress" aria-hidden="true"><i /><i /><i /></div>
      </div>
    </div>
  );
}
