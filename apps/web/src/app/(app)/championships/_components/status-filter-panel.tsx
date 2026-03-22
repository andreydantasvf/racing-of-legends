import { useEffect, useRef, useState } from 'react';

import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent
} from '@/components/ui/accordion';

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

  const [open, setOpen] = useState<'status' | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(null);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className="w-fit ml-auto" ref={rootRef}>
      <div
        className={`border w-fit relative transition-all duration-200 ${
          open === 'status' ? 'rounded-t-2xl rounded-b-none' : 'rounded-2xl'
        }`}
        onMouseEnter={e => {
          // Aplica a borda azul no hover do container todo
          e.currentTarget.style.borderColor = 'oklch(0.65 0.2 250 / 0.4)';
        }}
        onMouseLeave={e => {
          // Volta para a cor padrão assim que o mouse sai
          e.currentTarget.style.borderColor = 'var(--arena-border)';
        }}
        style={{
          background: 'var(--arena-surface)',
          borderColor: 'var(--arena-border)'
        }}
      >
        <Accordion
          type="single"
          collapsible
          value={open === 'status' ? 'status' : ''}
          onValueChange={value => setOpen(value ? 'status' : null)}
        >
          <AccordionItem value="status" className="border-0">
            <AccordionTrigger
              className={`px-8 hover:no-underline cursor-pointer transition-all ${
                open === 'status'
                  ? 'rounded-t-2xl rounded-b-none'
                  : 'rounded-2xl'
              }`}
              onMouseEnter={e => {
                // Mantém apenas o efeito de sombra (glow) no botão
                e.currentTarget.style.boxShadow =
                  '0 0 20px oklch(0.65 0.2 250 / 0.08)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.boxShadow = '';
              }}
              onClick={() =>
                setOpen(prev => (prev === 'status' ? null : 'status'))
              }
            >
              <span className="font-semibold mr-8">Filtrar por:</span>
            </AccordionTrigger>

            <AccordionContent
              className="px-8 absolute top-full left-0 z-100 border border-t-0 rounded-b-2xl shadow-xl overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down"
              style={{
                background: 'var(--arena-surface)',
                borderColor: 'var(--arena-border)',
                width: '100%',
                boxSizing: 'border-box',
                boxShadow:
                  '0 20px 25px -5px rgba(0, 0, 0, 0.3), 0 10px 10px -5px rgba(0, 0, 0, 0.1)'
              }}
            >
              <div className="flex flex-col gap-2 py-4 transition-all duration-300 ease-in-out">
                <label className="flex items-center justify-between gap-6 text-sm">
                  <span>Todos</span>
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleAll}
                    className="h-4 w-4 accent-blue-500"
                    style={{
                      accentColor: 'oklch(0.65 0.2 250)',
                      color: 'white'
                    }}
                    aria-label="Selecionar todos os status"
                  />
                </label>

                {statusOptions.map(option => (
                  <label
                    key={option.status}
                    className="flex items-center justify-between gap-6 text-sm"
                  >
                    <span>{option.label}</span>
                    <input
                      type="checkbox"
                      checked={selectedStatuses.includes(option.status)}
                      onChange={() => toggleStatus(option.status)}
                      className="h-4 w-4 accent-blue-500"
                      style={{
                        accentColor: 'oklch(0.65 0.2 250)',
                        color: 'white'
                      }}
                      aria-label={`Selecionar status ${option.label}`}
                    />
                  </label>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </div>
  );
}
