import { somenteDigitos } from './telefone';

/** Monta o link wa.me. Sem texto = conversa em branco ("Fale direto com a oficina"). */
export function linkWhatsapp(numero: string, texto?: string): string {
  const base = `https://wa.me/${somenteDigitos(numero)}`;
  return texto ? `${base}?text=${encodeURIComponent(texto)}` : base;
}
