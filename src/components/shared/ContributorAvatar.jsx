export default function ContributorAvatar({ contributor, size = 52 }) {
  return (
    <div
      className="grid shrink-0 place-items-center rounded-full border"
      style={{
        width: size,
        height: size,
        background: `${contributor.primaryColor}18`,
        borderColor: `${contributor.primaryColor}80`,
        color: contributor.primaryColor,
      }}
    >
      <span className="font-heading text-xl font-bold">{contributor.avatarInitials}</span>
    </div>
  );
}
