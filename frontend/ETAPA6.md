# Etapa 6 — Acesso externo protegido

Demonstração publicada, validada e encerrada em 03/12/2026. A URL temporária já não atende. Relatório: `../reports/etapa6-local/RESULTADO.md`.

Arquitetura: navegador → HTTPS Vercel → GET com Basic privado → ngrok → ingresso GET em loopback 8016 → FastAPI existente 8014. Login/logout permanecem no Next. Authtoken ngrok somente no agente; credenciais server-to-server nunca no cliente.

Projeto dedicado `madagasqueiros/vigia-demo-etapa6`, Node 24, 31 arquivos permitidos. Nove variáveis Sensitive somente Production: `VIGIA_APP_ORIGIN`, `VIGIA_ASSIGNMENTS_JSON`, `VIGIA_AUTH_REDIS_TOKEN`, `VIGIA_AUTH_REDIS_URL`, `VIGIA_BACKEND_URL`, `VIGIA_DEMO_USERS_JSON`, `VIGIA_SESSION_SECRET`, `VIGIA_TUNNEL_PASSWORD`, `VIGIA_TUNNEL_USER`. Preview sem esses valores. `VIGIA_ALLOW_LOCAL_HTTP` é exclusivo do fallback local.

Outra demonstração exige credenciais descartáveis, entrada finita, nova run/câmera e tracks observados antes dos grants. Não reutilizar os IDs ou bindings desta execução. Associação automática por cor vale somente para a simulação; pessoas reais dependem de associação humana. Scripts locais não são enviados ao deploy. O script de retirada contém os IDs desta demonstração: revisar antes de qualquer reutilização.

Conferir conta/domínio/quota, validar bloqueios antes de publicar, cadastrar valores somente no canal privado autorizado e repetir HTTPS/isolamento/revogação. Ao fim, fechar túnel/ingresso e retirar exclusivamente os recursos de teste identificados, preservando a API e configuração real local. Não executar SCAN/FLUSH no Redis.

Um supervisor e dois trabalhadores: limite estimado de 9.650 leituras no túnel por dez minutos, antes de métricas/probes/clipes. O Free documentado de 20.000 HTTP requests/mês exige janelas curtas e controle de uso. RTT externo não mede FPS/inferência.

Download HTTPS e fallback de erro funcionaram; FMP4 não reproduziu no Chrome observado. Usar player compatível após download. Não houve transcodificação. Som/vibração físicos e leitor de tela continuam pendentes. O protótipo não substitui controles operacionais nem certifica segurança.
