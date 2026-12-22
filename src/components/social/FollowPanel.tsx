import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { changeFollow, getFollowOverview, lookupFollow, type FollowHandle, type FollowOverview } from '../../lib/follows';
import { useI18n } from '../../lib/i18n';

export function FollowPanel() {
  const { t } = useI18n();
  const [overview, setOverview] = useState<FollowOverview | null>(null);
  const [query, setQuery] = useState('');
  const [matches, setMatches] = useState<FollowHandle[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const refresh = useCallback(async () => setOverview(await getFollowOverview()), []);

  useEffect(() => {
    let active = true;
    void getFollowOverview().then((value) => { if (active) setOverview(value); })
      .catch(() => { if (active) setError('Could not load following and followers.'); });
    return () => { active = false; };
  }, []);

  async function search(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try { setMatches(await lookupFollow(query.trim())); }
    catch { setError('Could not search for that handle.'); }
    finally { setBusy(false); }
  }

  async function toggle(person: FollowHandle) {
    const action = overview?.following.some((item) => item.id === person.id) ? 'unfollow' : 'follow';
    setBusy(true);
    setError('');
    try { await changeFollow(person.id, action); await refresh(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not update following.'); }
    finally { setBusy(false); }
  }

  return (
    <section className="card social-card follow-panel" id="following" aria-labelledby="following-title">
      <header><h2 id="following-title">{t('Following and followers')}</h2></header>
      {error && <p role="alert">{t(error)}</p>}
      {!overview && !error && <p role="status">{t('Loading connections…')}</p>}
      {overview && <>
        {!overview.profile && <p>{t('Choose a social handle below before following someone.')}</p>}
        {overview.profile && <form onSubmit={(event) => void search(event)} className="social-search">
          <label className="field">{t('Find a person by exact handle')}
            <input required minLength={3} maxLength={24} autoCapitalize="none" value={query}
              onChange={(event) => { setQuery(event.target.value); setMatches(null); }} disabled={busy} /></label>
          <button type="submit" disabled={busy}>{t('Find')}</button>
        </form>}
        {matches && <div aria-live="polite" className="follow-search-results">
          {matches.length ? matches.map((person) => <div className="social-row" key={person.id}>
            <strong>@{person.handle}</strong>
            <button type="button" className="secondary" disabled={busy} onClick={() => void toggle(person)}>
              {t(overview.following.some((item) => item.id === person.id) ? 'Unfollow' : 'Follow')}
            </button>
          </div>) : <p>{t('No match. Ask the person to make their handle discoverable.')}</p>}
        </div>}
        <div className="follow-lists">
          <section aria-labelledby="following-list-title">
            <h3 id="following-list-title">{t('Following')} · {overview.following.length}</h3>
            {overview.following.length ? <ul>{overview.following.map((person) => <li className="social-row" key={person.id}>
              <strong>@{person.handle}</strong>
              <button type="button" className="secondary" disabled={busy} onClick={() => void toggle(person)}>{t('Unfollow')}</button>
            </li>)}</ul> : <p>{t('You are not following anyone yet.')}</p>}
          </section>
          <section aria-labelledby="followers-list-title">
            <h3 id="followers-list-title">{t('Followers')} · {overview.followers.length}</h3>
            {overview.followers.length ? <ul>{overview.followers.map((person) => <li className="social-row" key={person.id}>
              <strong>@{person.handle}</strong>
            </li>)}</ul> : <p>{t('No followers yet.')}</p>}
          </section>
        </div>
      </>}
    </section>
  );
}
