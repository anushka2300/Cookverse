function getInitials(user) {
  const displayName = user?.name?.trim() || user?.email?.trim() || '';
  if (!displayName) return 'U';

  const words = displayName.split(/\s+/);
  return words.length > 1
    ? `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase()
    : displayName[0].toUpperCase();
}

export default function UserAvatar({ user }) {
  const label = user?.name || user?.email || 'Signed-in user';

  return (
    <span
      role="img"
      aria-label={`Profile: ${label}`}
      title={label}
      className="profile-avatar"
    >
      {getInitials(user)}
    </span>
  );
}
