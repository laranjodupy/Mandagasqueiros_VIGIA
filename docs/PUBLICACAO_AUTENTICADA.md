# Publicação autenticada da candidata — preparada, não executada

Destino identificado: **equipe madagasqueiros / projeto vigia-demo-etapa6**. A publicação anônima alternativa foi rejeitada por revisão automática; não é fallback autorizado e não deve ser tentada. Preparação de pacote não é evidência de URL ou HTTPS publicados.

## Preparar localmente

Em frontend, depois de build/typecheck/testes, usar um diretório de staging NOVO e vazio. O script copia somente app/, lib/, public/ e os seis arquivos de configuração permitidos; recusa symlinks e compara marcadores privados em memória. Não faz request ao provedor.

```powershell
$env:VIGIA_PREPARE_REPORT_DIR = '../reports/etapa8-entrega'
$env:VIGIA_PREPARE_DIR = '../reports/etapa8-entrega/local/deployment-source'
node --import tsx scripts/prepare-candidate.ts
```

Se já existir conteúdo, escolher outro diretório vazio. O manifesto deployment-source.json é revisável, com a allowlist de 36 arquivos desta versão. Não incluir raiz do repositório, `.env*`, `.vercel`, node_modules, testes, scripts, calibrações privadas, vídeos pessoais ou evidências locais. O diretório local/ é ignorado.

## Ações que dependem do operador

1. Autenticar o CLI oficial Vercel na conta correta; concluir login/MFA/consentimento manualmente. A sessão anterior estava deslogada. Não colar token no chat.
2. Conferir que o projeto pertence à equipe indicada, plano/quota e Node 24. Sem criar projeto alternativo, migrar plano, comprar ou expor dados adicionais sem decisão específica.
3. Restabelecer ngrok local com authtoken privado do agente. Credencial Basic server-to-server é outra credencial. Usar política que nega todo método diferente de GET antes de autenticar; destino local fixo e ingressos em loopback. Authtoken nunca vai à Vercel.
4. Preparar uma nova run sintética e grants atuais, com TTL/janela/responsável definidos. Runs antigas não servem para associação ativa. Pessoas reais exigem protocolo humano.
5. Cadastrar somente Production como Sensitive: VIGIA_APP_ORIGIN, VIGIA_BACKEND_URL (HTTPS /api/v1), VIGIA_TUNNEL_USER, VIGIA_TUNNEL_PASSWORD, VIGIA_SESSION_SECRET, VIGIA_AUTH_REDIS_URL, VIGIA_AUTH_REDIS_TOKEN, VIGIA_DEMO_USERS_JSON e VIGIA_ASSIGNMENTS_JSON. Opt-in VIGIA_PUBLIC_DEMO_RUN só para resumo sintético fixo. Preview sem esses valores. VIGIA_ALLOW_LOCAL_HTTP ausente.

## Sequência revisável do CLI, após autenticação/autorização

Usar a versão oficial conhecida do CLI; o perfil observado foi 68.3.0. Conferir whoami/equipe e dry-run antes de qualquer envio. Exemplos de formato, sem valores privados:

```powershell
vercel whoami
vercel project inspect vigia-demo-etapa6 --scope madagasqueiros
vercel deploy --dry --json --cwd CAMINHO_DO_STAGING --scope madagasqueiros --project vigia-demo-etapa6
vercel deploy --prod --cwd CAMINHO_DO_STAGING --scope madagasqueiros --project vigia-demo-etapa6
```

Não usar --temporary, --verify, bypass de certificado/proteção, criação implícita de projeto ou sourceFilesOutsideRootDirectory. Não enviar valores privados em argumentos/logs: usar os canais Sensitive oficiais. Se for necessário link local, conferir os arquivos gerados pelo CLI e o dry-run; qualquer .env/OIDC local deve continuar excluído. Redeploy é necessário após mudanças privadas.

## Aceitação e encerramento externos

Só depois de READY, verificar certificado no navegador sem bypass, URL exata, replay sem login, rotas privadas negadas sem sessão, cookies Secure/HttpOnly/SameSite=Strict, papéis, logout/revogação e ausência de segredos no cliente. Testar GET sem Basic negado, GET correto JSON 200 e POST autenticado bloqueado sem chegar à API. Medir RTT externo nesta versão e observar a quota real; polling tem fan-out. Repetir Wi-Fi/dados móveis e aparelho físico, sem usar a prova antiga da Etapa 6 como PASS novo.

Registrar validade e responsável se a demo permanecer ativa. Ao fim, fechar túnel/ingresso próprios, retirar somente os testes identificados, preservar a API do operador e as revogações necessárias. Nenhuma dessas ações externas foi executada nesta rodada por ausência de autenticação/aprovação disponíveis.
