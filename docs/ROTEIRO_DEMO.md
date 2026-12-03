# Roteiro de demonstração e checklist

Escopo: demo local sintética. Duração aproximada de 4–6 minutos com GPU; não é promessa de desempenho em qualquer PC. Operador anuncia o que é gravado, inferência real ou fixture. A candidata não está publicada em uma nova URL externa.

## Pré-condições

- Commit/branch conhecidos; `npm test`, typecheck/build e suíte Python aprovados conforme relatório.
- Fonte e calibração compatíveis; dados exclusivamente sintéticos, saída nova e portas 8027/3177 livres.
- Node 24 e runtimes validados; GPU disponível se a parte de inferência for usada.
- Nenhum túnel ativo por acidente. Sem `.env`/senhas em janela, gravação ou chat.
- Para o caminho restrito real, Redis e grants da execução atual já preparados. Caso contrário, mostrar somente o formulário ou usar fixture expressamente rotulado.

## Sequência principal

1. **0:00–0:45 — entrada pública.** Abrir `/`, sem login. Dizer “replay esquemático de telemetria de vídeo sintético gravado”. Reproduzir, pausar e mudar tempo. Mostrar aviso de informação histórica e de que verde não garante segurança.
2. **0:45–2:30 — fonte local.** Iniciar arquivo sintético finito conforme ENTREGA_OPERACAO, com `--headless --public-synthetic`. Dizer que YOLO roda no PC; o navegador não infere nem recebe identidade. Na aba Ponte PC–Vercel, esclarecer quando a ponte é apenas local. Observar waiting/receiving e tempo da fonte; não confundir FPS da gravação com velocidade do motor.
3. **2:30–3:15 — encerramento.** Esperar EOF/limite normal. Confirmar finished e métricas pelo backend/relatório; painel deve deixar de apresentar avaliação atual. Não encerrar forçado antes de produzir as evidências que deseja mostrar.
4. **3:15–4:15 — autorização.** Abrir `/operacao`. Sem configuração, mostrar que existe login e os dados são negados; não inventar conta funcional. Se for usada a fixture de UI (`tests/ui-demo.ts`), anunciar backend/Redis simulados, consultar somente senhas descartáveis no arquivo local ignorado, testar sup/worker3/worker7 e Sair. Não chamar isso de identidade/Redis de produção.
5. **4:15–5:00 — limitações.** Mostrar a tabela antes/depois, o bloqueio de auto-S quando a pose contradiz a referência e a pendência de precisão para FOV incorreto. Explicar download de FMP4, validação física pendente e ausência de certificação.

Para mostrar falha de comunicação sem derrubar serviços do usuário, usar exclusivamente o harness de fixture documentado nos testes. Ele usa ingresso próprio e telemetria gravada, não câmera real. Nunca parar uma API alheia para produzir a cena.

## Fallbacks

- Internet, ngrok, Vercel, Redis ou GPU falharam: Next local com replay já compilado. Informar que não há avaliação atual.
- GPU falhou, mas é necessário exercitar motor: `--device cpu`, fonte sintética curta e sem prometer a mesma vazão. Manter os limiares.
- Node/build indisponíveis: relatórios e clipes locais em player compatível. É evidência histórica, não demonstração do serviço ativo.
- Codec não decodifica: mensagem de incompatibilidade e download autorizado; não improvisar transcodificação ou abrir diretório arbitrário.
- Aparelho/rede física indisponível: registrar bloqueio, mostrar apenas evidência local e seguir. Não substituir por emulação de viewport.

## Checklist de apresentação

- [ ] Identificar commit e escopo da prova.
- [ ] Dizer “sintético gravado” ou “fixture” quando for o caso.
- [ ] Manter visíveis limitações; não afirmar precisão/segurança operacional.
- [ ] Não mostrar valores privados, cookies, URL de câmera autenticada ou arquivos de configuração.
- [ ] Não usar associação por cor para pessoas reais.
- [ ] Consultar métricas com unidade, n e método; não reutilizar RTT/4G de outra versão.

## Checklist de encerramento

- [ ] Esperar EOF/limite normal quando forem necessárias métricas; confirmar finished.
- [ ] Tecla Q em janela real continua dependente da aprovação/teste humano indicado no relatório.
- [ ] Encerrar somente os processos/túneis próprios; confirmar portas sem listener.
- [ ] Sair das contas de teste; retirar contas/grants/deployments identificados ao fim da janela externa.
- [ ] Preservar revogações pelo TTL; nunca limpar Redis indiscriminadamente.
- [ ] Preservar logs/clipes sintéticos locais e relatório; não versionar credenciais/backups privados.
