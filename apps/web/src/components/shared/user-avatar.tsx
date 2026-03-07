import { cn } from '@/lib/utils';

interface UserAvatarProps {
  user: { name: string; image: string | null };
  riotAccount?: { profileIconId: number | null } | null;
  size?: 'sm' | 'md' | 'lg';
}

const sizeClasses = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-16 h-16 text-xl'
};

const imgSizeClasses = {
  sm: 'w-8 h-8',
  md: 'w-10 h-10',
  lg: 'w-16 h-16'
};

export function UserAvatar({
  user,
  riotAccount,
  size = 'md'
}: UserAvatarProps) {
  const initials = user.name
    .split(' ')
    .map(w => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  // if (riotAccount?.profileIconId) {
  //   return (
  //     // eslint-disable-next-line @next/next/no-img-element
  //     <img
  //       src={`https://ddragon.leagueoflegends.com/cdn/15.1.1/img/profileicon/${riotAccount.profileIconId}.png`}
  //       alt={user.name}
  //       className={cn(
  //         'rounded-full object-cover shrink-0',
  //         imgSizeClasses[size]
  //       )}
  //     />
  //   );
  // }

  if (user.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={user.image}
        alt={user.name}
        className={cn(
          'rounded-full object-cover shrink-0',
          imgSizeClasses[size]
        )}
      />
    );
  }

  return (
    <div
      className={cn(
        'rounded-full flex items-center justify-center font-semibold shrink-0',
        sizeClasses[size]
      )}
      style={{
        background:
          'linear-gradient(135deg, oklch(0.35 0.15 250), oklch(0.28 0.12 270))'
      }}
    >
      {initials}
    </div>
  );
}
