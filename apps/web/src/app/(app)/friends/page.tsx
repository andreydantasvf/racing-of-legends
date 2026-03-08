import { FriendsPanel } from './_components/friends-panel';

export default function FriendsPage() {
  return (
    <div className="max-w-3xl mx-auto p-6 md:p-8">
      <div className="mb-8">
        <h1
          className="text-2xl font-bold"
          style={{ fontFamily: 'var(--font-heading), serif' }}
        >
          Amigos
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Gerencie suas conexões
        </p>
      </div>
      <FriendsPanel />
    </div>
  );
}
