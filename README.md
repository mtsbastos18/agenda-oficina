# Agendamento de avaliação para oficinas (white-label)

Página em formato quiz para o cliente **solicitar o agendamento de uma avaliação**: em ~1 minuto,
no celular, ele conta o que o veículo tem e em que dias pode levá-lo, e envia tudo para a oficina
**pelo WhatsApp** com a mensagem pronta. A oficina responde confirmando o horário.

Não há orçamento prévio: oficinas raramente passam preço sem ver o veículo. O objetivo é chegar com
o diagnóstico inicial e a disponibilidade do cliente já organizados.

É 100% estática, sem backend. Cada oficina é só um arquivo de configuração.

**Stack:** Vite, React 19, TypeScript, Tailwind CSS v4, lucide-react e Vitest.

```bash
npm install
npm run dev          # http://localhost:5173/o/auto-center-silva/
npm test             # testes unitários
npm run lint         # ESLint (+ Prettier via eslint-config-prettier)
npm run build        # checagem de tipos + build de produção em dist/
npm run preview      # serve o dist/ (também na rede local)
```

## Fluxo

| #   | Etapa                                                                                  | Grupo (barra "Etapa X de 7") |
| --- | -------------------------------------------------------------------------------------- | ---------------------------- |
| 1   | Tipo de veículo (moto só se `atendeMotos`)                                             | Veículo                      |
| 2   | Marca (busca e "Outra")                                                                | Veículo                      |
| 3   | Modelo + motorização (opcional, com sugestões) + ano                                   | Veículo                      |
| 4   | Km aproximado                                                                          | Veículo                      |
| 5   | Serviços (múltipla escolha)                                                            | Serviço                      |
| 6   | Sintomas dos serviços escolhidos + descrição livre                                     | Sintomas                     |
| 7   | Urgência (se "parado": aviso + botão de guincho, se `temGuincho`)                      | Situação                     |
| 8   | Disponibilidade: até 3 dias entre os próximos dias abertos (ou "qualquer dia") + turno | Disponibilidade              |
| 9   | Nome, WhatsApp e preferência de contato                                                | Seus dados                   |
| 10  | Revisão com "editar" em cada bloco, prévia da mensagem e **Solicitar agendamento**     | Revisão                      |
| ✓   | Obrigado: endereço, horário, "Como chegar"                                             | n/a                          |

As etapas de escolha única avançam sozinhas. O progresso fica salvo no `localStorage`
(por oficina, válido por 7 dias), e quem volta à página vê a opção "continuar de onde parou".

## Criar uma nova oficina

1. **Copie um exemplo:** `src/config/oficinas/auto-center-silva.ts` → `src/config/oficinas/<slug>.ts`.
   O nome do arquivo **é** o slug (minúsculas e hífens). Não é preciso registrar em nenhum outro
   lugar: o arquivo é detectado automaticamente.
2. **Preencha a config** (o tipo `OficinaConfig` em `src/config/types.ts` documenta cada campo):
   - `whatsapp`: só dígitos, com 55 + DDD, ex.: `5511987654321`
   - `cores.primaria` / `cores.secundaria`: hex. A cor do texto sobre elas (branco ou escuro) é
     escolhida automaticamente.
   - `servicos`: use `servicosPadrao('revisao', 'freios', …)` e/ou serviços próprios
     (veja `garagem-do-ze.ts`, que personaliza os sintomas).
   - `temGuincho`, `guinchoWhatsapp`, `atendeMotos`, `mensagens` (saudação, boas-vindas, obrigado,
     aviso de veículo parado), `horario`, `instagram`, `subdominios`.
3. **Imagens** em `public/oficinas/<slug>/`:
   - `logo.svg` (ou png), `favicon.svg`
   - `og.jpg` 1200×630: preview do link no WhatsApp (SVG não funciona). Sem arte da oficina,
     gere uma provisória com `node scripts/gerar-og.cjs <slug> "<Nome>" "#primaria" "#secundaria"`
     (requer Playwright).
4. **Rode `npm test`.** O teste `oficinas-config.test.ts` valida toda oficina: slug igual ao nome do
   arquivo, formato do WhatsApp, **contraste AA** das cores, ícones existentes, ids de serviço únicos
   e arquivos de imagem presentes.

## Regras de disponibilidade

- A grade mostra os **próximos 12 dias em que a oficina abre** (a partir de `horario` da config), em
  até 30 dias. **Hoje** só aparece se faltar mais de 1h para fechar.
- O cliente escolhe **até 3 dias** (`MAX_DIAS` em `src/wizard/validation.ts`) ou "qualquer dia serve",
  mais o turno (manhã / tarde / tanto faz).
- Se o turno não existe num dia escolhido (ex.: sábado até 12h + "tarde"), a validação avisa.
- A mensagem traz `📅 Disponibilidade: ter 08/12, qui 10/12 ou sex 11/12 · manhã` e termina com
  "Pode me confirmar um horário?".

## Como a oficina é escolhida

Na ordem de prioridade:

1. **`VITE_OFICINA=<slug>` no build**: deploy dedicado, e a raiz `/` já é a oficina.
2. **Rota `/o/<slug>/`**: um deploy atende todas as oficinas.
3. **Subdomínio**: `<slug>.seudominio.com` ou um apelido listado em `subdominios` da config.
4. **`VITE_OFICINA_PADRAO`**: fallback para a raiz `/`.

Se nada casar, aparece "Oficina não encontrada" (em dev, a página lista as oficinas disponíveis).

**SEO / preview do link:** robôs do WhatsApp e do Facebook não executam JavaScript. Por isso o plugin
`vite/oficina-html.ts` escreve título, Open Graph, favicon e JSON-LD `AutoRepair` **direto no HTML**:
no `index.html` (modo `VITE_OFICINA`) e em `dist/o/<slug>/index.html` (modo rota).
No modo subdomínio o HTML é genérico (só o título e o favicon mudam em runtime). Para o preview
correto por subdomínio, prefira um deploy dedicado com `VITE_OFICINA`.

## Deploy

Variáveis de ambiente (veja `.env.example`):

| Variável              | Para quê                                                                                                                                                                                             |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `VITE_OFICINA`        | Build dedicado a uma oficina (opcional)                                                                                                                                                              |
| `VITE_OFICINA_PADRAO` | Oficina da raiz `/` no modo multi-oficina (opcional)                                                                                                                                                 |
| `VITE_SITE_URL`       | URL pública, ex.: `https://biomacode.com.br/agenda-oficina`. Deixa o `og:image` absoluto e, se tiver subpasta, define o prefixo dos arquivos. Na Vercel e na Netlify é detectada sozinha se omitida. |

### Vercel

1. Importe o repositório (o framework Vite é detectado; `vercel.json` já traz os rewrites).
2. **Multi-oficina:** um projeto, links `https://<projeto>.vercel.app/o/<slug>/`.
3. **Dedicado:** um projeto por oficina, cada um com `VITE_OFICINA=<slug>` e domínio próprio.

### Netlify

1. Importe o repositório. `netlify.toml` (build `npm run build`, publish `dist`) e
   `public/_redirects` já estão prontos.
2. Mesmas opções: multi-oficina por rota ou um site por oficina com `VITE_OFICINA`.

### Hospedagem comum (FTP / Apache), inclusive em subpasta

1. Confira a URL final em `.env.production` (`VITE_SITE_URL=https://biomacode.com.br/agenda-oficina`) e
   rode `npm run build`. Se a URL tiver subpasta, o caminho vira o prefixo de todos os arquivos.
   Abra `dist/index.html` num editor: os scripts devem começar com `/agenda-oficina/assets/`.

2. Envie **o conteúdo** de `dist/` (não a pasta em si) para a pasta `agenda-oficina` do site, incluindo
   o arquivo oculto `.htaccess` (alguns clientes de FTP escondem arquivos que começam com ponto).
3. Links: `https://biomacode.com.br/agenda-oficina/o/<slug>/`. Para a própria
   `/agenda-oficina/` abrir uma oficina, adicione `VITE_OFICINA_PADRAO=<slug>` no build.

Se mudar a subpasta, gere o build de novo com a nova `VITE_SITE_URL`.

## Design

- **Tipografia:** Plus Jakarta Sans (variável, empacotada via `@fontsource`, sem depender do Google Fonts).
- **Cor:** neutros frios; a cor da oficina aparece só onde importa (seleção, progresso, ação principal).
  Verde do WhatsApp no envio; verde/âmbar/vermelho para a urgência.
- **Componentes de escolha:** `OptionTile` (grade com ícone: veículo, serviços), `OptionCard` (linha com
  ícone: urgência), `RadioList` (lista agrupada: km, quando), `Segmented` (turno, contato) e `ChipGroup`
  (sintomas).
- **Navegação:** barra de progresso segmentada (uma fatia por etapa) e ação principal numa barra fixa
  no rodapé, ao alcance do polegar. Na revisão, prévia da mensagem num balão de WhatsApp.
- **Detalhes:** vibração curta ao tocar (Android), animações curtas desligadas com movimento reduzido,
  alvos de toque ≥ 48px, foco visível.

## Medição

`trackEvent()` em `src/lib/analytics.ts` dispara `etapa_vista`, `etapa_concluida`,
`progresso_retomado`, `guincho_click`, `agendamento_solicitado`, `contato_direto` e `como_chegar`,
sempre com `{ oficina: <slug> }`. Se a página tiver **GA4** (`gtag`), **Meta Pixel** (`fbq`;
`agendamento_solicitado` vira o evento padrão `Lead`) ou **GTM** (`dataLayer`), os eventos chegam lá.
Sem nenhum deles, nada quebra. Para instalar, cole o snippet da ferramenta no `index.html`.

## Estrutura

```
src/
├─ config/          tipos, catálogo de serviços, resolução da oficina, oficinas/<slug>.ts
├─ wizard/          reducer tipado, array de etapas, validação, navegação, persistência
├─ steps/           um componente por etapa + mapa StepId → componente
├─ components/      Wizard, StepShell, OptionCard, ChipGroup, ProgressBar, ReviewSummary, PreviaMensagem…
├─ lib/             montarMensagem, telefone, whatsapp, tema, seo, analytics
├─ futuro/          contratos para anexos, leads (Supabase) e consulta por placa: não implementados
└─ test/            Vitest
vite/oficina-html.ts   plugin que injeta SEO por oficina no HTML
```

**Adicionar/remover uma etapa:** edite o array em `src/wizard/steps.ts`, o validador em
`src/wizard/validation.ts` e o componente em `src/steps/index.ts`. Navegação, barra de progresso
e "editar" na revisão se ajustam sozinhos. Etapas condicionais usam `isVisible(respostas, config)`.

## Testar no celular

**Na mesma rede Wi-Fi (rápido):**

```bash
npm run dev -- --host
```

O terminal mostra um endereço `Network: http://192.168.x.x:5173/`. No celular, abra
`http://192.168.x.x:5173/o/auto-center-silva/` e depois `/o/garagem-do-ze/` para ver a outra marca.

**Versão de produção:** `npm run build && npm run preview`, porta 4173, com a subpasta de `.env.production`
(ex.: `http://localhost:4173/agenda-oficina/o/auto-center-silva/`).

**Com o link real (testa também o preview no WhatsApp):** faça o deploy (Vercel/Netlify) e mande o
link para você mesmo no WhatsApp.

Roteiro sugerido:

1. Escolha Carro → a tela avança sozinha. Use **Voltar** no topo.
2. Na marca, digite "cit" na busca; teste também "Outra marca".
3. Em Modelo, motor e ano, toque um chip de motorização (ex.: "1.0 Turbo"); toque **Continuar** vazio: os erros aparecem e o foco vai ao campo.
4. Marque 2 serviços → veja os sintomas agrupados por serviço.
5. Em Situação, escolha **Parado**: aviso + "Pedir guincho agora" (só no Auto Center Silva).
6. Em Disponibilidade, marque até 3 dias (o 4º fica bloqueado). Marque um sábado com turno
   **Tarde**: a validação avisa que no sábado a oficina só atende de manhã.
7. Digite o WhatsApp e veja a máscara.
8. Na revisão, toque **Editar** em Serviços, mude algo e volte direto à revisão. Abra
   "Ver mensagem que será enviada" para ver a prévia no estilo WhatsApp.
9. **Feche a aba e abra de novo:** aparece "continuar de onde parou".
10. **Solicitar agendamento:** o WhatsApp abre com a mensagem pronta (os números de exemplo são
    fictícios; troque o `whatsapp` da config pelo seu para receber de verdade).
