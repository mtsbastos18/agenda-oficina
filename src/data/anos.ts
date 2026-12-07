export const ANO_MINIMO = 1980;

/** Do ano-modelo seguinte até 1980, em ordem decrescente. */
export function listaAnos(hoje = new Date()): number[] {
  const max = hoje.getFullYear() + 1;
  return Array.from({ length: max - ANO_MINIMO + 1 }, (_, i) => max - i);
}
