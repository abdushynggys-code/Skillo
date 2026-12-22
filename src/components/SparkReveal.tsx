import { useEffect, useRef } from 'react';
import { Link } from 'wouter';
import { Streaker } from './Streaker';
import { useI18n } from '../lib/i18n';
import '../styles/pages/spark-reveal.css';

export type SparkRevealDetails = { kind: 'tier' | 'purchase'; itemId: string; title: string; tier: number };

export function SparkReveal({ details, onClose }: { details: SparkRevealDetails | null; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { t } = useI18n();
  useEffect(() => {
    const element = dialog.current;
    if (details && element && !element.open) element.showModal();
    if (!details && element?.open) element.close();
  }, [details]);
  return <dialog ref={dialog} className={`spark-reveal ${details?.kind === 'purchase' ? 'spark-reveal-purchase' : ''}`} onClose={onClose} onClick={event => { if (event.target === dialog.current) dialog.current?.close(); }}>
    {details && <div className="spark-reveal-content">
      <span className="spark-reveal-kicker">{t(details.kind === 'tier' ? 'NEW SPARK TIER' : 'NEW SPARK')}</span>
      <div className="spark-reveal-art"><Streaker item={details.itemId} large /></div>
      <h2>{t(details.kind === 'tier' ? '{name} is open' : '{name} is yours', { name: t(details.title) })}</h2>
      <p>{t(details.kind === 'tier' ? 'Explore the Sparks in your new collection.' : 'Your new Spark is equipped and ready to join you.')}</p>
      <div className="spark-reveal-actions">
        {details.kind === 'tier' && <Link href="/shop" className="button primary" onClick={() => dialog.current?.close()}>{t('Explore collection')}</Link>}
        <button className="button secondary" onClick={() => dialog.current?.close()}>{t('Continue')}</button>
      </div>
    </div>}
  </dialog>;
}
