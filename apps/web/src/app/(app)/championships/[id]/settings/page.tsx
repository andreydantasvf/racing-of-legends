'use client';

import { use, useEffect } from 'react';
import { notFound, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useChampionship } from '@/queries/championship.queries';
import { useSession } from '@/hooks/use-session';
import { ChampionshipSettingsForm } from './_components/championship-settings-form';
import { ChampionshipDangerZone } from './_components/championship-danger-zone';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function ChampionshipSettingsPage({ params }: PageProps) {
  const { id } = use(params);
  const router = useRouter();
  const { data: session } = useSession();
  const { data: championship, isLoading, isError } = useChampionship(id);

  const currentUserId = session?.user.id ?? '';
  const isOwner = championship?.ownerId === currentUserId;
  const readOnly = championship?.status !== 'DRAFT';

  useEffect(() => {
    if (!isLoading && championship && session && !isOwner) {
      router.replace(`/championships/${id}`);
    }
  }, [isLoading, championship, session, isOwner, id, router]);

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto p-6 md:p-8 flex flex-col gap-6">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-96 rounded-2xl" />
        <Skeleton className="h-32 rounded-2xl" />
      </div>
    );
  }

  if (!championship) {
    return notFound();
  }

  if (isError) {
    return (
      <div className="max-w-5xl mx-auto p-6 md:p-8">
        <p className="text-sm text-muted-foreground">
          Ocorreu um problema ao carregar o campeonato. Por favor, tente
          novamente mais tarde.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6 md:p-8 flex flex-col gap-6">
      <Link
        href={`/championships/${id}`}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft size={14} />
        Voltar para o Campeonato
      </Link>

      {/* Edit card */}
      <div className="rounded-2xl border border-arena-border overflow-hidden">
        <div
          className="h-1 w-full"
          style={{
            background:
              'linear-gradient(90deg, var(--hextech-blue-dark), var(--hextech-blue), var(--hextech-gold), var(--hextech-blue))'
          }}
        />
        <div className="p-6 md:p-8">
          <h1 className="text-xl font-bold mb-5">
            Configurações do Campeonato
          </h1>
          <ChampionshipSettingsForm
            championship={championship}
            readOnly={readOnly ?? false}
          />
        </div>
      </div>

      {/* Danger zone */}
      <div className="rounded-2xl border border-loss/30 bg-loss/5 p-6">
        <ChampionshipDangerZone
          championshipId={id}
          disabled={readOnly ?? false}
        />
      </div>
    </div>
  );
}
