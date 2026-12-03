# Etapa 8 — Entrega final

- **Status: READY_WITH_LIMITATIONS para demonstração local sintética.** Demonstração externa autenticada e uso operacional: **NOT_READY**. A parte independente foi concluída; não se declara o plano operacional inteiro concluído.
- Data: 03/12/2026, America/Sao_Paulo.
- Branch: **codex/etapa7-integracao**, [GitHub](https://github.com/laranjodupy/Mandagasqueiros_VIGIA/tree/codex/etapa7-integracao).
- Commit funcional reproduzido: **f3a5d971dfe728bace20901ec4885c2f22c3b618**, com motor **ed8d88998f81f6add6da850bf77ae18a96c796e9**. O commit posterior adiciona estas evidências/documentação; confirmação de push/hash em ../etapa7-fechamento/git-receipt.json, recibo local ignorado. Sem force push ou merge na principal.
- Raiz absoluta: `C:\Users\iath\Downloads\OrquestradorHackIA\Hack.IA++\VIGIA-etapa7`.

## Documentos e decisões

A entrada única continua **Next/frontend**, por preservar autenticação, papéis, Redis e rotas restritas. `/` é replay esquemático sintético, sem login ou identificação de pessoas. `/operacao` mantém login. A superfície pública ao vivo é mínima, fixa e somente sintética; não é um repasse genérico de parâmetros ou câmeras. O Vite/Blob permanece histórico, sem ser a arquitetura de publicação.

Documentos finais:

| Arquivo | Conteúdo |
| --- | --- |
| ../../README.md | entrada atual, execução inicial, estado e limites |
| ../../docs/ENTREGA_OPERACAO.md | instalação, runtimes, nomes de variáveis, comandos, estados, testes, troubleshooting, limites, rollback e desligamento |
| ../../docs/ROTEIRO_DEMO.md | roteiro de 4–6 min, pré-condições, principal, fallback, checklists de apresentação/encerramento |
| ../../docs/PUBLICACAO_AUTENTICADA.md | destino identificado, pacote allowlist, Sensitive/Production, autenticação e aceite externo futuro |
| ../../docs/GUIA_IVAN_VIGIA.md | referências atuais, roteiro QA preservado como especificação; contagens atualizadas |
| ../../docs/GUIA_AO_VIVO_VERCEL.md | caminho atual Next e ponte restrita; instruções antigas de ingest público retiradas |
| ../../docs/CANDIDATA_ETAPA7.md | decisão de entrada e referência aos guias finais |
| ../../docs/VIGIA_OpenAPI_candidata.json | contrato atual, 15 operações; snapshot histórico não sobrescrito |
| ../../requirements-api-validated.txt e requirements-engine-validated.txt | versões observadas; não um lock universal de instalação Windows/CUDA |

Os handoffs das Etapas 1–6 e o relatório histórico da Etapa 7 foram consultados. Sua evidência continua histórica. Não foi importado PASS de rede móvel/HTTPS da Etapa 6 para esta candidata.

## Reprodução limpa executada

**PASS**, clean-reproduction.json. Checkout Git novo e detached em f3a5d971, sem .env.local, node_modules ou .next prévios. `npm ci --offline --no-audit --fund=false` instalou pelo cache local, seguido por **85 testes frontend**, typecheck e build, todos exit 0. **61 testes Python** passaram com os runtimes existentes informados explicitamente; não foram reinstalados Python, driver ou CUDA. A prova é limpa para código, configuração e dependências/build do frontend; **não é instalação virgem do computador nem download novo de todos os pacotes Python**.

O observador reproduce_clean.py executou os comandos do guia final. Criou uma saída nova e copiou apenas a calibração compatível com o vídeo sintético fornecido. Não copiou credenciais, .env, Redis, usuários ou grants. Uma nova execução **4ab07242-8052-4eae-a280-e65320ee5a4f**, vídeo gravado e YOLO/CUDA real, terminou em **300 frames**, último299, `finished`, com métricas. A saída pública após fim tem `current=false`.

Verificações HTTP reais do checkout limpo:

- `/`: 200, sem formulário de senha na entrada pública.
- `/operacao`: 200, formulário protegido; `/api/vigia/runs` sem sessão: **401**.
- Query manipulada no resumo público: **400**; POST: **405**.
- Replay: **360 amostras**, caixas sem IDs de pessoas.
- Resumo público não expõe run_id/pessoas; só aceita a ligação sintética server-only criada pelo launcher.
- O TTL fechou somente os filhos próprios; API8027 e Next3177 deixaram de responder. Não se substituiu serviço do operador.

A primeira execução do observador revelou PYTHONPATH relativo ao checkout errado; normalização para caminho absoluto corrigida no próprio observador. initial-observer-path-failure.log preserva o diagnóstico. A segunda tentativa foi corretamente recusada pela porta8027 ocupada pelo nosso QA anterior; occupied-port-refused.log preserva a recusa, sem matar processo alheio. O serviço próprio foi encerrado pela sua sessão original; a repetição final começou em um terceiro checkout novo e passou integralmente. Não se removeu teste ou regra para obter PASS.

O fallback foi exercitado separadamente após o encerramento da API: servidor Next compilado sem motor/API/Redis/.env, raiz200 e replay360, live `unconfigured/current=false`, dados privados401. Encerramento do servidor próprio confirmado. **fallback.json: PASS.** É prova HTTP do replay disponível; não afirma novo frame de vídeo FMP4 decodificado, som ou aparelho físico.

## Testes e evidências

| Evidência | Escopo |
| --- | --- |
| ../etapa7-fechamento/RESULTADO.md | seis causas/correções, matriz QA e métricas atuais |
| ../etapa7-fechamento/COMPARACAO_27.md | todos os 27 valores antes/depois, limites e unidades |
| ../etapa7-fechamento/before-27.json / after-27.json | 21PASS6FAIL →27PASS0FAIL; critérios/GT preservados |
| ../etapa7-fechamento/after-five-seeds.json / held-out.json | cinco sementes e 30 combinações adicionais; sem falhas dos critérios observados |
| ../etapa7-fechamento/python-tests.log / frontend-tests.log / typecheck.log / build.log | 61 Python, 85 frontend, tipos/build |
| ../etapa7-fechamento/api-qa.json | 31 checks API, HTTP local e RTT com 40 amostras |
| ../etapa7-fechamento/auth-http/http-integration.json | 35 checks Next real com backend/Redis simulados |
| ../etapa7-fechamento/next-api/http-integration.json | 33 checks Next–API real, autorização/clipes/Range/If-Range |
| ../etapa7-fechamento/real-engine.json / real-engine.log / hardware.json | 1.080 frames YOLO/CUDA reais sobre vídeo sintético; dois eventos; ambiente/métricas |
| clean-reproduction.json / clean-*.log | checkout limpo, instalação/build/testes e run300 finita |
| fallback.json / fallback.log | replay sem serviços adicionais/configuração privada |
| deployment-source.json | pacote local allowlist36 arquivos, zero marcadores privados, não enviado |
| provider-session.log / vercel-deploy-help.log | CLI oficial observado: logged out; sintaxe conferida sem upload |

Clipes/frames brutos e snapshots de investigação ficam em diretórios local/ ou data/evidence-etapa7-fechamento ignorados, não no Git. Clipes sintéticos são usados no teste autorizado de bytes/download; SHA no JSON confirma conteúdo. Não se afirma decodificação no navegador sem um frame observado. Nenhuma evidência privada foi selecionada para publicação.

## Funcionalidades e alcance

| Categoria | Situação |
| --- | --- |
| Implementado | Next público/restrito; API/motor; fonte arquivo/câmera/URL; estado não atual; autorização; clipes/download; filtros de geometria e apoio; launcher finito; preparação de pacote autenticado. |
| Validado nesta rodada | benchmark27, regressões61/85, API/autorização/Range, YOLO/CUDA em vídeo sintético, reprodução limpa da aplicação, fallback HTTP e limpeza dos serviços próprios. |
| Simulado | fonte gravada com figuras sintéticas; fixtures Redis/backend nos35 checks; smoke2D com detecção stub; gabaritos de geometria. Código compilado/HTTP real não convertem o fixture em produção. |
| Proposto/preparado | nova publicação no projeto identificado, nova ponte HTTPS/ngrok privada e protocolo de aceite externo; sem execução desses passos. |
| Não validado | câmera USB/RTSP/MJPEG física, pessoas reais, precisão física operacional, Redis real atual no novo deploy, URL externa atual, RTT externo, redes móveis atuais, dispositivos/alertas físicos, tecla Q literal e reprodução FMP4 no navegador. |

A matriz permanece **16PASS, 0FAIL, 4BLOCKED**. QA-13,14,19,20 não viraram PASS por inferência. Encerramento por EOF/limite/TTL não prova a tecla Q.

## Demo principal, fallback e operação segura

Roteiro completo e checklists em ../../docs/ROTEIRO_DEMO.md. Caminho principal: abrir replay sem login, anunciar a fonte gravada, iniciar uma única run sintética finita com calibração compatível, observar a ponte local e fim/métricas, mostrar área restrita negando dados sem sessão, apresentar limites. Duração estimada 4–6 minutos, não garantia para todo hardware. A ausência de conta/grant atual não é contornada.

Fallback executado: `cd frontend; npm run start -- --port 3177`, com build pronto. Funciona sem internet/túnel/Vercel/GPU/Redis para replay histórico. Não apresenta avaliação atual. Sem Node/build, usar somente relatórios/clipes em player compatível, explicitamente evidência histórica. A opção CPU existe, mas sua vazão não foi medida nesta rodada.

Desligamento: esperar EOF/limite para métricas, confirmar finished, encerrar filhos próprios/TTL, verificar portas, fechar apenas túnel próprio se houver, fazer logout e preservar revogações por TTL. Não limpar Redis indiscriminadamente. Rollback documentado por checkout separado da versão conhecida ou revert revisável em nova branch; sem reset/force e com aviso de que o baseline tem os seis FAIL conhecidos.

## Publicação autenticada preparada e limitações

Pacote local: local/deployment-source, manifesto36 arquivos. Destino único: **madagasqueiros/vigia-demo-etapa6**. Nenhum upload, nova URL ou recurso externo foi criado. CLI continua **logged out**; não houve login automático. O guia descreve Sensitive apenas em Production, Preview sem segredos, Basic específico e destino fixo. Não transfere authtoken ngrok à Vercel nem .env ao staging. Os arquivos preparados são fonte pública, sem vídeos pessoais ou credenciais.

A tentativa anônima anterior para outro destino foi rejeitada pela revisão automática por divergir da autorização de destino/envio. Essa decisão foi preservada. Não houve nova tentativa, destino alternativo ou bypass. Não declarar HTTPS, quota disponível, RTT externo ou prova móvel sem os executar na nova versão.

Limites residuais: track não é identidade; reciclagem pode exigir nova associação; cores só valem para figuras sintéticas. Geometria depende de medição física e dimensões; FOV86,6° incorreto conserva erro absoluto0,6367093915785336m apesar de não piorar por auto-S. Reprojeção não certifica FOV correto. Aproximação de dimensão/centro, oclusão, baixa amostragem e prumo sem gancho limitam a altura e detecção de apoio. Nenhuma precisão/recall YOLO calculada sem ground truth de correspondência adequado. Alertas não são garantia de recebimento/segurança; persistência da API é em memória, publicador pode perder dados em queda de rede, mídia tem restrições de codec. Não há certificação nem autorização de uso para proteção de pessoas/cargas.

## Lista única de ações exclusivamente humanas

1. **Acesso do provedor:** concluir login/MFA/consentimento na conta correta Vercel e restabelecer credencial ngrok privada. Não enviar tokens/senhas no chat.
2. **Janela externa:** validar conta/projeto/quota e concluir publicação autenticada quando exigir aprovação específica; manter o destino identificado, Production Sensitive, Preview vazio e nova run/grants. Decisões de custo/plano ou exposição adicional somente se surgirem, sem alternativa anônima. Depois executar QA-13/14 e medir RTT/HTTPS desta versão; pode ser retomado pelo agente após acesso disponível.
3. **Aparelho físico:** testar Wi-Fi e dados móveis nesta candidata; login/seleção/logout quando a área privada estiver configurada, som/vibração/permissões/tela ativa e leitor de tela. Não usar viewport desktop como substituto.
4. **Tecla Q:** conceder controle interativo permitido ou executar Q em uma nova run finita, registrando finished/métricas. Não reutilizar handle encerrado; limite/EOF não substituem essa prova.
5. **Pessoas reais, somente se forem usadas:** identificação/associação humana atual e medição física de câmera/lente/referência/carga antes de qualquer alegação de precisão operacional. Nenhuma pessoa real é necessária ao roteiro sintético entregue.

Todos os demais trabalhos independentes desta rodada estão documentados/concluídos. Os bloqueios acima não foram contornados e permanecem explícitos para a próxima análise da PET.
