> **Atualização de 03/12/2026 — rodada de fechamento:** as seis falhas geométricas deste relatório histórico foram corrigidas/delimitadas: 27/27 critérios, sem alteração de gabaritos ou limites; 61 testes Python e 85 frontend aprovados. O FOV errado continua sem precisão operacional garantida. QA-13/14/19/20 permanecem BLOCKED. Consulte [fechamento](../etapa7-fechamento/RESULTADO.md) e [entrega](../etapa8-entrega/RESULTADO.md). O conteúdo abaixo preserva a linha de base e as evidências da primeira rodada, não o estado final da geometria.
# Etapa 7 — Integração e QA da candidata

## Resultado e decisão de prontidão

**Status: PARTIAL. Candidata técnica local integrada e publicada no GitHub; não aprovada como demonstração externa completa nem para uso operacional.** As partes independentes do operador foram executadas. Há quatro itens QA bloqueados e seis falhas geométricas preexistentes reproduzidas. A orquestração orientou concluir o handoff sem contornar aprovações pendentes e seguirá com correções/Etapa 8 independentes.

Data: 03/12/2026, America/Sao_Paulo. Worktree: `C:\Users\iath\Downloads\OrquestradorHackIA\Hack.IA++\VIGIA-etapa7`. Relatório absoluto: `C:\Users\iath\Downloads\OrquestradorHackIA\Hack.IA++\VIGIA-etapa7\reports\etapa7-integracao\RESULTADO.md`.

## Versão, branches e preservação

- Branch: **codex/etapa7-integracao**. [GitHub](https://github.com/laranjodupy/Mandagasqueiros_VIGIA/tree/codex/etapa7-integracao).
- Base protegida: `front-+-ApiRestFull` em `590571c832a4fdbb39c39513b700ef47b10c49a6`.
- `communication`: `3529a19f1576c7b14a9302a3d2489ee7c62cca21`, ancestral da branch ao vivo.
- `feat/entrada-ao-vivo`: atualizada por fetch de e8e06e0 para **d5aea7a5ffc98e6559f3ee4ea51ada41a0a3a7b9**.
- Ancestral comum: b89d3a6b83a3b992ea499a6f34692dc943515baa.
- Merge com os dois históricos, sem conflitos: **92c7106af9953c9fbaf832b98f970755b9a3894e**.
- Entrada pública/protegida integrada: **e4041e793841e25eb755a5fc9b890db85851938c**.
- Versão funcional final deste QA: **2adf39267af26e43923c8583fb65efc4367a063c**. [Commit](https://github.com/laranjodupy/Mandagasqueiros_VIGIA/commit/2adf39267af26e43923c8583fb65efc4367a063c).
- O commit de documentação/evidências é posterior e não muda o produto; hash final do push em `git-receipt.json` (recibo local ignorado, gerado após o push para evitar autorreferência). Sem force push, reescrita ou merge na principal.

A pasta original permaneceu em `front-+-ApiRestFull`, com suas alterações rastreadas/não rastreadas, incluindo METRICAS_PITCH.md e log da API. Inventário em `preexisting-status.txt`; nada foi guardado por stash ou sobrescrito. Código público da Etapa 6 foi trazido por allowlist. Backups, snapshots locais de baseline, vídeos de QA e configurações privadas não foram adicionados. O diretório antigo vazio foi recriado apenas porque o helper de navegador ainda usava aquele cwd após a mudança de pasta; o repositório não foi movido de volta.

## Decisão de arquitetura e fluxos

O Next é a entrada principal, pois preserva login, papéis, Redis, grants, revogação e proxy específico já testados. O Vite tinha replay/cartão ao vivo, mas endpoints públicos de ingest/Blob não preservavam esse escopo. Seu código foi mantido como referência histórica; não é o deploy escolhido.

- `/`: abre sem login. Replay esquemático de telemetria sintética gravada, controles de reprodução/tempo, sem IDs individuais. Não é vídeo ao vivo e não dispara avisos de risco atual.
- `/api/demo/live`: GET mínimo, sem parâmetros, fixado por configuração server-only a uma única run sintética de arquivo. Confere UUID, câmera `etapa7-synthetic-*`, created_at e source_mode=video. Não publica pessoas, coordenadas, snapshots, URL de câmera, grants, clipes ou credenciais. Ausente configuração, informa unconfigured e não consulta upstream. Câmera real é negada nessa superfície.
- `/operacao`: login e dados protegidos existentes. `/api/vigia/*` mantém autenticação, autorização e validação de parâmetros. A demonstração pública não concede sessão ou acesso ao supervisor.
- Arquivo/câmera USB/HTTP/RTSP → motor local → FastAPI → Next por destino fixo GET/Basic. A ponte pública é opt-in somente para figuras sintéticas; a fonte real fica restrita.
- `scripts/demo_candidate.py` e `iniciar-ao-vivo.bat` apontam para essa entrada. API local isolada 8027, Next 3177; recusam portas ocupadas, usam filhos próprios e TTL. Roteiro em `docs/CANDIDATA_ETAPA7.md`. Startup público sem segredos e desligamento por TTL de dez segundos reproduzidos (`launcher.json`). Login privado requer configuração própria e associação atual; não é fabricado pelo launcher.
- Espera, stale, fonte perdida, erro, indisponibilidade, recuperação e encerramento permanecem não avaliáveis. Mensagens em português; ausência de alerta/verde não garantem segurança.

## QA-01 a QA-20

**Resumo da matriz: 16 PASS, 0 FAIL, 4 BLOCKED.** Além da matriz, o benchmark geométrico tem **21 PASS e 6 FAIL**; não está oculto pelo resultado das suítes. PASS refere-se ao escopo descrito, não à segurança operacional.

| ID | Status | Resultado, evidência e reprodução |
| --- | --- | --- |
| QA-01 | PASS | Health, Swagger e OpenAPI por HTTP 200; **15 operações**, incluindo snapshot. O número 13 do guia ficou obsoleto. `qa_api.py`, `api-qa.json`. |
| QA-02 | PASS | **52 testes Python**, em vez dos 33 antigos; **85 frontend**; typecheck/build. `python-final.log`, `frontend-tests.log`, `typecheck.log`, `build.log`. |
| QA-03 | PASS | Fixture sintético HTTP: criação, alerta 201/200 com mesmo event_id, sem duplicata, stale após 5,2 s. `api-qa.json`. Não é inferência. |
| QA-04 | PASS | Run sem frame: waiting, latest 404; frontend trata ausência como espera. API real e testes monitoring/public-demo. |
| QA-05 | PASS | Frame menor e mesmo ID com conteúdo conflitante: 409; repetição idêntica 200. `api-qa.json`. |
| QA-06 | PASS | UUID e payload inválidos: 422. Manipulação de query no Next: 400 antes do upstream. |
| QA-07 | PASS | Runs separadas, lista isolada e evento cruzado 404; autorização cruzada 403. `api-qa.json`, `auth-http/http-integration.json`. |
| QA-08 | PASS | Smoke 2D com **detecção simulada**, 38 frames, um alerta, clipe e métricas via HTTP. `smoke.log`; `scripts/smoke_engine_stub.py`. Não valida YOLO/3D. |
| QA-09 | PASS | YOLO real/CUDA na RTX 5050, 1.080 frames gravados, dois eventos, finished e métricas; zero erros HTTP. `real-engine.json`, `real-engine.log`, `hardware.json`. Não é câmera real. |
| QA-10 | PASS | Carga lost → indeterminate/none pela API; Chrome mostrou avaliação indeterminada sem indicação de segurança. `api-qa.json`, `browser-checks.json`, screenshot public-indeterminate. |
| QA-11 | PASS | Stale >5 s e recuperação por HTTP. Fonte câmera simulada: quatro frames sem imagem, depois tracking recuperado. Chrome stale sem risco atual. `camera-simulated.json`, `public-stale.png`. |
| QA-12 | PASS | Queda real do ingresso local → Chrome sem comunicação; reabertura → recuperação. Motor CUDA separado com API inacessível completou 40 frames e resumo, exit 0 em 14,875 s; perda HTTP esperada registrada. `browser/lifecycle.json`, `offline-engine.json`. |
| QA-13 | BLOCKED | Ingresso **local**: sem Basic 401, GET correto 200, POST 403, sem encaminhar escrita. Política ngrok e restrições cobertas por testes. Túnel externo desta candidata não pôde ser iniciado; não reutilizamos a prova antiga como PASS atual. |
| QA-14 | BLOCKED | Candidata atual não teve novo deployment/HTTPS nem Wi-Fi/4G físicos. Fonte local preparada, sem segredos no pacote/bundle. Provas móveis da Etapa 6 são históricas e não substituem este commit. |
| QA-15 | PASS | Next compilado: contas fixture ID 3/7 recebem somente seus eventos; supervisor recebe conjunto autorizado. Backend e Redis **simulados**, não identidade humana ou Redis real atual. 35 checks HTTP. |
| QA-16 | PASS | Run/track/query manipulados negados; perda de track revoga binding fixture; ID reutilizado não o reativa; pública não aceita run/track/destino do navegador nem câmera real. `auth-http` e public-demo.test.ts. |
| QA-17 | PASS | Deduplicação, cursor bruto, paginação, cancelamento e reconexão sem avisos históricos cobertos na suíte monitoring; Chrome recuperou a ponte. Não prova vibração física, separada em QA-19. |
| QA-18 | PASS | **33 verificações** Next–FastAPI com clipes desta run: bytes, escopo, 404/416, Range e If-Range correspondente 206/divergente 200/inválido 400. `next-api/http-integration.json`. Download/fallback de incompatibilidade preservados. Nenhum frame decodificado foi alegado. |
| QA-19 | BLOCKED | Som, vibração, permissões, tela ativa e leitor de tela físicos dependem do operador. Desktop não foi apresentado como aparelho móvel. |
| QA-20 | BLOCKED | Encerramentos naturais/headless/limite: finished, métricas e logs comprovados. Janela nativa apareceu, mas controle aguardou aprovação e **nenhuma tecla Q foi enviada**. A run terminou no limite de 700 frames, exit 0. `quit-key.json`; orquestração orientou não contornar a aprovação. |

## Ambiente e medições

Windows, Python 3.12.10, Node 24.15.0, Next 16.4.6, Torch 2.11.0+cu128, CUDA 12.8, NVIDIA RTX 5050, driver **621.40**, OpenCV 5.1.0. Versões Node fixadas em engines e lock. Um warning AnyIO preexistente na suíte Python.

Run real principal: **b7203452-0ba2-4a9e-ac21-5b4df9a099be**, câmera etapa7-synthetic-fba301ed02; source_mode video; 1.080 frames até 1079, dois eventos. Fonte `sintetico_5.mp4`, 36 s/30 FPS de entrada. Esses 30 FPS não são velocidade de processamento. Fonte câmera adicional usa capture_factory de vídeo com queda programada, não USB/MJPEG/RTSP físico (`camera-simulated.json`).

| Medida | Unidade / n | Mediana | P95 | Método e limite |
| --- | --- | --- | --- | --- |
| FPS EMA do motor | frames/s; 1.080 | 11,386 | 13,267 | Cópia da lista EMA existente somente ao calcular o resumo, sem tracing por frame ou alteração do algoritmo. Média EMA reportada 11,6. |
| Vazão do pipeline | frames/s; uma run | 9,552 | não aplicável | 1.080 / 113,062 s de parede; inclui inicialização interna e I/O; não é a mediana dos FPS. |
| RTT local /health | ms; 40 | 0,682 | 1,026 | HTTP sequencial com conexão httpx persistente, incluindo corpo, loopback. `api-qa.json`. |
| Atraso até resposta do polling | ms; 11 frames distintos | 1.545,346 | 2.494,923 | received_at na API → observed_at no Next, inclui fase de amostragem e fetch. Polling após conclusão a cada 2.500 ms. |
| API → sinal no Chrome | ms; 11 frames distintos | 1.547,346 | 2.496,923 | received_at → useLayoutEffect do sinal, observado no DOM do Chrome; replay sintético de telemetria por HTTP real. Não mede câmera/inferência nem celular. |
| Resposta Next → commit DOM | ms; 11 | 2 | 2 | observed_at → layout effect, rede local + React; não é medição de fótons da tela. |
| RTT externo desta candidata | ms; 0 | não medido | não medido | Sem túnel/deployment novo autorizado acessível. |
| Sinal no celular | ms; 0 | não medido | não medido | Requer dispositivo e método físico/referência temporal. |

P95 pelo nearest-rank; amostras pequenas e uma execução por cenário, sem alegação de benchmark generalizável. `browser-timing-samples.json`, `timing.json`, `real-engine.json`. Precisão/recall/falsos alertas de YOLO **não calculados**: não foi validada correspondência detector–ground truth. O benchmark geométrico separado usa trajetórias sintéticas conhecidas e não mede precisão do detector.

## Falhas encontradas, correções e severidade

Corrigidas incompatibilidades de integração: smoke apontava para ine.mp4/calibração removidos; adaptador duplicava source_mode após a nova camada de fonte; box falso usava coordenadas globais em uma API que recebe crop; teste Next fixava 960 frames em vez da métrica real de 1.080; rota de teste de login precisava /operacao; launchers apontavam ao Vite. Regressões repetidas passaram. Nenhum limiar de risco, tracking, calibração ou cálculo do motor foi alterado para acomodar testes.

**Falhas geométricas abertas — preexistentes:** `geometry-proofs.log` e `geometry-upstream-baseline.log` reproduzem os mesmos 21/27 critérios aprovados. Snapshot isolado de origin/feat/entrada-ao-vivo e comparação Git de engine sem diferenças provam que não foram introduzidas pelo merge.

1. S recalibrado 1,90 m: erro de transporte 0,21 m, acima de 0,20 m.
2. FOV confirmado, afasta_e_devolve: erro ~0,16 m, acima de 0,15 m.
3. FOV confirmado, aproxima: valor arredondado ~0,15 m ainda excede o limite exato.
4. FOV errado 86,6° marcado confirmado: recalibrar S piora 0,64 → 0,75 m.
5. deposita_longe/FOV confirmado: icada permanece ligada em 30 quadros após 28,6 s.
6. Mesmo cenário/FOV não calibrado e gancho em sombra: 30 quadros ligados após apoio.

Persistência pós-apoio e piora com FOV errado têm severidade alta para validação operacional; erros acima da tolerância têm severidade média/alta conforme uso. Não se afrouxaram critérios nem se declarou segurança. Correção exige hipótese geométrica, baseline e comparação antes/depois; pode seguir pela PET em paralelo à documentação da Etapa 8.

## Publicação, segurança e bloqueio de aprovação

GitHub recebeu a branch autorizada; commit remoto conferido. Pacote local de **36 arquivos** de frontend preparado (`deployment-source.json`, `frontend/scripts/prepare-candidate.ts`), sem .env, credenciais, scripts, testes ou evidência privada. Sem segredos no cliente nas suites HTTP e nas varreduras registradas. Versão Node 24 fixada. Não foram usados endpoints públicos do antigo Vite para dados reais.

Vercel CLI estava **Logged out**; configuração/authtoken ngrok e tokens de provedor não estavam disponíveis no ambiente. A tentativa de executar publicação temporária **anônima** foi rejeitada pela revisão automática porque o destino era diferente do projeto antes autorizado e a autorização de divulgação desse payload não estava comprovada. O comando foi recusado antes de criar/enviar o pacote; nenhum deployment anônimo foi criado e não houve tentativa indireta ou contorno. Apenas preparação local foi concluída depois. `publication-access.json`.

Destino autenticado proposto: **madagasqueiros/vigia-demo-etapa6**, com nova run/configuração privada e prova externa nova. A URL antiga não é prova desta versão. Não se adicionaram variáveis Production/Preview ou plano/cobrança. Quota efetiva deverá ser conferida antes de reativar a ponte; os limites/RTT da Etapa 6 não foram contabilizados como medições atuais. Documentação oficial CLI: https://vercel.com/docs/cli/deploy.

## Limpeza e evidências

API de QA 8027 encerrada após identificar seu processo; fixtures Next/Redis/ingresso locais encerradas. Launcher reproduzido com TTL e filhos próprios. Não foram encerrados serviços do usuário na pasta original. Nenhuma chave real Redis foi criada nesta etapa; fixtures eram em memória. Não houve túnel externo ou novo deployment a remover. Vídeos, clipes e snapshots de baseline permanecem somente em `reports/etapa7-integracao/local/` e `data/evidence-etapa7/`, ignorados. Configurações/credenciais originais não foram versionadas.

Índice: `api-qa.json`, `python-final.log`, `frontend-tests.log`, `auth-http/http-integration.json`, `next-api/http-integration.json`, `real-engine.json`, `offline-engine.json`, `camera-simulated.json`, `browser-checks.json`, `browser/lifecycle.json`, `timing.json`, `quit-key.json`, `launcher.json`, `geometry-proofs.log`, `geometry-upstream-baseline.log`, `deployment-source.json`, `publication-access.json`, `cleanup.json`, varreduras e recibo Git. Screenshots públicos em `screenshots/`.

## Ações humanas restantes — lista única

1. Reautenticar o CLI Vercel no canal oficial (MFA/consentimento, se exigido) e restabelecer ngrok localmente, sem colar segredos no chat. Conferir conta/projeto e quota.
2. Autorizar especificamente qualquer destino de publicação diferente do projeto já aprovado, especialmente o deployment anônimo rejeitado; até lá não enviar. Para o projeto autenticado, revisar o pacote de 36 arquivos e a configuração privada de uma nova run. Preview permanece sem segredos; nenhuma mudança de plano sem decisão explícita.
3. Após URL/certificado e nova run prontos, repetir fluxos públicos/protegidos da candidata em Wi-Fi e dados móveis; testar som/vibração, tela ativa/permissões e leitor de tela no dispositivo. Medir atraso físico com método próprio; não substituir por viewport desktop.
4. Aprovar o controle da janela ou testar Q manualmente em uma nova run finita, verificando finished/métricas. A run desta tentativa já terminou no limite; não reutilizar o handle antigo.
5. Somente se pessoas reais forem usadas: identificação/associação humana e autorização de exposição de dados. A regra sintética por cor não vale para pessoas reais. Decisão de custo/dados adicionais apenas se necessária.

## Handoff para PromptEtapa8

Entregar este relatório, branch/commits, docs/CANDIDATA_ETAPA7.md, handoffs 1–6 (Etapa 6 pública preservada), QA e métricas acima. A Etapa 8 pode consolidar documentação, roteiro e fallback locais sem aguardar o operador. Deve manter **NOT_READY para operação externa integral** enquanto QA-13/14/19/20 e os seis critérios geométricos permanecerem abertos, distinguindo implementação real, simulação e pendências. Corrigir a geometria em escopo próprio com baseline; não mascarar falhas no pitch.

**Etapa 8 não executada por esta tarefa.**
