import { useEffect, useState } from 'react';
import { Wizard } from './components/Wizard';
import { SLUGS_OFICINAS, carregarOficina, carregarTodas } from './config/oficinas';
import { caminhoSemBase, resolveOficina, subdominioCandidato } from './config/resolveOficina';
import type { OficinaConfig } from './config/types';
import { definirContexto, trackEvent } from './lib/analytics';
import { aplicarSeoRuntime } from './lib/seo';
import { aplicarTema } from './lib/tema';

type Estado =
  { status: 'carregando' } | { status: 'ok'; cfg: OficinaConfig } | { status: 'nao-encontrada' };

async function descobrirOficina(): Promise<OficinaConfig | null> {
  const envSlug = import.meta.env.VITE_OFICINA as string | undefined;
  const { hostname, hash } = window.location;
  const pathname = caminhoSemBase(window.location.pathname, import.meta.env.BASE_URL);

  // Só carrega todas as configs se precisar mapear um subdomínio "apelido" (campo subdominios).
  let subdominios: Record<string, string> | undefined;
  const sub = subdominioCandidato(hostname);
  if (!envSlug && sub && !SLUGS_OFICINAS.includes(sub) && !pathname.startsWith('/o/')) {
    const todas = await carregarTodas();
    subdominios = Object.fromEntries(
      todas.flatMap((c) => (c.subdominios ?? []).map((s) => [s, c.slug])),
    );
  }

  const res = resolveOficina({
    envSlug,
    padraoSlug: import.meta.env.VITE_OFICINA_PADRAO as string | undefined,
    hostname,
    pathname,
    hash,
    slugs: SLUGS_OFICINAS,
    subdominios,
  });
  return res ? carregarOficina(res.slug) : null;
}

export default function App() {
  const [estado, setEstado] = useState<Estado>({ status: 'carregando' });
  const [hash, setHash] = useState(() => window.location.hash);

  // Trocar #slug no link troca a oficina sem recarregar.
  useEffect(() => {
    const aoMudar = () => setHash(window.location.hash);
    window.addEventListener('hashchange', aoMudar);
    return () => window.removeEventListener('hashchange', aoMudar);
  }, []);

  useEffect(() => {
    let ativo = true;
    descobrirOficina()
      .then((cfg) => {
        if (!ativo) return;
        if (!cfg) return setEstado({ status: 'nao-encontrada' });
        aplicarTema(cfg.cores);
        aplicarSeoRuntime(cfg);
        definirContexto({ oficina: cfg.slug });
        trackEvent('oficina_carregada');
        setEstado({ status: 'ok', cfg });
      })
      .catch(() => ativo && setEstado({ status: 'nao-encontrada' }));
    return () => {
      ativo = false;
    };
  }, [hash]);

  if (estado.status === 'carregando') {
    return (
      <div className="flex min-h-dvh items-center justify-center" role="status" aria-live="polite">
        <span className="size-10 animate-spin rounded-full border-4 border-slate-200 border-t-slate-600 motion-reduce:animate-none" />
        <span className="sr-only">Carregando…</span>
      </div>
    );
  }

  if (estado.status === 'nao-encontrada') return <NaoEncontrada />;
  return <Wizard key={estado.cfg.slug} cfg={estado.cfg} />;
}

function NaoEncontrada() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center px-6">
      <h1 className="text-2xl font-extrabold">Oficina não encontrada</h1>
      <p className="mt-2 text-slate-700">Confira o link que você recebeu da oficina.</p>
      {import.meta.env.DEV && (
        <nav aria-label="Oficinas disponíveis (dev)" className="mt-8">
          <p className="text-sm font-semibold uppercase text-slate-600">
            Modo dev: oficinas disponíveis
          </p>
          <ul className="mt-2 grid gap-2">
            {SLUGS_OFICINAS.map((s) => (
              <li key={s}>
                <a className="font-semibold text-blue-700 underline" href={`/o/${s}/`}>
                  /o/{s}/
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </main>
  );
}
