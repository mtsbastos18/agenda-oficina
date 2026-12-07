/** Fora do MVP: anexos (foto/vídeo do problema). */
export interface Anexo {
  id: string;
  tipo: 'foto' | 'video';
  /** URL pública após upload (ex.: Supabase Storage). */
  url: string;
  tamanhoBytes: number;
}

export interface UploaderAnexos {
  enviar(arquivo: File, oficinaSlug: string): Promise<Anexo>;
}
