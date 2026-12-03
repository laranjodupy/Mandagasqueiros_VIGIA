# Instalação, operação e fallback da candidata

Escopo: demonstração local sintética do Next e motor corrigido. Nenhuma instrução aqui autoriza publicar câmera, vídeo de pessoas reais ou segredo. Veredito externo continua pendente. A reprodução limpa usa código/configuração/cache de aplicação novos; os runtimes Python já validados foram reutilizados. Não é uma instalação virgem do Windows/CUDA.

## Instalação e ambiente

Windows, Python 3.12.10 e Node 24 foram usados. Python 3.11 aparece em material antigo, mas não foi o ambiente desta validação. API e motor têm ambientes separados. Numa instalação nova, na raiz:

```powershell
py -3.12 -m venv .venv-api
.venv-api/Scripts/python.exe -m pip install -r requirements-api-dev.txt
py -3.12 -m venv .venv-engine
```

Para GPU, instalar a build oficial do PyTorch compatível antes do restante: o ambiente observado usou torch 2.11.0+cu128 e torchvision 0.26.0+cu128, CUDA 12.8, RTX 5050 e driver 621.40. Exemplo para o mesmo perfil, sujeito à disponibilidade/compatibilidade no computador:

```powershell
.venv-engine/Scripts/python.exe -m pip install torch==2.11.0+cu128 torchvision==0.26.0+cu128 --index-url https://download.pytorch.org/whl/cu128
.venv-engine/Scripts/python.exe -m pip install -r requirements-engine.txt
.venv-engine/Scripts/python.exe -c "import torch,cv2; print(torch.__version__,torch.cuda.is_available()); print(cv2.__version__,hasattr(cv2,'TrackerCSRT_create'))"
```

Os snapshots `requirements-api-validated.txt` e `requirements-engine-validated.txt` têm versões observadas, sem caminhos privados. O ambiente antigo contém distribuições opencv-python e opencv-contrib-python no mesmo namespace. Não trate isso como desenho ideal de um lock universal. Verifique CSRT; se a instalação sobrescrever os módulos contrib, reinstale somente a distribuição contrib validada com `--force-reinstall --no-deps`. A reinstalação de CUDA/driver não foi necessária nem realizada nesta rodada.

Frontend:

```powershell
cd frontend
npm ci
npm test
npm run typecheck
npm run build
cd ..
```

Não apontar o projeto Vercel para `web/` ou para a raiz inteira. A entrada Next é `frontend/`, com Node 24 e lockfile. Não enviar .env, node_modules, testes, scripts ou evidências.

## Configuração e segredos

`frontend/.env.example` mostra somente nomes. Não colocar valores no Git, cliente, chat, LocalStorage ou variáveis NEXT_PUBLIC_/VITE_. Nomes privados: VIGIA_BACKEND_URL, VIGIA_TUNNEL_USER, VIGIA_TUNNEL_PASSWORD, VIGIA_SESSION_SECRET, VIGIA_ASSIGNMENTS_JSON, VIGIA_DEMO_USERS_JSON, VIGIA_APP_ORIGIN, VIGIA_AUTH_REDIS_URL e VIGIA_AUTH_REDIS_TOKEN. `VIGIA_ALLOW_LOCAL_HTTP=1` é somente para loopback; nunca vai ao deploy externo. `VIGIA_PUBLIC_DEMO_RUN` é opt-in server-only para uma run sintética de arquivo, com run_id/câmera/created_at exatos; nunca libera câmera real.

O replay abre sem configurar segredos. A área restrita falha fechada quando faltam configuração/Redis. O launcher cria segredo de sessão e autenticação local descartáveis apenas no processo, não transfere o ambiente local automaticamente à Vercel e não inventa grants para uma nova run. `--env-file` aceita JSON privado ignorado com somente nomes de Redis, usuários e assignments permitidos pelo help. Pessoas reais requerem associação humana atual. Redis de produção exige persistência e Eviction desabilitado; a indisponibilidade deve negar acesso, não liberar fallback inseguro.

## Caminhos dos runtimes

Numa instalação padrão, os caminhos abaixo existem na raiz. Num worktree, é permitido reutilizar os runtimes de outra pasta, informando os caminhos reais — sem copiar .env ou o ambiente inteiro.

```powershell
$ApiPython = (Resolve-Path .venv-api/Scripts/python.exe).Path
$EnginePython = (Resolve-Path .venv-engine/Scripts/python.exe).Path
```

## Replay local sem GPU, câmera, Redis ou internet

Com o frontend já instalado/compilado:

```powershell
cd frontend
npm run start -- --port 3177
```

Abrir `http://localhost:3177`. É replay de telemetria sintética gravada, representação de caixas/zonas; não há avaliação atual ou inferência nesse navegador. A ponte aparece sem run configurada; a área privada não deve ser liberada. Ctrl+C encerra este servidor. Se Node/dependências/build não estiverem disponíveis, usar apenas os relatórios/clipes locais em player compatível; isso é fallback de evidência histórica, não produto ativo.

## Fonte sintética finita com motor/API/Next

Na raiz, criar uma saída NOVA e copiar a calibração do MESMO vídeo. O exemplo é específico do fixture sintético fornecido; não serve para câmera real:

```powershell
New-Item -ItemType Directory -Path saida/candidate-demo
Copy-Item -LiteralPath saida_sint5/sintetico_5_calib.json -Destination saida/candidate-demo/sintetico_5_calib.json
& $ApiPython scripts/demo_candidate.py --api-python $ApiPython --engine-python $EnginePython --source sintetico_5.mp4 --calibration sintetico_5 --output saida/candidate-demo --device cuda --headless --public-synthetic --seconds 300
```

Se a saída já existir, escolha outra; não sobrescreva uma calibração/evidência existente. O launcher recusa portas 8027/3177 ocupadas. Abrir `/`, escolher Ponte PC–Vercel e observar estado/frame. Essa é uma ponte LOCAL de leitura durante o teste; não implica Vercel ativa. A fonte gravada não é câmera ao vivo. O arquivo termina naturalmente; depois o painel deixa de apresentar avaliação atual. O TTL mantém a janela de consulta e encerra somente filhos próprios.

Para uma reprodução curta: acrescentar `--max-frames 300 --seconds 75`. O limite termina uma única execução; não cria loop ou confirmação humana fictícia. O replay embutido no frontend permanece histórico e é independente dessa nova run.

## Câmera ou URL, somente no PC

Preparar calibração da câmera/lente/posição reais em uma saída própria. Não usar o calib sintético ou ine_calib.json antigo como substituto. Exemplo de formato:

```powershell
& $ApiPython scripts/demo_candidate.py --api-python $ApiPython --engine-python $EnginePython --mode camera --source 0 --calibration NOME --output saida/camera-preparada --device cuda
```

Para URL HTTP/MJPEG/RTSP, fornecer o endereço apenas no PC. Não embutir senha em comando, log ou screenshot público. A existência do caminho/camada de fonte foi testada com capture_factory de vídeo e falha programada; webcam e conectividade RTSP/MJPEG físicos continuam não validados. Não tentar hardware de terceiros sem disponibilidade/autorização. A área pública rejeita source_mode camera. Operação real exige login/grants e identificação humana; não usar a regra de cores sintéticas.

## Estados, alertas e limitações

- waiting/404 inicial: aguardar telemetria, sem avaliação atual.
- stale, timeout ou sem comunicação: dados não atuais; não interpretar como verde.
- carga perdida/none: indeterminado, não segurança confirmada.
- finished: dados históricos, sem avaliação atual.
- 401: sessão ausente/expirada; 403: escopo negado; Redis/configuração ausente: negar acesso.
- Histórico não dispara avisos novos; event_id é deduplicado. Cursor avança pela página bruta, inclusive quando projeção pessoal é vazia.
- Som/vibração são opt-in e dependem do aparelho/página; não há prova física atual de recebimento humano. Leitor de tela ainda depende de teste físico.
- FMP4 pode não decodificar no navegador. Preservar mensagem de incompatibilidade e download autorizado; testar frame decodificado antes de alegar reprodução. Não transcodificar silenciosamente.

Track ID não é identidade física; reciclagem entre amostras é limitação. Estado em memória se perde ao reiniciar a API. Publicador não bloqueia a inferência, mas pode perder telemetria quando a rede cai. Repetição de POST de criação de run não é automaticamente idempotente. Sem calibração confiável, dimensão/altura e FOV medidos, não afirmar precisão operacional.

A coerência de reprojeção bloqueia a recalibração automática de S quando há contradição grande, mas **não descobre todo FOV errado nem corrige os parâmetros fisicamente**. O caso 86,6° incorreto continua com erro absoluto alto, mesmo sem piora por recalibração. O modelo usa aproximação da altura da carga a partir da largura; no benchmark há volume 0,60×0,60×0,50 m e centro assumido 0,30 m. Nenhum gabarito foi mudado para esconder essa limitação. Baixa taxa de amostragem, movimento/oclusão e dimensões diferentes precisam de validação própria. Sem gancho/medida independente, o prumo congelado pode não identificar apoio em outro ponto.

## Testes

API e engine, usando os dois ambientes já validados sem instalar pytest no motor:

```powershell
$BeforePath = $env:PYTHONPATH
try {
  $env:PYTHONPATH = (Resolve-Path .venv-api/Lib/site-packages).Path
  & $EnginePython -m pytest -q
} finally { $env:PYTHONPATH = $BeforePath }
& $EnginePython reports/etapa7-fechamento/geometry_audit.py --output reports/etapa7-fechamento/local/recheck.json
```

Nos worktrees, ajustar também o caminho de site-packages da API. Benchmark: mesmos 27 predicados, ruído 3 px, passo 3 e limites originais. `COMPARACAO_27.md` e JSONs mantêm valores completos. Precisão/recall de YOLO não foram calculados por falta de correspondência detector–ground truth apropriada. Não inferir qualidade operacional de testes geométricos sintéticos.

## Troubleshooting e fallback

| Situação | Ação segura |
| --- | --- |
| GPU ausente ou falha CUDA | Replay sem motor; para inferência local, usar `--device cpu` e reconhecer menor vazão/maior atraso. Não alterar limites de risco para ganhar FPS. |
| Internet/túnel/Vercel indisponíveis | Fechar túnel; usar Next local e replay ou fonte sintética local. Não expor FastAPI sem autenticação como atalho. |
| Redis/login indisponíveis | Área privada permanece negada. Usar somente replay público sintético; não emitir sessão manual para contornar. |
| Porta ocupada | Identificar o dono; escolher janela de teste livre. O launcher não mata serviço alheio. |
| Calibração não encontrada | Preparar o arquivo correspondente à fonte/posição antes de iniciar; não copiar calibração arbitrária. |
| Sem quadro/stale | Conferir fonte e processo; não interpretar ausência de dados como ausência de risco. |
| Clipe 404 | Aguardar fechamento ou verificar escopo/run; não servir arquivo por caminho arbitrário. |
| Codec incompatível | Baixar arquivo autorizado e abrir em player compatível, sem alegar reprodução nativa. |
| Captura ou permissão do aparelho indisponível | Registrar pendência física; seguir com fixture sintético claramente rotulado. |

## Encerramento e rollback

1. Na operação com janela do motor, Q deve gerar resumo, finished e métricas; a tecla física permanece não verificada nesta candidata por aprovação pendente. Em headless, preferir EOF/limite finito normal.
2. Depois, encerrar os servidores/túnel que você iniciou. TTL/Ctrl+C do launcher termina só filhos próprios; um corte forçado de motor pode não produzir métricas finais. Não o confundir com encerramento natural.
3. Conferir ausência de listeners próprios e que outras APIs não foram tocadas. Retirar contas/grants e deployments de teste identificados; preservar revogações pelo TTL, sem FLUSH/SCAN amplo no Redis.
4. Para rollback, usar um novo worktree no commit anterior `9fb2f0e` ou revisar/reverter os commits de correção em uma nova branch. Não fazer reset destrutivo, force push ou sobrescrever trabalho local. O rollback restaura também os seis FAIL conhecidos; não o apresentar como correção de geometria.
5. Em Vercel, promover somente deployment autenticado aprovado e verificado. A URL antiga da Etapa 6 não é evidência desta versão.
