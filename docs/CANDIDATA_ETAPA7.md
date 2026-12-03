> Procedimento atualizado da entrega: [ENTREGA_OPERACAO](ENTREGA_OPERACAO.md). Publicação: [PUBLICACAO_AUTENTICADA](PUBLICACAO_AUTENTICADA.md).

# Versão candidata integrada — Etapa 7

A entrada principal é **frontend/ (Next)**: `/` abre a demonstração sintética sem login; `/operacao` mantém autenticação, papéis, grants e clipes autorizados. `web/` foi preservado como referência do frontend Vite, mas não é a publicação desta candidata. Não publicar os antigos endpoints públicos de ingest/snapshot/clip ou iniciar a ponte Blob do Vite para dados reais.

Arquivo, câmera USB e URL HTTP/RTSP continuam no motor local integrado de `feat/entrada-ao-vivo`. A ponte escolhida é Next → túnel GET com Basic → API local, preservando a autorização existente. Ela não manda URL de câmera ao navegador. Snapshots e identidades reais não fazem parte da superfície pública.

## Executar localmente

1. Instalar os requisitos em ambientes API e motor conforme o guia; em frontend executar `npm ci`, `npm test`, `npm run typecheck` e `npm run build`.
2. Replay público: `python scripts/demo_candidate.py`. Abrir `http://localhost:3177`; API isolada em 8027. Duração padrão dez minutos. Porta ocupada interrompe sem matar processo alheio.
3. Fonte real: `python scripts/demo_candidate.py --mode camera --source 0 --calibration NOME`. Para URL, informar o endereço somente no PC. Preparar calibração compatível e persistência privada antes; não é autorização automática de identidade.
4. Arquivo sintético: preparar saída com sua calibração e executar `python scripts/demo_candidate.py --source sintetico_5.mp4 --calibration sintetico_5 --output saida/candidate --public-synthetic`. Só esse opt-in configura o resumo público para a nova run.
5. Login é opcional na demo pública. `/operacao` exige usuários/Redis/grants do ambiente privado. `--env-file` aceita JSON ignorado somente com VIGIA_AUTH_REDIS_URL, VIGIA_AUTH_REDIS_TOKEN, VIGIA_DEMO_USERS_JSON e VIGIA_ASSIGNMENTS_JSON; não colocar valores no Git ou no chat. O launcher não inventa associação de pessoas reais.
6. Ctrl+C ou TTL encerra somente filhos iniciados pelo launcher. Não reutilizar grants de outra run. O resumo público não aceita parâmetros e só admite run fixa source_mode=video, câmera sintética e created_at coincidentes; fonte real é negada.

## Publicação

Publicar somente frontend/. Guardar VIGIA_BACKEND_URL (HTTPS /api/v1), credenciais do túnel, sessão, Redis, usuários e assignments como Sensitive Production. Preview sem segredos. VIGIA_PUBLIC_DEMO_RUN é opt-in server-only para uma run sintética atual, nunca câmeras reais. VIGIA_ALLOW_LOCAL_HTTP não vai para Vercel. A preparação local não comprova deployment/HTTPS ou teste físico; consultar o RESULTADO da Etapa 7.

Replay de telemetria é uma representação esquemática de vídeo sintético gravado. Carga perdida, stale, espera, erro, perda de comunicação e fim não indicam segurança. O replay não dispara avisos de risco atual. Clipes FMP4 podem exigir download e player compatível; não se declara reprodução sem frame decodificado.

## Testes Python com os ambientes separados existentes

Na máquina validada, o ambiente da API tinha pytest/FastAPI, mas não OpenCV; o do motor tinha OpenCV/CUDA, mas não pytest. Não foi necessário instalar ou atualizar pacotes. A suíte integrada de 61 casos foi executada pelo Python do motor com os pacotes da API adicionados somente ao processo de teste:

```powershell
$testPathBefore = $env:PYTHONPATH
try {
  $env:PYTHONPATH = (Resolve-Path .venv-api/Lib/site-packages).Path
  .venv-engine/Scripts/python.exe -m pytest -q
} finally {
  $env:PYTHONPATH = $testPathBefore
}
```

Em worktrees que reutilizam ambientes de outra pasta, informar o caminho real equivalente. A candidata não copia .env.local ou credenciais da pasta anterior. As seis falhas de scripts/prova_correcoes.py são preexistentes e constam no relatório; a aprovação das suítes não substitui esse benchmark ou validação operacional.
