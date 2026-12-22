import { Card } from './Card';
import { Icon } from './Icon';
import { useI18n } from '../lib/i18n';
import { countWords } from '../lib/writing';
import type { ConciseAttempt } from '../lib/summaryTypes';

export function SummaryResult({ attempt, onAgain }: { attempt: ConciseAttempt; onAgain: () => void }) {
  const { t } = useI18n();
  return (
    <Card className="summary-result">
      <span className="summary-done">
        <Icon name="check" size={29} />
      </span>
      <h2>{t('Your practice is saved.')}</h2>
      {attempt.objective_total > 0 ? (
        <p>
          {t(attempt.mode === 'styles' ? t('Style matches') : t('Details checked'))}: {attempt.objective_correct} /{' '}
          {attempt.objective_total}
        </p>
      ) : (
        <>
          <p>
            {t('Self-check points')}: {attempt.points} / 4
          </p>
          <p className="muted">
            {t('Points reward your reflection, not the fewest words. Read your answer again to check the meaning.')}
          </p>
        </>
      )}
      {attempt.improved && (
        <div className="summary-comparison">
          <div>
            <small>
              {t('Original')} · {countWords(attempt.original)} {t('words')}
            </small>
            <p lang="en">{attempt.original}</p>
          </div>
          <div>
            <small>
              {t('Improved')} · {countWords(attempt.improved)} {t('words')}
            </small>
            <p lang="en">{attempt.improved}</p>
          </div>
        </div>
      )}
      <div className="button-row">
        <button onClick={onAgain}>
          {t('Practise another')}
          <Icon name="arrow" size={16} />
        </button>
      </div>
    </Card>
  );
}
