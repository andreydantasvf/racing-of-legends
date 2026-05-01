import { Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Trophy,
  Users,
  Swords,
  BarChart3,
  Zap,
  Shield,
  Target,
  TrendingUp
} from 'lucide-react';
import LandingNav from './_components/landing-nav';
import SessionRedirect from './_components/session-redirect';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      <Suspense>
        <SessionRedirect />
      </Suspense>
      <LandingNav />

      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      {/*  HERO                                                  */}
      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <section className="relative min-h-screen flex flex-col pt-16" id="hero">
        {/* Ambient background effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
          {/* Hex grid pattern */}
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='100'%3E%3Cpath d='M28 2 L54 17 L54 47 L28 62 L2 47 L2 17 Z' fill='none' stroke='%23353d4a' stroke-width='0.6' opacity='0.5'/%3E%3Cpath d='M28 62 L54 77 L54 107 L28 122 L2 107 L2 77 Z' fill='none' stroke='%23353d4a' stroke-width='0.6' opacity='0.5'/%3E%3C/svg%3E")`,
              backgroundSize: '56px 100px'
            }}
          />
          {/* Blue ambient glow — top left */}
          <div
            className="absolute top-0 -left-32 w-3/4 h-3/4 rounded-full"
            style={{
              background:
                'radial-gradient(ellipse 60% 60% at 30% 20%, oklch(0.65 0.2 250 / 0.14) 0%, transparent 70%)'
            }}
          />
          {/* Gold ambient glow — bottom right */}
          <div
            className="absolute -bottom-16 -right-16 w-1/2 h-1/2"
            style={{
              background:
                'radial-gradient(ellipse 60% 50% at 70% 80%, oklch(0.78 0.16 85 / 0.1) 0%, transparent 70%)'
            }}
          />
        </div>

        {/* Hero content */}
        <div className="relative z-10 flex flex-col items-center justify-center flex-1 px-6 py-20 text-center">
          {/* Eyebrow pill */}
          <div
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold tracking-widest uppercase mb-10"
            style={{
              background: 'oklch(0.65 0.2 250 / 0.1)',
              border: '1px solid oklch(0.65 0.2 250 / 0.3)',
              color: 'var(--hextech-blue-light)',
              fontFamily: 'var(--font-heading)'
            }}
          >
            <Zap className="w-3 h-3 flex-shrink-0" />
            League of Legends × Amigos
          </div>

          {/* Main headline */}
          <h1
            className="text-5xl sm:text-6xl lg:text-7xl xl:text-[88px] font-black leading-[0.92] tracking-tight mb-8 max-w-5xl"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            <span className="block">Transforme cada</span>
            <span
              className="block"
              style={{
                background:
                  'linear-gradient(135deg, var(--hextech-blue-light) 0%, var(--hextech-blue) 45%, var(--hextech-gold) 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text'
              }}
            >
              partida em uma
            </span>
            <span className="block">batalha pelo topo</span>
          </h1>

          {/* Subheadline */}
          <p
            className="text-lg sm:text-xl max-w-2xl mb-12 leading-relaxed"
            style={{
              color: 'var(--muted-foreground)',
              fontFamily: 'var(--font-heading)'
            }}
          >
            Crie campeonatos com seus amigos, defina suas próprias regras de
            pontuação e dispute a supremacia com dados reais do{' '}
            <span style={{ color: 'var(--hextech-gold)', fontWeight: 600 }}>
              League of Legends
            </span>
            .
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl text-base font-bold tracking-wide transition-all duration-200 hover:scale-105 active:scale-95"
              style={{
                background: 'var(--hextech-blue)',
                color: 'oklch(0.98 0 0)',
                fontFamily: 'var(--font-heading)',
                boxShadow: '0 0 32px oklch(0.65 0.2 250 / 0.4)'
              }}
            >
              <Trophy className="w-4 h-4" />
              Criar Campeonato Grátis
            </Link>
            <a
              href="#como-funciona"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl text-base font-bold tracking-wide transition-all duration-200 hover:scale-105 active:scale-95"
              style={{
                background: 'transparent',
                color: 'var(--hextech-gold)',
                border: '1px solid oklch(0.78 0.16 85 / 0.4)',
                fontFamily: 'var(--font-heading)'
              }}
            >
              Ver como funciona ↓
            </a>
          </div>

          {/*
           * ══════════════════════════════════════════════════════════════
           * ESPAÇO PARA IMAGEM / VÍDEO HERO — Gerada por IA
           *
           * DESCRIÇÃO PARA IA GERADORA DE IMAGEM:
           * Estilo: Cinemático 3D render, aspect ratio 16:9, ultra HD.
           * Cor dominante: azul hextech (#0BC4E9) sobre fundo preto (#0A0E1A).
           * Cena: Arena futurista circular flutuando sobre nuvens de energia,
           * estilo art deco geométrico do universo Hextech de Runeterra.
           * Centro: troféu dourado com cristal hextech azul brilhante —
           * raios de energia irradiando em linhas geométricas ao redor.
           * Quatro silhuetas de campeões do LoL em posições épicas nas bordas.
           * Chão com padrões hexagonais e glow neon azul e dourado.
           * Partículas de luz flutuando. Sem texto. Sem HUDs de jogo.
           * Ambiance: épico, majestuoso, competitivo.
           * ══════════════════════════════════════════════════════════════
           */}
          <div
            className="relative w-full max-w-5xl rounded-2xl overflow-hidden mb-16"
            style={{
              aspectRatio: '16/9',
              background: 'oklch(0.15 0.025 260)',
              border: '1px dashed oklch(0.78 0.16 85 / 0.3)'
            }}
          >
            {/* Corner frame decorations */}
            {(['tl', 'tr', 'bl', 'br'] as const).map(corner => (
              <div
                key={corner}
                className="absolute w-8 h-8"
                style={{
                  top: corner.startsWith('t') ? 12 : 'auto',
                  bottom: corner.startsWith('b') ? 12 : 'auto',
                  left: corner.endsWith('l') ? 12 : 'auto',
                  right: corner.endsWith('r') ? 12 : 'auto',
                  borderTop: corner.startsWith('t')
                    ? '2px solid var(--hextech-gold)'
                    : 'none',
                  borderBottom: corner.startsWith('b')
                    ? '2px solid var(--hextech-gold)'
                    : 'none',
                  borderLeft: corner.endsWith('l')
                    ? '2px solid var(--hextech-gold)'
                    : 'none',
                  borderRight: corner.endsWith('r')
                    ? '2px solid var(--hextech-gold)'
                    : 'none',
                  opacity: 0.5
                }}
              />
            ))}
            {/* Placeholder label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center"
                style={{
                  background: 'oklch(0.65 0.2 250 / 0.12)',
                  border: '1px solid oklch(0.65 0.2 250 / 0.3)'
                }}
              >
                <Trophy
                  className="w-8 h-8"
                  style={{ color: 'var(--hextech-gold)' }}
                />
              </div>
              <div className="text-center px-8 max-w-lg">
                <p
                  className="text-xs font-semibold tracking-widest uppercase mb-2"
                  style={{
                    color: 'var(--hextech-gold)',
                    fontFamily: 'var(--font-heading)'
                  }}
                >
                  Imagem / Vídeo Hero
                </p>
                <p
                  className="text-sm"
                  style={{ color: 'var(--muted-foreground)' }}
                >
                  Arena épica Hextech com troféu dourado, quatro campeões em
                  posições épicas e padrões hexagonais com glow azul e dourado
                </p>
              </div>
            </div>
          </div>

          {/* Stats row */}
          <div className="flex flex-wrap justify-center gap-12 sm:gap-20">
            {[
              { value: '127', label: 'Campeonatos ativos' },
              { value: '840+', label: 'Invocadores' },
              { value: '14.2k', label: 'Partidas rastreadas' }
            ].map(({ value, label }) => (
              <div key={label} className="text-center">
                <div
                  className="text-3xl sm:text-4xl font-black mb-1"
                  style={{
                    fontFamily: 'var(--font-display)',
                    color: 'var(--hextech-gold)'
                  }}
                >
                  {value}
                </div>
                <div
                  className="text-sm"
                  style={{
                    color: 'var(--muted-foreground)',
                    fontFamily: 'var(--font-heading)'
                  }}
                >
                  {label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      {/*  FEATURES                                              */}
      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <section className="py-24 px-6 relative" id="funcionalidades">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 80% 50% at 50% 50%, oklch(0.65 0.2 250 / 0.04) 0%, transparent 70%)'
          }}
        />
        <div className="max-w-7xl mx-auto relative">
          {/* Section header */}
          <div className="text-center mb-16">
            <p
              className="text-xs font-semibold tracking-widest uppercase mb-4"
              style={{
                color: 'var(--hextech-gold)',
                fontFamily: 'var(--font-heading)'
              }}
            >
              Funcionalidades
            </p>
            <h2
              className="text-4xl sm:text-5xl font-bold tracking-tight max-w-2xl mx-auto"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Tudo que você precisa para{' '}
              <span style={{ color: 'var(--hextech-blue-light)' }}>
                competir de verdade
              </span>
            </h2>
          </div>

          {/*
           * ESPAÇO PARA IMAGEM — Seção Features
           *
           * DESCRIÇÃO PARA IA GERADORA:
           * UI mockup isométrico 3D. Três telas flutuando em perspectiva:
           * (1) leaderboard com pódio dourado/prateado/bronze e avatares de campeões;
           * (2) formulário de criação de campeonato com campos brilhando em azul hextech;
           * (3) card de estatísticas com números grandes de kills/assists/CS.
           * Fundo escuro com grid de pontos luminosos. Paleta: preto, azul hextech, dourado.
           */}
          <div
            className="relative w-full max-w-3xl mx-auto rounded-2xl overflow-hidden mb-16"
            style={{
              aspectRatio: '16/7',
              background: 'oklch(0.15 0.025 260)',
              border: '1px dashed oklch(0.65 0.2 250 / 0.25)'
            }}
          >
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
              <BarChart3
                className="w-8 h-8"
                style={{ color: 'var(--hextech-blue-light)', opacity: 0.6 }}
              />
              <p
                className="text-xs font-semibold tracking-widest uppercase"
                style={{
                  color: 'var(--hextech-blue-light)',
                  fontFamily: 'var(--font-heading)'
                }}
              >
                Imagem — Mockup das Funcionalidades
              </p>
              <p
                className="text-xs text-center max-w-md px-6"
                style={{ color: 'var(--muted-foreground)' }}
              >
                UI mockup isométrico com leaderboard, formulário de campeonato e
                card de estatísticas
              </p>
            </div>
          </div>

          {/* Features grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {[
              {
                icon: Trophy,
                title: 'Campeonatos Customizáveis',
                description:
                  'Crie torneios com regras únicas para seu grupo. Defina datas, configure pontuações e convide amigos para competir do seu jeito.',
                accentColor: 'var(--hextech-gold)'
              },
              {
                icon: Target,
                title: 'Pontuação por Desempenho',
                description:
                  'Kills, mortes, assistências, CS por minuto e resultado da partida — cada detalhe do seu jogo conta pontos no ranking.',
                accentColor: 'var(--hextech-blue-light)'
              },
              {
                icon: Swords,
                title: 'Dados Reais do LoL',
                description:
                  'Integração direta com a API da Riot Games. Vincule sua conta de Invocador com verificação de ícone e rastreie partidas automaticamente.',
                accentColor: 'var(--tier-emerald)'
              },
              {
                icon: BarChart3,
                title: 'Ranking em Tempo Real',
                description:
                  'Leaderboard atualizado a cada partida. Medalhas de ouro, prata e bronze para os melhores. Histórico completo de pontuações.',
                accentColor: 'var(--tier-master)'
              }
            ].map(({ icon: Icon, title, description, accentColor }) => (
              <div
                key={title}
                className="group relative p-8 rounded-2xl transition-all duration-300 hover:-translate-y-1"
                style={{
                  background: 'var(--arena-surface)',
                  border: '1px solid var(--arena-border)'
                }}
              >
                <div
                  className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                  style={{
                    boxShadow: `inset 0 0 0 1px ${accentColor}30, 0 8px 32px ${accentColor}15`
                  }}
                />
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-6"
                  style={{
                    background: 'oklch(0.65 0.2 250 / 0.1)',
                    border: `1px solid ${accentColor}50`
                  }}
                >
                  <Icon className="w-6 h-6" style={{ color: accentColor }} />
                </div>
                <h3
                  className="text-xl font-bold mb-3 text-foreground"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {title}
                </h3>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: 'var(--muted-foreground)' }}
                >
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      {/*  HOW IT WORKS                                         */}
      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <section
        className="py-24 px-6"
        id="como-funciona"
        style={{ background: 'var(--arena-surface)' }}
      >
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p
              className="text-xs font-semibold tracking-widest uppercase mb-4"
              style={{
                color: 'var(--hextech-gold)',
                fontFamily: 'var(--font-heading)'
              }}
            >
              Como funciona
            </p>
            <h2
              className="text-4xl sm:text-5xl font-bold tracking-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Pronto em 3 passos
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {[
              {
                step: '01',
                icon: Shield,
                title: 'Conecte sua conta Riot',
                description:
                  'Vincule seu Invocador ao Racing of Legends. O processo de verificação por ícone de perfil garante que cada conta é autêntica.',
                imageDesc:
                  'Ícone de perfil de Invocador estilo LoL com anel de verificação verde brilhante. Fundo escuro com hexágonos sutis. Minimalista, icônico.'
              },
              {
                step: '02',
                icon: Users,
                title: 'Adicione seus amigos',
                description:
                  'Envie convites para seus companheiros de jogo. Apenas amigos com conta verificada podem participar dos campeonatos.',
                imageDesc:
                  'Dois ícones de Invocador conectados por linha de energia azul hextech pulsante. Terceiro ícone ao fundo sendo adicionado. Estilo flat 3D.'
              },
              {
                step: '03',
                icon: TrendingUp,
                title: 'Crie seu campeonato',
                description:
                  'Configure regras de pontuação, defina o período e ative o campeonato. O leaderboard é atualizado automaticamente a cada partida.',
                imageDesc:
                  'Troféu de campeonato dourado com raios de luz saindo do cristal central. Partículas douradas e azuis flutuando ao redor. Épico, celebratório.'
              }
            ].map(({ step, icon: Icon, title, description, imageDesc }) => (
              <div key={step} className="flex flex-col">
                {/* Step number */}
                <div
                  className="text-6xl font-black mb-4 leading-none"
                  style={{
                    fontFamily: 'var(--font-display)',
                    color: 'var(--hextech-gold)',
                    opacity: 0.35
                  }}
                >
                  {step}
                </div>

                {/*
                 * ESPAÇO PARA IMAGEM — Passo {step}
                 * DESCRIÇÃO: {imageDesc}
                 */}
                <div
                  className="relative w-full rounded-xl mb-6 overflow-hidden"
                  style={{
                    aspectRatio: '4/3',
                    background: 'var(--arena-bg)',
                    border: '1px dashed oklch(0.78 0.16 85 / 0.2)'
                  }}
                >
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4">
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center"
                      style={{
                        background: 'oklch(0.65 0.2 250 / 0.1)',
                        border: '1px solid oklch(0.65 0.2 250 / 0.25)'
                      }}
                    >
                      <Icon
                        className="w-5 h-5"
                        style={{ color: 'var(--hextech-blue-light)' }}
                      />
                    </div>
                    <p
                      className="text-xs text-center leading-relaxed"
                      style={{ color: 'var(--muted-foreground)' }}
                    >
                      {imageDesc}
                    </p>
                  </div>
                </div>

                {/* Step text */}
                <h3
                  className="text-lg font-bold mb-2 text-foreground"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {title}
                </h3>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: 'var(--muted-foreground)' }}
                >
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      {/*  SCORING PREVIEW                                       */}
      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <section className="py-24 px-6 relative" id="pontuacao">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 70% 50% at 50% 50%, oklch(0.35 0.15 250 / 0.08) 0%, transparent 70%)'
          }}
        />
        <div className="max-w-5xl mx-auto relative">
          <div className="text-center mb-16">
            <p
              className="text-xs font-semibold tracking-widest uppercase mb-4"
              style={{
                color: 'var(--hextech-gold)',
                fontFamily: 'var(--font-heading)'
              }}
            >
              Sistema de Pontuação
            </p>
            <h2
              className="text-4xl sm:text-5xl font-bold tracking-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Cada jogada tem um peso
            </h2>
            <p
              className="mt-4 max-w-xl mx-auto"
              style={{ color: 'var(--muted-foreground)' }}
            >
              Configure as regras que fazem sentido para o seu grupo. Esses são
              os valores recomendados — completamente editáveis.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            {/* Score table */}
            <div className="space-y-2.5">
              {[
                {
                  emoji: '⚔️',
                  label: 'Kill',
                  calc: 'por kill',
                  value: '+2',
                  positive: true
                },
                {
                  emoji: '🏆',
                  label: 'Vitória',
                  calc: 'por partida vencida',
                  value: '+5',
                  positive: true
                },
                {
                  emoji: '🤝',
                  label: 'Assistência',
                  calc: 'por assistência',
                  value: '+1.5',
                  positive: true
                },
                {
                  emoji: '🌾',
                  label: 'CS por minuto',
                  calc: 'por CS/min',
                  value: '+0.1',
                  positive: true
                },
                {
                  emoji: '💀',
                  label: 'Morte',
                  calc: 'por morte',
                  value: '-1',
                  positive: false
                },
                {
                  emoji: '⚰️',
                  label: 'Derrota',
                  calc: 'por partida perdida',
                  value: '-5',
                  positive: false
                }
              ].map(({ emoji, label, calc, value, positive }) => (
                <div
                  key={label}
                  className="flex items-center justify-between px-5 py-4 rounded-xl"
                  style={{
                    background: 'var(--arena-surface)',
                    border: '1px solid var(--arena-border)'
                  }}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl w-7 text-center">{emoji}</span>
                    <div>
                      <span
                        className="font-semibold text-foreground block text-sm"
                        style={{ fontFamily: 'var(--font-heading)' }}
                      >
                        {label}
                      </span>
                      <span
                        className="text-xs"
                        style={{ color: 'var(--muted-foreground)' }}
                      >
                        {calc}
                      </span>
                    </div>
                  </div>
                  <span
                    className="text-2xl font-black"
                    style={{
                      fontFamily: 'var(--font-display)',
                      color: positive ? 'var(--positive)' : 'var(--negative)'
                    }}
                  >
                    {value}
                  </span>
                </div>
              ))}
            </div>

            {/* Score example card */}
            <div
              className="rounded-2xl overflow-hidden"
              style={{
                border: '1px solid var(--arena-border)',
                background: 'var(--arena-surface)'
              }}
            >
              <div
                className="px-6 py-4 border-b"
                style={{
                  borderColor: 'var(--arena-border)',
                  background: 'oklch(0.65 0.2 250 / 0.08)'
                }}
              >
                <p
                  className="text-xs font-semibold tracking-widest uppercase"
                  style={{
                    color: 'var(--hextech-blue-light)',
                    fontFamily: 'var(--font-heading)'
                  }}
                >
                  Exemplo de partida
                </p>
              </div>
              <div className="p-6 space-y-4 mb-2">
                {[
                  {
                    label: '10 kills',
                    sub: '10 × +2',
                    pts: '+20',
                    positive: true
                  },
                  {
                    label: '5 assistências',
                    sub: '5 × +1.5',
                    pts: '+7.5',
                    positive: true
                  },
                  {
                    label: 'Vitória',
                    sub: 'resultado',
                    pts: '+5',
                    positive: true
                  },
                  {
                    label: '2 mortes',
                    sub: '2 × -1',
                    pts: '-2',
                    positive: false
                  }
                ].map(({ label, sub, pts, positive }) => (
                  <div
                    key={label}
                    className="flex items-center justify-between"
                  >
                    <div>
                      <span
                        className="font-medium text-foreground text-sm block"
                        style={{ fontFamily: 'var(--font-heading)' }}
                      >
                        {label}
                      </span>
                      <span
                        className="text-xs"
                        style={{ color: 'var(--muted-foreground)' }}
                      >
                        {sub}
                      </span>
                    </div>
                    <span
                      className="text-lg font-bold"
                      style={{
                        color: positive ? 'var(--positive)' : 'var(--negative)',
                        fontFamily: 'var(--font-heading)'
                      }}
                    >
                      {pts}
                    </span>
                  </div>
                ))}
              </div>
              <div
                className="mx-6 pt-5 pb-6 border-t flex items-center justify-between"
                style={{ borderColor: 'var(--arena-border)' }}
              >
                <span
                  className="text-base font-bold text-foreground"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  Total da partida
                </span>
                <span
                  className="text-3xl font-black"
                  style={{
                    fontFamily: 'var(--font-display)',
                    color: 'var(--hextech-gold)'
                  }}
                >
                  +30.5 pts
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      {/*  CTA FINAL                                            */}
      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <section className="py-32 px-6 relative overflow-hidden" id="comecar">
        {/*
         * ESPAÇO PARA IMAGEM DE FUNDO — Seção CTA
         *
         * DESCRIÇÃO PARA IA GERADORA:
         * Vista aérea do Summoner's Rift transformado em arena de campeonato
         * com arquibancadas lotadas de torcedores pixelados ao redor.
         * No centro, placar holográfico enorme. Raios de luz subindo do centro da arena.
         * Tom cinematográfico, ângulo dramático de câmera de cima (top-down a 30°).
         * Paleta: verde/roxo profundo do Rift com overlays de azul hextech e dourado.
         * Usar como imagem de fundo com gradient overlay para legibilidade do texto.
         */}

        {/* Ambient gradient layers */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 80% 70% at 50% 50%, oklch(0.35 0.15 250 / 0.25) 0%, oklch(0.13 0.02 260) 70%)'
          }}
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 50% 40% at 50% 80%, oklch(0.55 0.14 85 / 0.15) 0%, transparent 70%)'
          }}
        />

        <div className="relative z-10 max-w-3xl mx-auto text-center">
          <div
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-8"
            style={{
              background: 'oklch(0.78 0.16 85 / 0.12)',
              border: '1px solid oklch(0.78 0.16 85 / 0.35)',
              boxShadow: '0 0 40px oklch(0.78 0.16 85 / 0.2)'
            }}
          >
            <Trophy
              className="w-8 h-8"
              style={{ color: 'var(--hextech-gold)' }}
            />
          </div>

          <h2
            className="text-5xl sm:text-6xl lg:text-7xl font-black mb-6 leading-[0.95] tracking-tight"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Comece grátis hoje
          </h2>

          <p
            className="text-xl mb-3 max-w-xl mx-auto"
            style={{
              color: 'var(--muted-foreground)',
              fontFamily: 'var(--font-heading)'
            }}
          >
            Sem cartão de crédito. Sem limites de membros.
          </p>
          <p
            className="text-base mb-12"
            style={{ color: 'var(--muted-foreground)' }}
          >
            Racing of Legends é{' '}
            <span style={{ color: 'var(--hextech-gold)', fontWeight: 700 }}>
              100% gratuito
            </span>{' '}
            para todos os invocadores.
          </p>

          <Link
            href="/login"
            className="inline-flex items-center gap-3 px-10 py-5 rounded-xl text-lg font-bold tracking-wide transition-all duration-200 hover:scale-105 active:scale-95"
            style={{
              background: 'var(--hextech-gold)',
              color: 'oklch(0.13 0.02 260)',
              fontFamily: 'var(--font-heading)',
              boxShadow: '0 0 48px oklch(0.78 0.16 85 / 0.45)'
            }}
          >
            <Trophy className="w-5 h-5" />
            Criar meu campeonato
          </Link>
        </div>
      </section>

      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      {/*  FOOTER                                               */}
      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <footer
        className="py-10 px-6 border-t"
        style={{
          borderColor: 'var(--arena-border)',
          background: 'var(--arena-surface)'
        }}
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <Image
                src="/logo.png"
                alt="Racing of Legends"
                width={128}
                height={128}
              />
            </div>
            <p
              className="text-xs text-center"
              style={{ color: 'var(--muted-foreground)' }}
            >
              Não afiliado à Riot Games. League of Legends é marca registrada da
              Riot Games, Inc.
            </p>
            <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
              © 2026 Racing of Legends
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
