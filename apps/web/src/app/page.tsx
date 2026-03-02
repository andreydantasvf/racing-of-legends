'use client';

import { authClient } from '@/lib/auth-client';

export default function Home() {
  const { data: session, isPending } = authClient.useSession();

  async function signInGoogle() {
    await authClient.signIn.social({ provider: 'google', callbackURL: '/' });
  }

  async function signInDiscord() {
    await authClient.signIn.social({ provider: 'discord', callbackURL: '/' });
  }

  async function signOut() {
    await authClient.signOut({
      fetchOptions: { onSuccess: () => window.location.reload() }
    });
  }

  if (isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950">
        <p className="text-zinc-400 text-sm">Carregando sessão...</p>
      </div>
    );
  }

  // ── Logado ──────────────────────────────────────────────────────────────
  if (session) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 p-8">
        <div className="max-w-2xl mx-auto flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-semibold">Sessão ativa</h1>
            <button
              onClick={signOut}
              className="text-sm px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 transition-colors text-zinc-300"
            >
              Sign out
            </button>
          </div>

          {/* User info */}
          <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-5 flex items-center gap-4">
            {session.user.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={session.user.image}
                alt={session.user.name}
                className="w-14 h-14 rounded-full object-cover"
              />
            )}
            <div className="flex flex-col gap-1">
              <p className="font-medium text-white">{session.user.name}</p>
              <p className="text-sm text-zinc-400">{session.user.email}</p>
              <p className="text-xs text-zinc-500 font-mono">
                ID: {session.user.id}
              </p>
            </div>
          </div>

          {/* Session token */}
          <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-5 flex flex-col gap-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
              Session Token
            </p>
            <p className="text-xs font-mono break-all text-green-400">
              {session.session.token}
            </p>
          </div>

          {/* Raw session JSON */}
          <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-5 flex flex-col gap-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
              Payload completo
            </p>
            <pre className="text-xs font-mono text-zinc-300 overflow-auto whitespace-pre-wrap">
              {JSON.stringify(session, null, 2)}
            </pre>
          </div>
        </div>
      </div>
    );
  }

  // ── Não logado ───────────────────────────────────────────────────────────
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950">
      <div className="flex flex-col items-center gap-8 w-full max-w-sm px-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <h1 className="text-2xl font-bold text-white">Racing of Legends</h1>
          <p className="text-sm text-zinc-400">
            Entre com sua conta para continuar
          </p>
        </div>

        <div className="flex flex-col gap-3 w-full">
          {/* Google */}
          <button
            onClick={signInGoogle}
            className="flex items-center justify-center gap-3 w-full py-3 px-4 rounded-xl bg-white hover:bg-zinc-100 transition-colors text-zinc-900 font-medium text-sm"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 18 18"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"
                fill="#4285F4"
              />
              <path
                d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.258c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"
                fill="#34A853"
              />
              <path
                d="M3.964 10.707A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.707V4.961H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.039l3.007-2.332z"
                fill="#FBBC05"
              />
              <path
                d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.961L3.964 7.293C4.672 5.163 6.656 3.58 9 3.58z"
                fill="#EA4335"
              />
            </svg>
            Entrar com Google
          </button>

          {/* Discord */}
          <button
            onClick={signInDiscord}
            className="flex items-center justify-center gap-3 w-full py-3 px-4 rounded-xl bg-[#5865F2] hover:bg-[#4752c4] transition-colors text-white font-medium text-sm"
          >
            <svg
              width="20"
              height="15"
              viewBox="0 0 20 15"
              xmlns="http://www.w3.org/2000/svg"
              fill="white"
            >
              <path d="M16.93 1.33A16.46 16.46 0 0 0 12.86 0c-.18.33-.4.77-.54 1.12a15.26 15.26 0 0 0-4.64 0A11.94 11.94 0 0 0 7.13 0a16.54 16.54 0 0 0-4.07 1.34A17.47 17.47 0 0 0 .06 11.37a16.6 16.6 0 0 0 5.07 2.57c.41-.56.77-1.15 1.08-1.77a10.77 10.77 0 0 1-1.7-.82c.14-.1.28-.21.42-.32a11.84 11.84 0 0 0 10.14 0c.13.11.28.22.42.32-.54.32-1.11.6-1.7.82.31.62.67 1.21 1.08 1.77a16.54 16.54 0 0 0 5.08-2.57 17.43 17.43 0 0 0-2.99-10.04zM6.68 9.3c-1 0-1.83-.93-1.83-2.07s.8-2.07 1.83-2.07c1.02 0 1.85.93 1.83 2.07 0 1.14-.81 2.07-1.83 2.07zm6.64 0c-1.01 0-1.83-.93-1.83-2.07s.8-2.07 1.83-2.07c1.02 0 1.84.93 1.83 2.07 0 1.14-.8 2.07-1.83 2.07z" />
            </svg>
            Entrar com Discord
          </button>
        </div>
      </div>
    </div>
  );
}
