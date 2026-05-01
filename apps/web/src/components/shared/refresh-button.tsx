'use client';

import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { QueryKey } from '@tanstack/react-query';

interface RefreshButtonProps {
  queryKeys: QueryKey[];
  className?: string;
  size?: 'sm' | 'default' | 'lg';
  variant?:
    | 'default'
    | 'outline'
    | 'ghost'
    | 'link'
    | 'destructive'
    | 'secondary';
}

export function RefreshButton({
  queryKeys,
  className,
  size = 'default',
  variant = 'outline'
}: RefreshButtonProps) {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const queryClient = useQueryClient();

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await Promise.all(
        queryKeys.map(key => queryClient.invalidateQueries({ queryKey: key }))
      );
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <Button
      variant={variant}
      size={size}
      onClick={handleRefresh}
      disabled={isRefreshing}
      className={className}
    >
      <RefreshCw
        size={16}
        className={`mr-2 ${isRefreshing ? 'animate-spin' : ''}`}
      />
      {isRefreshing ? 'Atualizando...' : 'Atualizar'}
    </Button>
  );
}
