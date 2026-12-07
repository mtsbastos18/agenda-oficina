import { PreviaMensagem } from '../components/PreviaMensagem';
import { ReviewSummary } from '../components/ReviewSummary';
import { montarMensagem } from '../lib/mensagem';
import type { StepProps } from './types';

export function Revisao({ r, cfg, dispatch }: StepProps) {
  return (
    <div className="grid gap-4">
      <ReviewSummary
        r={r}
        cfg={cfg}
        onEditar={(etapa) => dispatch({ type: 'IR_PARA', stepId: etapa, voltarParaRevisao: true })}
      />
      <PreviaMensagem mensagem={montarMensagem(r, cfg)} />
    </div>
  );
}
