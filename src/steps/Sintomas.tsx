import { ChipGroup } from '../components/ChipGroup';
import { Campo, classeInput } from '../components/Campo';
import { LIMITE_DESCRICAO } from '../wizard/validation';
import type { StepProps } from './types';

export function Sintomas({ r, cfg, dispatch, definir, erros }: StepProps) {
  const grupos = r.servicos
    .map((id) => cfg.servicos.find((s) => s.id === id))
    .filter((s): s is NonNullable<typeof s> => Boolean(s && s.sintomas.length > 0));
  const restante = LIMITE_DESCRICAO - r.descricao.length;

  return (
    <div className="grid gap-7">
      {grupos.map((s) => (
        <ChipGroup
          key={s.id}
          legenda={s.nome}
          opcoes={s.sintomas}
          selecionados={r.sintomas[s.id] ?? []}
          onToggle={(sintoma) => dispatch({ type: 'TOGGLE_SINTOMA', servico: s.id, sintoma })}
        />
      ))}
      <Campo
        label={grupos.length ? 'Quer contar mais? (opcional)' : 'Descreva com suas palavras'}
        erro={erros.descricao}
        dica={
          restante < 100
            ? `${restante} caracteres restantes`
            : 'Quando começou, em que situação acontece…'
        }
      >
        {(p) => (
          <textarea
            {...p}
            rows={4}
            maxLength={LIMITE_DESCRICAO + 50}
            className={`${classeInput} min-h-32 resize-y leading-relaxed`}
            placeholder="Ex.: faz um barulho quando passo em lombada, começou semana passada."
            value={r.descricao}
            onChange={(e) => definir({ descricao: e.target.value })}
          />
        )}
      </Campo>
    </div>
  );
}
