import { useEffect, useState } from 'react';
import { Link } from 'wouter';
import { getFollowOverview, type FollowOverview } from '../../lib/follows';
import { useI18n } from '../../lib/i18n';

export function FollowSummary() {
  const { t } = useI18n();
  const [overview, setOverview] = useState<FollowOverview | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    void getFollowOverview().then((value) => { if (active) setOverview(value); })
      .catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, []);

  return (
    <section className="card profile-follows" aria-labelledby="profile-follows-title">
      <div className="profile-follows-heading">
        <h2 id="profile-follows-title">{t('Your community')}</h2>
        <Link href="/social">{t('Manage')}</Link>
      </div>
      {error && <p role="alert">{t('Could not load following and followers.')}</p>}
      {!overview && !error && <p role="status">{t('Loading connections…')}</p>}
      {overview && <div className="profile-follow-columns">
        <div>
          <h3>{t('Following')} <span>{overview.following.length}</span></h3>
          {overview.following.length ? <ul>{overview.following.slice(0, 5).map((person) =>
            <li key={person.id}>@{person.handle}</li>)}</ul> : <p>{t('You are not following anyone yet.')}</p>}
        </div>
        <div>
          <h3>{t('Followers')} <span>{overview.followers.length}</span></h3>
          {overview.followers.length ? <ul>{overview.followers.slice(0, 5).map((person) =>
            <li key={person.id}>@{person.handle}</li>)}</ul> : <p>{t('No followers yet.')}</p>}
        </div>
      </div>}
    </section>
  );
}
