import { ChampionshipsList } from './_components/championships-list';
import { PendingInvites } from './_components/pending-invites';

export default function ChampionshipsPage() {
  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto flex flex-col gap-8">
      <PendingInvites />
      <ChampionshipsList />
    </div>
  );
}
