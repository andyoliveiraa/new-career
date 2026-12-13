# Design: New Career

O sistema fechado do projeto. Todo o CSS e todas as classes do Tailwind leem daqui; uma mudança de design começa neste ficheiro.

## Sistema
- Género: modern-minimal · Âmbito: app screen (atrás do login), com um único hero no ecrã de entrada
- Tema: Dose (Hallmark, sorteio 1/3, seed `private-job-search-workspace-a074·702ee29d·2026-12-13·r0`)
- Eixos: light/grotesk-sans/chromatic-green · postura: committed · modo escuro: "night" via `prefers-color-scheme`
- Substitui a paleta malva/rosa anterior (decisão do dono, 13 dez 2026)

## Tokens
`frontend/src/styles/tokens.css` é a fonte de verdade. Papéis:

| Grupo | Tokens |
|---|---|
| Cor | `--color-paper`, `-paper-2`, `-paper-3`, `-surface`, `-ink`, `-ink-2`, `-muted`, `-rule`, `-rule-strong`, `-accent`, `-accent-deep`, `-accent-soft`, `-accent-ink`, `-focus`, `-success` (= accent), `-error`, `-error-soft`, `-scrim` |
| Compartimentos | `--tint-1` a `--tint-7` (etapas do funil; nunca um estado) |
| Espaço (4px) | `--space-1` 4 · `-2` 8 · `-3` 12 · `-4` 16 · `-5` 20 · `-6` 24 · `-8` 32 · `-10` 40 · `-12` 48 · `-16` 64 · `-24` 96 |
| Tipo | `--text-xs` 12 (só tabelas) · `-sm` 14 · `-md` 16 · `-lg` 20 · `-xl` 24 · `-2xl` 32 · `-hero` 48 (só entrada) |
| Raios (3) | `--radius-control` 8 · `--radius-surface` 12 · `--radius-pill` 999 |
| Sombra (1) | `--shadow-overlay`: menus, popovers, diálogos e toasts; cartões em repouso não têm sombra |
| Camadas | `--z-base` 0 · `-raised` 10 · `-sticky` 200 · `-dropdown` 300 · `-overlay` 400 · `-modal` 410 · `-toast` 500 · `-tooltip` 600 |
| Movimento | `--dur-micro` 140ms · `--dur-short` 220ms · `--ease-out` |
| Controlos | `--control-h` 40 (app) · `--control-h-lg` 48 (entrada) · `--hit-target` 44 |

Tailwind: `tailwind.config.js` aponta cores, espaço, raios, sombra, z-index e fontes para estas variáveis. Classes fora da escala (`p-1.5`, `rounded-2xl`, `bg-[#…]`, `shadow-lg`) deixam de existir no tema.

## Tipo
- **Duas famílias:** Schibsted Grotesk 700 nos títulos (sentence case, `--tracking-display`); Instrument Sans 400/500 em tudo o resto.
- Números, datas e horas: Instrument Sans com `font-variant-numeric: tabular-nums` (classe `.num`).
- Rótulos, legendas e cabeçalhos de tabela: Instrument Sans 500, um passo abaixo, sentence case, sem tracking, nunca em maiúsculas.
- Títulos com até 7 palavras, em português claro; sem rótulo acima do título.

## Superfícies e controlos
- Fundo `--color-paper`; regiões em `--color-surface` com 1px `--color-rule`; profundidade por degraus de tinta, não por sombra.
- Controlos "moldados": 1px de rebordo e `--stroke-rim` em baixo na cor mais funda; descem 2px ao premir. Primário em verde sólido (`--color-accent` / `--color-accent-ink`), secundário em papel.
- Inputs: `--control-h`, `--radius-control`, 1px `--color-rule-strong`, rótulo visível sempre associado.
- Estados em todos os interativos: hover, `:focus-visible` imediato, active, disabled, loading; regiões com dados: a carregar (esqueleto na forma do conteúdo), vazio (porquê + uma ação), erro (o que falhou + como recuperar), sucesso.

## Linguagem gráfica (micrográficos)
- **Mundo de origem:** o organizador de comprimidos do Dose aplicado ao registo de candidaturas: compartimentos, etiquetas de papel, carimbos.
- **Construção:** `--stroke-icon` 1.5px numa grelha de 24px; pontas e junções redondas.
- **Família de ícones:** `lucide-react` (a única); outline; `currentColor`; tamanhos `--icon-sm`, `--icon-md`, `--icon-lg`.
- **Inventário de motivos (7):**
  1. **Compartimento:** cada etapa do funil (encontrada, candidatada, entrevista, oferta, arquivada) num compartimento com a sua tinta e a contagem real.
  2. **Etiqueta:** a ficha de uma vaga ou candidatura, papel com filete fino.
  3. **Picotado:** régua tracejada `--stroke-hairline` que separa a etiqueta do seu talão (ações).
  4. **Carimbo:** anel duplo verde, rodado 2°, só para um facto com data real ("Candidatura enviada a 12 dez").
  5. **Estado da vaga:** disco cheio = ativa, anel = por verificar, anel cortado = expirada; sempre com a palavra ao lado; expirada é cinzento, nunca vermelho.
  6. **Filete:** `--stroke-hairline` em `--color-rule`, o único divisor.
  7. **Número de registo:** contagens em `.num`, sem ícone em caixa nem seta de tendência.
- **Nunca:** sparkles ou ícones de "magia" para IA, emoji, ilustrações de stock, gradientes, brilhos, vidro (backdrop blur fora do scrim), pontos de estado decorativos, setas coladas a links.

## Movimento
- Calmo e só de estado: cor e opacidade em `--dur-micro`, transform em `--dur-short`; nada em loop; `prefers-reduced-motion` termina tudo de imediato.

## Visitor Mode e Direction Contract por rota
| Rota | Modo | Tese · primeiro ecrã · estados |
|---|---|---|
| Entrar / Criar conta | Persuade | O registo privado das suas candidaturas · título ≤ 7 palavras, uma frase e o formulário visíveis a 1280×800 · erro, a carregar, desativado |
| RGPD / Privacidade | Read | Começa no título; medida 45 a 68ch; texto legal intocado |
| Onboarding | Operate | Passos como progresso real; importação com a carregar, vazio, erro, sucesso |
| Painel | Operate | Assinatura: o funil em compartimentos com os números da API; sem banner de boas-vindas |
| Vagas | Operate | Registo em tabela com linha de filtros; etiquetas só no telemóvel |
| CV | Operate | Editor e pré-visualização do PDF lado a lado; a pré-visualização é o documento real |
| Pesquisas, Perfil, Definições | Operate | Formulários com rótulo, ajuda e erro por campo; ação destrutiva confirmada |
| `/admin` | Operate | Tabela de utilizadores e métricas que a API já devolve |

SEO/GEO só nas rotas públicas (entrada e páginas legais): `lang`, `title`, `meta description`, canonical e JSON-LD `WebApplication` apenas com factos visíveis.

## Variantes (desvios do tema, com motivo)
- **Raios 8/12/999 em vez de 10/14/999:** a regra do projeto pede 3 raios na escala de 4px.
- **Uma sombra (`--shadow-overlay`) em vez de `card` e `lift`:** Unmistakable, regra 3: cartões em repouso não têm sombra.
- **Sem DM Mono:** máximo de 2 famílias (Unmistakable, regra 5); os números usam `tabular-nums`.
- **Sem luz de janela animada nem textura de fibra:** são ambiente decorativo e animação em loop (Unmistakable, regra 3), e o âmbito app não tem palco.
- **Primário em verde sólido, sem gradiente:** Unmistakable, regra 3.
- **`--color-error` existe:** o Dose não usa vermelho para "falhado", e aqui também não (expirada é cinzento); o vermelho fica só para erros de formulário e ações destrutivas, sempre com ícone e texto.

## Exports
`frontend/src/styles/tokens.css`, importado por `frontend/src/index.css` (que abre com o carimbo Hallmark e contém a base e os componentes `nc-*`); o bloco Tailwind fica em `frontend/tailwind.config.js`.
