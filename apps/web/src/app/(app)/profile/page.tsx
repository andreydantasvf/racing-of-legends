import { getSession } from '@/lib/session';
import { ProfileHeader } from './_components/profile-header';
import { ProfileForm } from './_components/profile-form';
import { RiotAccountSection } from './_components/riot-account-section';

export default async function ProfilePage() {
  const session = await getSession();
  const user = session!.user;

  return (
    <div className="max-w-2xl mx-auto p-6 md:p-8 flex flex-col gap-6">
      <ProfileHeader user={user} />
      <ProfileForm user={user} />
      <RiotAccountSection />
    </div>
  );
}
