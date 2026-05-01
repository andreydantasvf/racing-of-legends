'use client';

import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { CalendarIcon } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';

interface DatePickerProps {
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  disabled?: boolean;
  disablePast?: boolean;
  placeholder?: string;
  className?: string;
}

function parseLocalDate(yyyyMmDd: string): Date {
  const [year, month, day] = yyyyMmDd.split('-').map(Number);
  return new Date(year!, month! - 1, day);
}

function toYyyyMmDd(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function DatePicker({
  value,
  onChange,
  disabled = false,
  disablePast = false,
  placeholder = 'Selecionar data',
  className
}: DatePickerProps) {
  const selected = value ? parseLocalDate(value) : undefined;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          disabled={disabled}
          className={cn(
            'flex w-full items-center gap-2 rounded-lg border border-arena-border bg-arena-surface px-3 py-2 text-sm transition-colors',
            'hover:border-hextech-blue/40 focus:outline-none focus:border-hextech-blue/50',
            'disabled:opacity-50 disabled:pointer-events-none',
            !selected && 'text-muted-foreground',
            className
          )}
        >
          <CalendarIcon size={14} className="shrink-0 opacity-70" />
          {selected
            ? format(selected, "d 'de' MMM 'de' yyyy", { locale: ptBR })
            : placeholder}
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-auto p-0"
        style={{
          background: 'var(--arena-surface)',
          border: '1px solid var(--arena-border)'
        }}
      >
        <Calendar
          mode="single"
          selected={selected}
          onSelect={date => onChange(date ? toYyyyMmDd(date) : undefined)}
          disabled={disablePast ? { before: today } : undefined}
          locale={ptBR}
          initialFocus
        />
      </PopoverContent>
    </Popover>
  );
}
