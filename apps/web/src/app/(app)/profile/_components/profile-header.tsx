'use client';

import { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { UserAvatar } from '@/components/shared/user-avatar';
import type { Session } from '@/lib/session';

interface ProfileHeaderProps {
  user: Session['user'];
}

export function ProfileHeader({ user }: ProfileHeaderProps) {
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    navigator.clipboard.writeText(user.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="bg-arena-surface rounded-2xl p-6 border border-arena-border flex items-center gap-5">
      <UserAvatar
        user={{ name: user.name, image: user.image ?? null }}
        size="lg"
      />

      <div className="flex-1 min-w-0">
        <p className="text-xl font-bold truncate">{user.name}</p>
        <p className="text-sm text-muted-foreground truncate">{user.email}</p>

        <div className="flex items-center gap-1.5 mt-1.5">
          <span className="text-xs font-mono text-muted-foreground truncate max-w-[200px]">
            ID: {user.id}
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="h-5 w-5 shrink-0"
            onClick={handleCopy}
            title="Copiar ID"
          >
            {copied ? (
              <Check size={12} className="text-win" />
            ) : (
              <Copy size={12} />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
