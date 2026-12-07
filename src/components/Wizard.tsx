import { ArrowRight, Send } from 'lucide-react';
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import type { OficinaConfig } from '../config/types';
import { trackEvent } from '../lib/analytics';
import { descreverQuando, montarMensagem } from '../lib/mensagem';
import { linkWhatsapp } from '../lib/whatsapp';
import { COMPONENTES } from '../steps';
import type { StepProps } from '../steps/types';
import { GRUPOS, STEPS } from '../wizard/steps';
import { etapaAnterior, etapasVisiveis, progresso, proximaEtapa } from '../wizard/navegacao';
import { apagarRascunho, carregarRascunho, salvarRascunho } from '../wizard/persistence';
import { estadoInicial, wizardReducer, type WizardAction } from '../wizard/reducer';
import type { RespostasPatch, WizardState } from '../wizard/types';
import { etapaValida, validarEtapa, type ContextoValidacao } from '../wizard/validation';
import { FooterContato } from './FooterContato';
import { Header } from './Header';
import { ObrigadoScreen } from './ObrigadoScreen';
import { ResumeBanner } from './ResumeBanner';
import { BarraAcao, BotaoPrimario, StepShell } from './StepShell';
import { BoasVindas } from './BoasVindas';

/** Pausa curta antes do avanço automático, para a pessoa ver o card marcado. */
const ATRASO_AUTO_AVANCO = 180;

export function Wizard({ cfg }: { cfg: OficinaConfig }) {
  const [state, dispatch] = useReducer(wizardReducer, undefined, () => estadoInicial(STEPS[0]!.id));
  const [rascunho, setRascunho] = useState<WizardState | null>(() => carregarRascunho(cfg.slug));
  const [tentou, setTentou] = useState(false);
  const [direcao, setDirecao] = useState<'frente' | 'tras'>('frente');
  const tituloRef = useRef<HTMLHeadingElement>(null);
  const conteudoRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const primeiraRenderizacao = useRef(true);

  const ctx = useMemo<ContextoValidacao>(() => ({ cfg, hoje: new Date() }), [cfg]);
  const step = STEPS.find((s) => s.id === state.stepId) ?? STEPS[0]!;
  const erros = tentou ? validarEtapa(step.id, state.respostas, ctx) : {};

  // Salva o progresso (exceto enquanto a pessoa decide se retoma o rascunho anterior).
  useEffect(() => {
    if (rascunho) return;
    if (state.enviado) apagarRascunho(cfg.slug);
    else salvarRascunho(cfg.slug, state);
  }, [state, rascunho, cfg.slug]);

  // Troca de etapa: rolagem para o topo, foco no título e evento.
  useEffect(() => {
    trackEvent('etapa_vista', { etapa: state.stepId });
    if (primeiraRenderizacao.current) {
      primeiraRenderizacao.current = false;
      return;
    }
    setTentou(false);
    window.scrollTo({ top: 0 });
    tituloRef.current?.focus({ preventScroll: true });
  }, [state.stepId]);

  // Depois de uma tentativa inválida, leva o foco ao primeiro campo com erro.
  useEffect(() => {
    if (!tentou) return;
    const campo = conteudoRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
    campo?.focus();
  }, [tentou]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const irPara = useCallback(
    (stepId: WizardState['stepId'], dir: 'frente' | 'tras', voltarParaRevisao?: boolean) => {
      setDirecao(dir);
      dispatch({ type: 'IR_PARA', stepId, voltarParaRevisao });
    },
    [],
  );

  /** Valida a etapa atual (sobre o estado informado) e segue em frente. */
  const avancarDe = useCallback(
    (base: WizardState) => {
      if (!etapaValida(base.stepId, base.respostas, ctx)) {
        setTentou(true);
        return;
      }
      const proxima = proximaEtapa(base, ctx);
      if (!proxima) return;
      trackEvent('etapa_concluida', { etapa: base.stepId });
      irPara(proxima, 'frente', proxima === 'revisao' ? false : base.voltarParaRevisao);
    },
    [ctx, irPara],
  );

  const definir = useCallback(
    (patch: RespostasPatch, opcoes?: { avancar?: boolean }) => {
      const acao: WizardAction = { type: 'SET', patch };
      dispatch(acao);
      if (!opcoes?.avancar) return;
      const novo = wizardReducer(state, acao);
      if (!etapaValida(novo.stepId, novo.respostas, ctx)) return;
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => avancarDe(novo), ATRASO_AUTO_AVANCO);
    },
    [state, ctx, avancarDe],
  );

  const voltar = () => {
    window.clearTimeout(timer.current);
    // No fluxo "editar", voltar cancela a edição e retorna à revisão.
    if (state.voltarParaRevisao && state.stepId !== 'revisao')
      return irPara('revisao', 'tras', false);
    const anterior = etapaAnterior(state, cfg);
    if (anterior) irPara(anterior, 'tras');
  };

  const mensagem = montarMensagem(state.respostas, cfg);
  const linkMensagem = linkWhatsapp(cfg.whatsapp, mensagem);

  if (state.enviado) {
    return (
      <Layout cfg={cfg} podeVoltar={false} onVoltar={voltar}>
        <ObrigadoScreen
          cfg={cfg}
          disponibilidade={descreverQuando(state.respostas)}
          linkMensagem={linkMensagem}
          onNovo={() => dispatch({ type: 'REINICIAR', primeiraEtapa: STEPS[0]!.id })}
        />
      </Layout>
    );
  }

  const prog = progresso(state.stepId, state.respostas, cfg);
  const Componente = COMPONENTES[step.id];
  const props: StepProps = {
    r: state.respostas,
    cfg,
    dispatch,
    erros,
    definir,
    avancar: () => avancarDe(state),
  };
  const primeira = etapasVisiveis(state.respostas, cfg)[0]?.id === step.id;
  const jaRespondida = etapaValida(step.id, state.respostas, ctx);

  let acao: React.ReactNode = null;
  let apoio: React.ReactNode = null;
  if (step.id === 'revisao') {
    apoio = 'Abre o WhatsApp com a mensagem pronta. A oficina confirma o horário por lá.';
    acao = (
      <a
        href={linkMensagem}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => {
          trackEvent('agendamento_solicitado', {
            servicos: state.respostas.servicos.join(','),
            urgencia: state.respostas.urgencia,
            tipo_veiculo: state.respostas.veiculo.tipo,
          });
          // Deixa o navegador abrir o link antes de trocar a tela.
          window.setTimeout(() => dispatch({ type: 'ENVIADO' }), 300);
        }}
        className="pressionavel flex min-h-14 w-full items-center justify-center gap-2.5 rounded-full bg-whatsapp px-6 text-[17px] font-bold text-[#06291a] shadow-flutuante"
      >
        <Send className="size-5" aria-hidden="true" />
        Solicitar agendamento
      </a>
    );
  } else if (!step.autoAdvance || jaRespondida || state.respostas.urgencia === 'parado') {
    const n = state.respostas.servicos.length;
    if (step.id === 'servicos' && n > 0)
      apoio = n === 1 ? '1 serviço selecionado' : `${n} serviços selecionados`;
    acao = (
      <BotaoPrimario
        onClick={() => avancarDe(state)}
        icone={<ArrowRight className="size-5" aria-hidden="true" />}
      >
        {state.voltarParaRevisao ? 'Salvar e voltar à revisão' : 'Continuar'}
      </BotaoPrimario>
    );
  }

  return (
    <Layout
      cfg={cfg}
      podeVoltar={!primeira || state.voltarParaRevisao}
      onVoltar={voltar}
      progresso={{
        atual: prog.grupoAtual,
        total: prog.totalGrupos,
        fracao: prog.fracao,
        rotulo: GRUPOS[prog.grupo],
      }}
      acao={acao && <BarraAcao apoio={apoio}>{acao}</BarraAcao>}
    >
      {rascunho && (
        <ResumeBanner
          onContinuar={() => {
            dispatch({ type: 'RESTAURAR', state: rascunho });
            setRascunho(null);
            trackEvent('progresso_retomado', { etapa: rascunho.stepId });
          }}
          onRecomecar={() => {
            apagarRascunho(cfg.slug);
            setRascunho(null);
          }}
        />
      )}
      <div
        ref={conteudoRef}
        key={step.id}
        className={`flex flex-1 flex-col ${direcao === 'frente' ? 'anim-entrar' : 'anim-voltar'}`}
      >
        <StepShell
          ref={tituloRef}
          titulo={step.titulo}
          topo={primeira && !rascunho ? <BoasVindas cfg={cfg} /> : undefined}
        >
          <Componente {...props} />
        </StepShell>
      </div>
    </Layout>
  );
}

function Layout({
  cfg,
  children,
  acao,
  ...header
}: {
  cfg: OficinaConfig;
  children: React.ReactNode;
  acao?: React.ReactNode;
  podeVoltar: boolean;
  onVoltar: () => void;
  progresso?: React.ComponentProps<typeof Header>['progresso'];
}) {
  return (
    <div className="relative flex min-h-dvh flex-col">
      {/* Brilho suave com a cor da oficina no topo da página. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-72 bg-[radial-gradient(80%_100%_at_50%_0%,color-mix(in_srgb,var(--cor-primaria)_10%,transparent),transparent)]"
      />
      <Header cfg={cfg} {...header} />
      <main
        className={`mx-auto flex w-full max-w-lg flex-1 flex-col px-4 pt-4 ${acao ? 'pb-36' : 'pb-4'}`}
      >
        {children}
        <FooterContato cfg={cfg} />
      </main>
      {acao}
    </div>
  );
}
