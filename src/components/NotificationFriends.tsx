import { useEffect, useState } from 'react';
import { Link } from 'wouter';
import { getFriends, type FriendList } from '../lib/social';
import { useI18n } from '../lib/i18n';
import { Icon } from './Icon';

export function NotificationFriends() {
  const { t } = useI18n();
  const [friends, setFriends] = useState<FriendList | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    void getFriends()
      .then((result) => { if (active) setFriends(result); })
      .catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, []);

  const accepted = friends?.people.filter((person) => person.state === 'friend') ?? [];
  const requests = friends?.people.filter((person) => person.state === 'incoming').length ?? 0;
  return (
    <section className="notification-friends" aria-labelledby="friend-progress-title">
      <div className="notification-section-heading">
        <h3 id="friend-progress-title">{t('Friends')}</h3>
        <Link href="/social">{t('Manage')}</Link>
      </div>
      {!friends && !error && <p role="status">{t('Loading friend progress…')}</p>}
      {error && <p>{t('Friend progress is temporarily unavailable.')}</p>}
      {requests > 0 && <Link className="friend-request" href="/social"><Icon name="friends" size={16} />{t('{count} friend requests', { count: requests })}</Link>}
      {accepted.slice(0, 5).map((friend) => (
        <div className="friend-progress-row" key={friend.id}>
          <span><strong>@{friend.handle}</strong><small>{friend.lessons_completed ?? 0} {t('lessons completed')}</small></span>
          <b>{friend.xp ?? 0} XP</b>
        </div>
      ))}
      {friends && !accepted.length && !requests && <p>{t('Add a friend to compare your learning progress.')}</p>}
    </section>
  );
}
