export function somenteDigitos(valor: string): string {
  return valor.replace(/\D/g, '');
}

/** Remove o DDI 55 quando o usuário cola o número completo (+55 11 9...). */
function semDdi(digitos: string): string {
  return digitos.length > 11 && digitos.startsWith('55') ? digitos.slice(2) : digitos;
}

/** Aplica a máscara brasileira enquanto o usuário digita: (11) 98765-4321 / (11) 3456-7890. */
export function mascararTelefone(valor: string): string {
  const d = semDdi(somenteDigitos(valor)).slice(0, 11);
  if (d.length === 0) return '';
  if (d.length <= 2) return `(${d}`;
  const ddd = d.slice(0, 2);
  const resto = d.slice(2);
  if (resto.length <= 4) return `(${ddd}) ${resto}`;
  // Celular (9 dígitos) quebra em 5+4; fixo (8 dígitos) em 4+4.
  const corte = d.length === 11 ? 5 : 4;
  return `(${ddd}) ${resto.slice(0, corte)}-${resto.slice(corte)}`;
}

function dddValido(ddd: string): boolean {
  return /^[1-9][1-9]$/.test(ddd);
}

/** Celular BR: DDD válido + 9 dígitos começando com 9. */
export function celularValido(valor: string): boolean {
  const d = semDdi(somenteDigitos(valor));
  return d.length === 11 && dddValido(d.slice(0, 2)) && d[2] === '9';
}

/** Celular ou fixo BR (fixo: 8 dígitos começando de 2 a 5). */
export function telefoneValido(valor: string): boolean {
  const d = semDdi(somenteDigitos(valor));
  if (celularValido(d)) return true;
  return d.length === 10 && dddValido(d.slice(0, 2)) && /[2-5]/.test(d[2] ?? '');
}

/** Formato aceito pelo wa.me: só dígitos, com DDI. */
export function paraWhatsapp(valor: string): string {
  const d = somenteDigitos(valor);
  return d.length <= 11 ? `55${d}` : d;
}
