# Etapa 7 — Fechamento geométrico e QA residual

**Resultado: 27 PASS / 0 FAIL no benchmark geométrico; QA geral PARTIAL, 16 PASS / 0 FAIL / 4 BLOCKED.** Os seis predicados antes reprovados passaram sem mudar limites, trajetórias ou gabaritos. Isso valida estes ensaios sintéticos, não precisão operacional nem implantação externa.

Data: 03/12/2026, America/Sao_Paulo. Raiz: `C:\Users\iath\Downloads\OrquestradorHackIA\Hack.IA++\VIGIA-etapa7`. Branch: **codex/etapa7-integracao** ([GitHub](https://github.com/laranjodupy/Mandagasqueiros_VIGIA/tree/codex/etapa7-integracao)).

## Linha de base e versões

Estado inicial limpo, HEAD/remoto **9fb2f0ec4dc6543619a0e1ffc9d010580e6455ae**. Foram preservados os commits, relatórios e logs históricos, inclusive geometry-proofs.log e geometry-upstream-baseline.log. Os seis FAIL também existiam na origem; não foram causados pelo merge da Etapa 7. Nenhuma alteração preexistente da pasta original foi incorporada por acidente ou descartada.

- Motor corrigido: [ed8d88998f81f6add6da850bf77ae18a96c796e9](https://github.com/laranjodupy/Mandagasqueiros_VIGIA/commit/ed8d88998f81f6add6da850bf77ae18a96c796e9).
- Produto/documentação reproduzidos: [f3a5d97](https://github.com/laranjodupy/Mandagasqueiros_VIGIA/commit/f3a5d97). Inclui launcher finito, replay extraído da nova run e preparação autenticada.
- Commit posterior contém observadores, evidências e estes relatórios. Hash final e confirmação remota em `git-receipt.json`, recibo local ignorado gerado depois do push, para não criar autorreferência. Sem force push ou merge na principal.

## Investigação e correções

A reprodução anterior às mudanças está em before-27.json/before.log. O observador geometry_audit.py chama o benchmark original e registra as variáveis exatas de cada predicado; não substitui seus critérios. COMPARACAO_27.md contém os **27 pares antes/depois com valores completos, unidades e limites**, e comparison.json registra zero regressões dos 21 critérios aprovados. Um valor pode aumentar e continuar dentro do mesmo critério; não alegamos que toda métrica numérica melhorou.

| Caso | Causa e correção | Antes | Depois | Critério original |
| --- | --- | --- | --- | --- |
| S recalibrado | Ruído do gancho e estado temporal herdado de outro S. Filtro do gancho 0,4 → 0,8 s e reinício da estimativa temporal ao trocar S; mantém estimador de velocidade e limites de saída. | erro 0,20961542161355617 m | 0,18745554297704994 m, S=1,9 m | erro ≤0,20 m; S=1,95±0,25 m |
| afasta_e_devolve, FOV 75° | Filtragem do gancho reduziu propagação do ruído na altura. | 0,15653547182289076 m | 0,1375368559524539 m | ≤0,15 m |
| aproxima, FOV 75° | Mesma propagação, escondida pelo arredondamento no log antigo. Decisão usa valor exato. | 0,15213641255336507 m | 0,13415604208645007 m | ≤0,15 m |
| FOV 86,6° incorreto confirmado | Pose reconstruída contradizia os quatro pontos de referência. Agora bloqueia recalibração automática quando RMS de reprojeção não finito/ausente ou >3σ de pixels (σ=3 px por padrão). Não altera silenciosamente FOV medido. | sem recal 0,6367093915785336 m; com recal 0,7503187547445093 m | com recal bloqueada 0,6367093915785336 m | não piorar mais de 0,03 m |
| deposita_longe, confirmado | Posição de apoio continuava sendo o prumo manual original; carga em repouso no novo ponto rearmava içada. Base de apoio separada do prumo manual, mediana da janela de apoio e velocidade XYZ. | 30 amostras içada após 28,6 s | 0; continuidade durante voo 100% | zero após apoio; voo ≥99% |
| deposita_longe, não calibrado/gancho em sombra | Mesma referência antiga e oscilação de bbox; mediana impede rearmar por um extremo ruidoso isolado. | 30 amostras | 0; voo 100% | mesmos limites |

As 30 amostras eram pontos observados a cada três frames; não são 30 segundos. A janela de apoio agora usa o intervalo de um segundo pretendido. A variável que dizia medir velocidade 3D usava apenas XY; passou a incluir Z. Prumo manual, limiares de risco, gabaritos, gerador e benchmark original permanecem preservados.

diagnostic-before.json mostra reprojeção de aproximadamente 0,00002–0,00007 px para FOV correto, mas até 58,45936974504668 px com FOV incorreto. O bloqueio impede piora por recalibração; **o erro absoluto errado continua 0,6367093915785336 m**, longe da precisão de 0,15 m. Há aviso no motor. Medir fisicamente FOV/lente, posição, referência e dimensões continua necessário; consistência de reprojeção não prova que toda calibração está correta.

O fixture tem carga 0,60×0,60×0,50 m e centro real 0,25 m, enquanto o modelo usa aproximação de 0,30 m. A análise dimension-sensitivity.json isolou essa diferença sem editar gabaritos: sozinha ela não resolve os FAIL. Não escondemos esse viés. experiment-filter.json e experiment-support.json preservam investigação de filtro/apoio. Uma tentativa inicial de base pelo último ponto ainda rearmava sob ruído; a mediana resolveu essa fragilidade.

## Regressões e robustez

- Benchmark original, ruído 3 px, passo 3, semente 0: **21/27 → 27/27**, before-27.json e after-27.json.
- Execução original com cinco sementes: **27/27**, after-five-seeds.json/five-seeds.log.
- Observação adicional de 30 combinações: sementes 1–5 × três trajetórias × FOV confirmado/não confirmado. Maior erro de transporte com FOV correto **0,14665466162302865 m**; menor fração içada durante voo **1,0**; máximo de amostras içada após apoio **0**, zero eventos após 28 s. held-out.json. Isso não estima taxa de falha em campo.
- **61 testes Python PASS**, incluindo nove novas regressões geométricas. Uma fixture antiga afirmava movimento vertical instantâneo 0,4→0 m, embora testasse repouso; último Z corrigido para 0,4 m, coerente com seu histórico. Nova regressão exige que movimento vertical não seja declarado apoio. Nenhum gabarito de benchmark ou tolerância foi modificado. python-tests-initial.log preserva a falha encontrada; python-tests.log a repetição. Warning AnyIO preexistente.
- **85 testes frontend PASS**, typecheck e build PASS. **31 checks HTTP da API**, **35 checks Next com Redis/backend simulados**, **33 checks Next–FastAPI real**, inclusive Range, If-Range, 404/416 e download autorizado. Logs/JSONs na pasta deste relatório. A área privada não foi liberada pelo replay público.
- Smoke 2D: 38 frames, um evento; detecção explicitamente simulada. Não é prova YOLO. smoke.log.

## Matriz QA atualizada

PASS tem o escopo delimitado abaixo. Evidência visual antiga permanece histórica; não foi convertida em prova desta versão. QA-09, QA-10 e QA-18 foram repetidos por poderem ser afetados pelo motor. Testes de API/frontend foram repetidos em conjunto. As validações externas continuam bloqueadas.

| ID | Estado | Evidência/escopo |
| --- | --- | --- |
| QA-01 | PASS | HTTP health/Swagger/OpenAPI; 15 operações; api-qa.json. |
| QA-02 | PASS | 61 Python, 85 frontend, typecheck/build; repetição em checkout limpo na Etapa 8. |
| QA-03 | PASS | Fixture HTTP, criação/evento 201/200 e idempotência; não inferência. |
| QA-04 | PASS | waiting, latest 404, ausência de telemetria e frontend não atual. |
| QA-05 | PASS | frame regressivo/conflitante 409 e repetição idêntica 200. |
| QA-06 | PASS | UUID/payload 422 e query pública/protegida inválida negada. |
| QA-07 | PASS | isolamento de runs/eventos e escopos 403/404. |
| QA-08 | PASS | Smoke 2D simulado, 38 frames, alerta/clipe/métricas. |
| QA-09 | PASS | Nova run YOLO/CUDA, 1.080 frames, dois eventos, exit 0 e métricas. |
| QA-10 | PASS | API lost→indeterminate/none e regressões do motor/estados; sem nova prova móvel/visual física. |
| QA-11 | PASS | stale/recuperação HTTP e regressões de source/capture; câmera física não validada. Prova visual histórica separada. |
| QA-12 | PASS | Falhas/reconexão cobertas nas regressões; ensaio CUDA com API inacessível está no histórico da versão anterior e não foi refeito. Sem alegação de nova queda externa. |
| QA-13 | BLOCKED | Segurança local coberta por testes; falta túnel externo autenticado desta candidata. |
| QA-14 | BLOCKED | Sem novo deployment HTTPS e sem Wi-Fi/dados móveis desta candidata. |
| QA-15 | PASS | 35 checks HTTP Next compilado, Redis/backend fixture, papéis e escopo. Não usa identidade humana ou Redis real como prova atual. |
| QA-16 | PASS | Manipulação de parâmetros, revogação/ID reciclado, superfície pública mínima. |
| QA-17 | PASS | Deduplicação, histórico, paginação/cursor bruto e reconexão, suíte frontend atual. |
| QA-18 | PASS | 33 checks reais Next–FastAPI, bytes/clipes/Range/If-Range/404/416; download e incompatibilidade. Nenhum frame FMP4 decodificado alegado. |
| QA-19 | BLOCKED | Som/vibração/permissões/leitor de tela físicos dependem de aparelho/operador. |
| QA-20 | BLOCKED | Nova run finita comprova finished/métricas. Tecla Q literal continua sem prova: controle nativo anteriormente exigiu aprovação indisponível; não foi contornado nem reutilizado handle encerrado. |

## Ambiente e métricas desta rodada

Windows, Python 3.12.10, Node 24.15.0, Next 16.4.6, Torch 2.11.0+cu128, CUDA 12.8, RTX 5050, driver 621.40, OpenCV 5.1.0. hardware.json. Nenhum driver ou runtime do operador foi reinstalado.

Run **ea690aa1-fa2f-4ee2-aa6f-b15f0ec1665f**, câmera etapa7-synthetic-8f90963379, criada 2026-12-03T14:33:16.421007Z; fonte gravada sintetico_5.mp4, 1.080 frames, último1079, finished, dois eventos. Entregas HTTP: dois eventos, zero descartados/erros. real-engine.json/log. Não é câmera física.

| Medida | n | Mediana | P95 | Método/unidade |
| --- | --- | --- | --- | --- |
| FPS do motor (EMA) | 1.080 | 11,593508735260055 | 13,421286155510378 | frames/s; amostras existentes do resumo, não instrumentação que altera algoritmo |
| Vazão total | uma run | 10,442753405981165 | não aplicável | 1.080 frames /103,4210000000021 s de parede, incluindo overhead |
| RTT API local | 40 | 0,6976 | 0,7928 | ms, HTTP loopback do qa_api.py, amostras em api-qa.json |
| RTT externo | 0 | não medido | não medido | sem túnel/deployment desta versão |
| Polling e tempo até sinal visual | 0 novas amostras | não medido nesta rodada | não medido | configuração/HTTP não substituem frame observado; medições antigas permanecem históricas |

Sem precisão/recall YOLO: não há correspondência detector–ground truth validada para calculá-los. O benchmark geométrico tem seu próprio gabarito sintético. Não usar FPS da fonte (30) como velocidade de inferência.

## Handoff

Entrega independente e reprodução: ../etapa8-entrega/RESULTADO.md. Instalação/limites: ../../docs/ENTREGA_OPERACAO.md. Demo/fallback/checklists: ../../docs/ROTEIRO_DEMO.md. Publicação preparada para **madagasqueiros/vigia-demo-etapa6**: ../../docs/PUBLICACAO_AUTENTICADA.md. Pacote allowlist local, sem upload; manifesto ../etapa8-entrega/deployment-source.json.

A publicação anônima anterior foi rejeitada pela revisão automática por apontar a outro destino e não satisfazer o escopo de envio autorizado. A decisão foi preservada, sem nova tentativa anônima. Login/MFA e controle nativo dependente de aprovação não foram contornados. A lista única de ações exclusivamente humanas está no relatório da Etapa 8.
