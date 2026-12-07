import { MessageCircle, Phone } from 'lucide-react';
import { Campo, MensagemErro, classeInput } from '../components/Campo';
import { PhoneInput } from '../components/PhoneInput';
import { Segmented } from '../components/Segmented';
import { PREFERENCIAS_CONTATO } from '../data/opcoes';
import type { PreferenciaContato } from '../wizard/types';
import type { StepProps } from './types';

const ICONES = { whatsapp: MessageCircle, ligacao: Phone };

export function Dados({ r, definir, erros }: StepProps) {
  const ligacao = r.contato.preferencia === 'ligacao';
  return (
    <div className="grid gap-6">
      <Campo label="Seu nome" erro={erros.nome}>
        {(p) => (
          <input
            {...p}
            className={classeInput}
            autoComplete="name"
            autoCapitalize="words"
            enterKeyHint="next"
            placeholder="Como podemos te chamar?"
            value={r.contato.nome}
            onChange={(e) => definir({ contato: { nome: e.target.value } })}
          />
        )}
      </Campo>
      <Campo
        label={ligacao ? 'Telefone com DDD' : 'WhatsApp com DDD'}
        erro={erros.whatsapp}
        dica="Usado só para confirmar seu agendamento."
      >
        {(p) => (
          <PhoneInput
            {...p}
            value={r.contato.whatsapp}
            onChange={(v) => definir({ contato: { whatsapp: v } })}
          />
        )}
      </Campo>
      <div>
        <p className="mb-2.5 text-[15px] font-semibold text-tinta">
          Prefere que a oficina responda por
        </p>
        <Segmented
          rotulo="Forma de contato preferida"
          valor={r.contato.preferencia}
          opcoes={(Object.keys(PREFERENCIAS_CONTATO) as PreferenciaContato[]).map((p) => ({
            valor: p,
            titulo: PREFERENCIAS_CONTATO[p],
            icone: ICONES[p],
          }))}
          onChange={(preferencia) => definir({ contato: { preferencia } })}
        />
        <MensagemErro>{erros.preferencia}</MensagemErro>
      </div>
    </div>
  );
}
