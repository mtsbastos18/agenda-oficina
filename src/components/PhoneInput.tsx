import type { InputHTMLAttributes } from 'react';
import { mascararTelefone } from '../lib/telefone';
import { classeInput } from './Campo';

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> & {
  value: string;
  onChange: (valor: string) => void;
};

export function PhoneInput({ value, onChange, ...rest }: Props) {
  return (
    <input
      {...rest}
      type="tel"
      inputMode="numeric"
      autoComplete="tel-national"
      placeholder="(11) 98765-4321"
      maxLength={16}
      className={classeInput}
      value={mascararTelefone(value)}
      onChange={(e) => onChange(mascararTelefone(e.target.value))}
    />
  );
}
