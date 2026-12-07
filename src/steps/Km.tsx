import { MensagemErro } from '../components/Campo';
import { RadioList } from '../components/RadioList';
import { FAIXAS_KM } from '../data/opcoes';
import type { FaixaKm } from '../wizard/types';
import type { StepProps } from './types';

export function Km({ r, definir, erros }: StepProps) {
  return (
    <>
      <RadioList
        rotulo="Quilometragem"
        valor={r.veiculo.km}
        opcoes={(Object.keys(FAIXAS_KM) as FaixaKm[]).map((k) => ({
          valor: k,
          titulo: FAIXAS_KM[k],
        }))}
        onChange={(km) => definir({ veiculo: { km } }, { avancar: true })}
      />
      <MensagemErro>{erros.km}</MensagemErro>
    </>
  );
}
