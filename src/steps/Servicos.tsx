import { MensagemErro } from '../components/Campo';
import { OptionTile } from '../components/OptionTile';
import { icones } from '../lib/icones';
import { servicosDisponiveis } from '../lib/servicos';
import type { StepProps } from './types';

export function Servicos({ r, cfg, dispatch, erros }: StepProps) {
  const servicos = servicosDisponiveis(cfg, r.veiculo.tipo);
  return (
    <>
      <div className="grid grid-cols-2 gap-3" role="group" aria-label="Serviços">
        {servicos.map((s) => (
          <OptionTile
            key={s.id}
            tipo="checkbox"
            icone={icones[s.icone]}
            titulo={s.nome}
            descricao={s.descricao}
            selecionado={r.servicos.includes(s.id)}
            onClick={() => dispatch({ type: 'TOGGLE_SERVICO', id: s.id })}
          />
        ))}
      </div>
      <MensagemErro>{erros.servicos}</MensagemErro>
    </>
  );
}
