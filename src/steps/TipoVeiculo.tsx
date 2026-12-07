import { MensagemErro } from '../components/Campo';
import { OptionTile } from '../components/OptionTile';
import type { TipoVeiculo as Tipo } from '../config/types';
import { icones } from '../lib/icones';
import type { StepProps } from './types';

const OPCOES: { tipo: Tipo; titulo: string; icone: keyof typeof icones }[] = [
  { tipo: 'carro', titulo: 'Carro', icone: 'carro' },
  { tipo: 'moto', titulo: 'Moto', icone: 'moto' },
  { tipo: 'utilitario', titulo: 'Utilitário ou caminhonete', icone: 'utilitario' },
];

export function TipoVeiculo({ r, cfg, definir, erros }: StepProps) {
  const opcoes = OPCOES.filter((o) => o.tipo !== 'moto' || cfg.atendeMotos);
  return (
    <>
      <div className={`grid gap-3 ${opcoes.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
        {opcoes.map((o) => (
          <OptionTile
            key={o.tipo}
            destaque
            icone={icones[o.icone]}
            titulo={o.titulo}
            selecionado={r.veiculo.tipo === o.tipo}
            onClick={() => definir({ veiculo: { tipo: o.tipo } }, { avancar: true })}
          />
        ))}
      </div>
      <MensagemErro>{erros.tipo}</MensagemErro>
    </>
  );
}
