import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { CreateChampionshipForm } from './_components/create-championship-form';

export default function NewChampionshipPage() {
  return (
    <div className="max-w-2xl mx-auto p-6 md:p-8">
      <Link
        href="/championships"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
      >
        <ArrowLeft size={14} />
        Voltar para Campeonatos
      </Link>

      <div
        className="rounded-2xl border border-arena-border overflow-hidden"
        style={{
          boxShadow:
            '0 0 0 1px oklch(0.65 0.2 250 / 0.08), 0 24px 64px oklch(0.08 0.02 260 / 0.5)'
        }}
      >
        <div
          className="h-1 w-full"
          style={{
            background:
              'linear-gradient(90deg, var(--hextech-blue-dark), var(--hextech-blue), var(--hextech-gold), var(--hextech-blue))'
          }}
        />
        <div className="p-6 md:p-8">
          <div className="mb-6">
            <h1
              className="font-bold text-2xl"
              style={{ fontFamily: 'var(--font-heading), serif' }}
            >
              Novo Campeonato
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Configure as regras do seu torneio
            </p>
          </div>

          <CreateChampionshipForm />
        </div>
      </div>
    </div>
  );
}
