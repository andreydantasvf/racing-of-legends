import { FriendsPanel } from './_components/friends-panel';
import { RefreshButton } from '@/components/shared/refresh-button';
import { friendshipKeys } from '@/queries/friendship.queries';

export default function FriendsPage() {
  return (
    <div className="max-w-3xl mx-auto p-6 md:p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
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
        <RefreshButton queryKeys={[friendshipKeys.all]} size="sm" />
      </div>
      <FriendsPanel />
    </div>
  );
}
