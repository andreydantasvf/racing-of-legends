import type { ChampionshipStatus } from '@/types/championship.types';

interface StatusBadgeProps {
  status: ChampionshipStatus;
}

const config: Record<
  ChampionshipStatus,
  { label: string; className: string; dot?: boolean }
> = {
  DRAFT: {
    label: 'Rascunho',
    className: 'bg-muted text-muted-foreground'
  },
  ACTIVE: {
    label: 'Ativo',
    className: 'bg-win/15 text-win border border-win/30',
    dot: true
  },
  FINISHED: {
    label: 'Finalizado',
    className:
      'bg-hextech-gold/15 text-hextech-gold border border-hextech-gold/30'
  }
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const { label, className, dot } = config[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${className}`}
    >
      {dot && (
        <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
      )}
      {label}
    </span>
  );
}
