import { ChevronDown } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';

import type { ChampionshipStatus } from '@/types/championship.types';

interface StatusFilterPanelProps {
  selectedStatuses: ChampionshipStatus[];

  onStatusChange: (statuses: ChampionshipStatus[]) => void;

  statusCounts: Record<ChampionshipStatus, number>;

  allCount: number;
}

const statusOptions: Array<{ status: ChampionshipStatus; label: string }> = [
  { status: 'ACTIVE', label: 'Ativo' },

  { status: 'DRAFT', label: 'Rascunho' },

  { status: 'FINISHED', label: 'Finalizado' }
];

export function StatusFilterPanel({
  selectedStatuses,

  onStatusChange,

  statusCounts,

  allCount
}: StatusFilterPanelProps) {
  const allSelected = selectedStatuses.length === statusOptions.length;

  function toggleAll() {
    if (allSelected) {
      onStatusChange([]);
    } else {
      onStatusChange(statusOptions.map(option => option.status));
    }
  }

  function toggleStatus(status: ChampionshipStatus) {
    if (selectedStatuses.includes(status)) {
      onStatusChange(selectedStatuses.filter(item => item !== status));
    } else {
      onStatusChange([...selectedStatuses, status]);
    }
  }

  const [open, setOpen] = useState(false);

  return (
    <div className="ml-auto w-fit">
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            className="h-10 rounded-2xl border-arena-border bg-arena-surface px-6 text-sm font-semibold text-foreground shadow-none hover:border-primary/40 hover:bg-arena-surface hover:text-foreground data-[state=open]:rounded-b-none data-[state=open]:border-primary/40"
          >
            Filtrar por status
            <ChevronDown className="size-4 opacity-70" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align="end"
          sideOffset={0}
          className="w-(--radix-dropdown-menu-trigger-width) rounded-b-2xl rounded-t-none border-t-0 border-arena-border bg-arena-surface p-2 shadow-xl"
        >
          <DropdownMenuLabel className="px-2 text-xs uppercase tracking-wide text-muted-foreground">
            Status
          </DropdownMenuLabel>

          <DropdownMenuCheckboxItem
            checked={allSelected}
            onCheckedChange={toggleAll}
            onSelect={event => event.preventDefault()}
            aria-label="Selecionar todos os status"
            className="justify-between gap-6"
          >
            <span>Todos</span>
            <span className="text-muted-foreground">{allCount}</span>
          </DropdownMenuCheckboxItem>

          <DropdownMenuSeparator className="mx-0" />

          {statusOptions.map(option => (
            <DropdownMenuCheckboxItem
              key={option.status}
              checked={selectedStatuses.includes(option.status)}
              onCheckedChange={() => toggleStatus(option.status)}
              onSelect={event => event.preventDefault()}
              aria-label={`Selecionar status ${option.label}`}
              className="justify-between gap-6"
            >
              <span>{option.label}</span>
              <span className="text-muted-foreground">
                {statusCounts[option.status]}
              </span>
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
