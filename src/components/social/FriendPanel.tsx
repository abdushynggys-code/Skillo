import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { useI18n } from '../../lib/i18n';
import { changeFriend, getFriends, lookupHandle, type Contact, type FriendAction, type FriendList, type Handle } from '../../lib/social';
import { HandleSettings } from './HandleSettings';

const groups = [
  ['incoming', 'Friend requests'], ['friend', 'Your friends'], ['outgoing', 'Sent requests'], ['blocked', 'Blocked handles'],
] as const;

export function FriendPanel() {
  const { t } = useI18n();
  const [list, setList] = useState<FriendList | null>(null);
  const [query, setQuery] = useState('');
  const [matches, setMatches] = useState<Handle[] | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const request = useRef(0);
  const refresh = useCallback(async () => {
    const sequence = ++request.current;
    const result = await getFriends();
    if (sequence === request.current) { setList(result); setError(''); }
  }, []);
  useEffect(() => {
    const update = () => { void refresh().catch(() => setError('Could not refresh friends.')); };
    update();
    window.addEventListener('focus', update);
    return () => { window.removeEventListener('focus', update); request.current++; };
  }, [refresh]);
  async function search(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMatches(null);
    setError('');
    try { setMatches(await lookupHandle(query.trim())); }
    catch { setError('Could not search for this handle.'); }
    finally { setBusy(false); }
  }
  async function act(person: Handle, action: FriendAction) {
    setBusy(true);
    setError('');
    try { await changeFriend(person.id, action); setMatches(null); await refresh(); }
    catch { setError('Could not update this connection. Refresh friends and try again.'); }
    finally { setBusy(false); }
  }
  function actionButton(person: Handle, action: FriendAction, label: string) {
    return <button type="button" disabled={busy} className="secondary" onClick={() => void act(person, action)}
      aria-label={t(label) + ' @' + person.handle}>{t(label)}</button>;
  }
  function controls(person: Contact) {
    if (person.state === 'blocked') return actionButton(person, 'unblock', 'Unblock');
    return <>
      {person.state === 'incoming' && actionButton(person, 'accept', 'Accept')}
      {actionButton(person, 'remove', person.state === 'friend' ? 'Remove friend' : person.state === 'incoming' ? 'Decline' : 'Cancel request')}
      {actionButton(person, 'block', 'Block')}
    </>;
  }
  return <section aria-labelledby="friends-title" className="card social-card">
    <header><h2 id="friends-title">{t('Friends')}</h2>
      <button type="button" className="text-button" onClick={() => {
        setError(''); void refresh().catch(() => setError('Could not refresh friends.'));
      }}>{t('Refresh friends')}</button></header>
    {error && <p role="alert">{t(error)}</p>}
    {!list && !error && <p role="status">{t('Loading friends…')}</p>}
    {list && <>
      <HandleSettings profile={list.profile} onSave={refresh} />
      {list.profile && <>
        <form onSubmit={search} className="social-search">
          <label className="field">{t('Find a friend by exact handle')}
            <input required minLength={3} maxLength={24} autoCapitalize="none" disabled={busy} value={query}
              onChange={e => { setQuery(e.target.value); setMatches(null); }} /></label>
          <button disabled={busy}>{t('Find friend')}</button>
        </form>
        {matches && <div aria-live="polite">{matches.length ? matches.map(person => <div className="social-row" key={person.id}>
          <strong>@{person.handle}</strong><div>{actionButton(person, 'request', 'Send request')}{actionButton(person, 'block', 'Block')}</div>
        </div>) : <p>{t('No new match. Check the handle and ask your friend to enable discovery.')}</p>}</div>}
        {groups.map(([state, title]) => {
          const people = list.people.filter(person => person.state === state);
          if (!people.length && state !== 'friend') return null;
          return <section key={state} className="social-group"><h3>{t(title)}</h3>
            {people.length ? <ul>{people.map(person => <li className="social-row" key={person.id}>
              <strong>@{person.handle}</strong><div>{controls(person)}</div></li>)}</ul>
              : <p>{t('Your accepted friends appear here.')}</p>}
          </section>;
        })}
      </>}
    </>}
  </section>;
}
