# Fora do MVP: terreno preparado

Nada aqui é usado pelo app ainda. São só os contratos para as próximas fases.

| Recurso                                | Onde vai encaixar                                                                                                                                                                 |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Upload de foto/vídeo** (`anexos.ts`) | Nova etapa em `src/wizard/steps.ts` (grupo `sintomas`), campo `Respostas.anexos` (hoje `never`), link dos arquivos na `montarMensagem`.                                           |
| **Leads no Supabase** (`leads.ts`)     | Implementar `LeadSink` e chamar no clique de "Enviar no WhatsApp" (Wizard), _sem bloquear_ a abertura do WhatsApp. `ouvirEventos()` de `lib/analytics.ts` também serve de gancho. |
| **Consulta por placa** (`placa.ts`)    | Etapa opcional antes de `marca`, preenchendo `veiculo.marca/modelo/ano` via `definir()`; as etapas seguintes viram confirmação.                                                   |
