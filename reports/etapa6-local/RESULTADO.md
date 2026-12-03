# Etapa 6 — Acesso externo

**Status: PASS para acesso externo protegido da demonstração.** Publicação, testes e encerramento concluídos em 03/12/2026. Pendências de mídia/dispositivos estão registradas conforme permitido pelo prompt; não se declara reprodução, som ou acessibilidade física validados. Etapa 7 não iniciada.

Referência: branch `front-+-ApiRestFull`, HEAD `590571c832a4fdbb39c39513b700ef47b10c49a6`. Sem commit/push. `METRICAS_PITCH.md` preexistente preservado. O log da API anterior foi atualizado automaticamente pelas consultas e não foi restaurado.

## Arquitetura e publicação

Navegador → `https://vigia-demo-etapa6.vercel.app` → Next server → Basic privado sobre HTTPS → `linguist-irritant-subpar.ngrok-free.dev` → ingresso loopback 8016 → FastAPI existente 8014/PID 7212. Porta 8000 não exposta; envio local do motor preservado. Motor, tracking, risco, backend, autenticação, contratos e calibração existentes sem alteração. Entrada sintética gravada, inferência real CUDA; não é câmera ao vivo nem pessoas reais.

Contas ngrok Free e Vercel Hobby observadas; sem compra ou mudança de plano. Projeto dedicado `madagasqueiros/vigia-demo-etapa6`, Node 24, 31 arquivos explicitamente permitidos, sem integração GitHub ou envio de `.env.local`. Dois deployments ficaram READY e depois foram retirados. Certificado aceito normalmente no Chrome, sem bypass TLS ou proteção Vercel. Evidências: `deployment-source.json`, `vercel-dry-run.json`, `vercel-deploy-history.jsonl` e screenshots HTTPS.

## Matriz de ingresso

| Prova externa | Resultado |
| --- | --- |
| GET sem Basic / Basic incorreto | 401 / 401 |
| GET autenticado /health | 200 JSON |
| POST autenticado | 403 no ngrok, antes do ingresso |
| PUT, PATCH, DELETE, OPTIONS, HEAD | 403 |
| Métodos não GET no ingresso local | zero |
| Marcador único POST em três logs da API | ausente |

18 verificações em `tunnel-tests.json`. Ingresso adicional com Basic, destino fixo, allowlist de rotas/query, timeout, limites de corpo e headers restritos. Range/If-Range usam os validadores existentes. Cinco novos testes cobrem bloqueios sem upstream e 206/200/404/416. Login/logout POST continuam no Next. Authtoken do agente separado da credencial server-to-server; introspecção HTTP desativada.

## Configuração Vercel e segredos

Nove nomes Sensitive/Secret somente Production: `VIGIA_APP_ORIGIN`, `VIGIA_ASSIGNMENTS_JSON`, `VIGIA_AUTH_REDIS_TOKEN`, `VIGIA_AUTH_REDIS_URL`, `VIGIA_BACKEND_URL`, `VIGIA_DEMO_USERS_JSON`, `VIGIA_SESSION_SECRET`, `VIGIA_TUNNEL_PASSWORD`, `VIGIA_TUNNEL_USER`. Preview sem esses segredos. Backend HTTPS termina em `/api/v1`; origem de sessão exata. `VIGIA_ALLOW_LOCAL_HTTP` ausente no deploy. Valores não constam deste relatório.

O responsável autorizou explicitamente esse envio/publicação após a revisão automática exigir consentimento específico. A concessão anterior de leitura de arquivos de servidor ao grupo de sandbox foi rejeitada e abandonada; arquivos privados restritos ao proprietário. Navegador recebeu somente senhas descartáveis sintéticas em arquivo separado. `.env.local` original preservado.

Chamadas do cliente inspecionado relativas a `/api/auth/*` e `/api/vigia/*`, `credentials: same-origin`; clipe em blob Vercel. Sete assets realmente servidos pela produção sem marcadores privados ou domínio ngrok (`production-active-tests.json`). DOM/assets e implementação sustentam a separação; não se apresenta essa evidência como captura completa de pacotes/Network. Varredura final em `secret-scan-final.json`, sem incluir arquivos privados ou hashes de seus conteúdos.

## Run e escopos

Run `6d28f1ad-5bd1-4e76-9c4e-b0263559e746`, câmera `etapa4-auto-b4e8a92c36`, criada `2026-12-03T03:18:09.004001Z`. Associação automática observada no frame 36: worker-a/azul → track 1; worker-b/vermelha → track 2. Grants novos e segredo de sessão rotacionado antes do deploy ativo. Sem associação histórica reaproveitada.

Fonte finita de 240 s, 15 FPS, 3.600 frames. Motor exit 0; frame final 3599, três eventos e métricas reais. Estado finished em `2026-12-03T03:25:23.694205Z`. Observador marcou invalidação no frame terminal pelo critério genérico de estado não atual; tracks finais continuavam 1 e 2. Essa flag não prova troca de identidade. Trabalhador consultado após fim recebeu acesso negado e nenhuma avaliação atual; supervisor viu estado encerrado, histórico e métricas.

## HTTPS e último logout da Etapa 5

`production-bootstrap-tests.json`: 19 verificações sem grants. `production-active-tests.json`: 34 verificações da run atual. Cookies Secure, HttpOnly, SameSite=Strict, Path=/, Max-Age=3600 e sem Domain. Logout remove cookie; cópia revogada recebe 401; revogação e TTL verificados diretamente no Redis real. Trabalhadores recebem telemetria mínima/eventos próprios e 403 em métricas/clipes. Eviction desabilitado conforme confirmação anterior do operador.

Formulários Chrome HTTPS: login/logout das três contas no bootstrap; seleção da run encerrada e logout de worker-a; supervisor selecionou run, consultou histórico/métricas/clipe e fez logout. Texto final observado **“Sessão encerrada.”**, em `screenshots/https-supervisor-logout.png`, fecha a pendência da Etapa 5. Testes automatizados do deploy ativo ocorreram com fonte atual; o teste visual posterior de worker-a não é apresentado como avaliação pessoal durante receiving.

## Teste em Wi-Fi

Operador confirmou no celular: **“Login, execução e logout funcionaram no Wi-Fi”**, usando worker-b/câmera desta run na origem final. Evidência declarada pelo operador, sem captura instrumental de rede/aparelho.

## Teste em 4G/5G

Operador confirmou após instrução de desativar Wi-Fi: **“Login, execução e logout funcionaram em 4G/5G”**. Geração exata da rede, modelo, RTT móvel e frame não informados; não se infere esses dados.

## Reprodução/download de clipes

Download automatizado HTTPS atual: 200, 2.003.985 bytes iguais ao original. Range correspondente 206/128 bytes, divergente 200 completo e validador inválido 400; regressões locais cobrem 404/416. No Chrome, FMP4 exibiu **“Não foi possível reproduzir o clipe neste navegador. Baixe o arquivo e use um player compatível.”** com link funcional; `screenshots/https-supervisor-clip-fallback.png`.

Clique no fallback gerou em Downloads `vigia-1c8691a6-0498-4c14-bfea-afabc1091d9c.mp4`, 2.203.631 bytes, SHA256 `dd933a730964171efb779a79a9b0b76e3d8a79e832f53f651f495abffae5e547`, idêntico a um clipe original desta run. É outro evento, diferente do download automatizado. Sem frame decodificado confirmado; reprodução pendente, sem alterar codec/geração/transcodificar.

## RTT e quotas

Oito medições HTTPS /health incluindo corpo: mínimo 118,85 ms, mediana **120,455 ms**, máximo 248,42 ms. RTT do túnel, sem confundir com FPS/inferência/rede móvel. Durações Vercel em `production-active-tests.json` são requests completos, não benchmark estatístico.

ngrok observado: Free, saldo inicial US$ 5, 1 GB/mês, três endpoints, 4.000 conexões HTTP/S por minuto; documentação Free: 20.000 HTTP requests/mês. Vercel observada Hobby; limites publicados de um milhão de invocações/mês e 100 GB de transferência não representam saldo final medido. Quota Redis não inferida.

Fan-out conservador de um supervisor/dois trabalhadores: **9.650 leituras/10 min**, sem métricas/probes/clipes; **15.901.950 bytes JSON/10 min**, antes de headers e crescimento. Vinte minutos podem consumir quase a quota HTTP mensal Free. Usar janelas curtas e conferir consumo real, sem polling contínuo. Ver `polling-budget.json` e `payload-budget.json`.

## Encerramento e fallback

ngrok e ingresso Node encerrados, portas 4046/8016 sem listener; API 8014/PID 7212 preservada. Run terminou naturalmente, sem loop/nova run. Nove variáveis Production e exatamente dois deployments de teste removidos. Inventário Vercel confirmou zero deployments/variáveis; projeto dedicado vazio retido, sem mudar plano. Origem e /api/auth/session retornam **404 DEPLOYMENT_NOT_FOUND** sem cache. HTML inicial ainda retornou 200 durante propagação/cache; rechecagem confirmou retirada. Não se alega pausa: CLI exige ação humana para project pause, não automatizada; usou-se remoção suportada dos deployments descartáveis.

16 chaves Redis registradas ausentes; DEL/EXISTS só sobre nomes exatos, sem SCAN/FLUSH. Outras revogações de navegador preservadas pelo TTL máximo de uma hora. DEL=0 final em `retirement.json` é revalidação idempotente, não a contagem da primeira passagem. Contas/grants sem deployment capaz de usá-los. Cópias privadas efêmeras retiradas após varredura; credenciais reais originais locais preservadas. Fallback local mantém sua configuração/autenticação próprias e não trata run encerrada como atual.

## Alterações e verificação

79 testes frontend e 33 backend aprovados (warning AnyIO preexistente), typecheck/build aprovados. Tentativa no sandbox falhou antes de carregar testes com uv_os_get_passwd/ENOMEM; repetição fora passou 79/79, sem contorno no produto. Whitespace/diff e varredura final registrados na auditoria.

Mudanças: correção de nome Redis/duplicação no .env.example, ignores, scripts locais de ingresso/política/publicação/associação/probe/retirada, cinco regressões e evidências/documentação. Nenhuma mudança no backend/motor. API.log mudou automaticamente. METRICAS_PITCH.md preservado; sem commit/push.

## Pendências e inputs para PromptEtapa7

- FMP4 no Chrome: reprodução pendente; download/fallback comprovados. Mudança de codec/transcodificação requer proposta de escopo prévia.
- Som/vibração físicos e leitor de tela sem evidência, pendentes e independentes do acesso externo validado. Não se certifica entrega humana.
- Pessoas reais exigem associação humana; simulação gravada não certifica precisão/segurança operacional.
- Outra demonstração exige nova run, grants, credenciais, janela curta e conferência de quota/publicação autorizada. A origem foi retirada intencionalmente.
- Inputs: este relatório, frontend/ETAPA6.md, matrizes HTTPS/ingresso, orçamento, screenshots, evidências da run e retirement.json. Etapa 7 somente quando solicitada.

## Fontes oficiais consultadas

[ngrok Basic Auth](https://ngrok.com/docs/gateway/traffic-policy/actions/basic-auth), [Deny](https://ngrok.com/docs/gateway/traffic-policy/actions/deny), [agente v3](https://ngrok.com/docs/gateway/agent/config/v3), [limites](https://ngrok.com/docs/pricing-limits). [Vercel Sensitive](https://vercel.com/docs/environment-variables/sensitive-environment-variables), [variáveis/redeploy](https://vercel.com/docs/environment-variables), [Hobby](https://vercel.com/docs/plans/hobby), [Functions](https://vercel.com/docs/functions/limitations). Respostas comuns/streaming têm regras distintas; não se aplica indiscriminadamente 4,5 MB a streaming.
