import { useState } from 'react';
import type { User } from '@supabase/supabase-js';

export function ProfileCard({ user }: { user: User }) {
  const [imageFailed, setImageFailed] = useState(false);
  const name: unknown = user.user_metadata.full_name ?? user.user_metadata.name;
  const avatar: unknown = user.user_metadata.avatar_url;
  const displayName = typeof name === 'string' && name.trim() ? name : 'My profile';
  const avatarUrl = typeof avatar === 'string' && avatar.startsWith('https://') ? avatar : null;

  return (
    <section className="card profile-card profile-identity">
      {avatarUrl && !imageFailed ? (
        <img
          className="profile-avatar"
          src={avatarUrl}
          alt="Profile photo"
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <div className="profile-avatar profile-initial" aria-hidden="true">
          {(user.email ?? displayName).charAt(0).toUpperCase()}
        </div>
      )}
      <h2>{displayName}</h2>
      {user.email && <p className="profile-email">{user.email}</p>}
    </section>
  );
}
