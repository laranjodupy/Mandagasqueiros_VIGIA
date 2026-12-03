# V.I.G.I.A. — candidata reproduzível

Protótipo de apoio à supervisão de cargas suspensas. Não é sistema de segurança certificado, não substitui controles operacionais e não garante segurança por ausência de alerta.

**Entrada principal: `frontend/` (Next).** `/` abre a demonstração sintética sem login; `/operacao` exige autenticação e grants. `web/` (Vite) e a ponte de ingest/Blob são referências históricas e não são a publicação desta candidata.

## Estado comprovado

- Geometria: 27/27 critérios originais e 27/27 na verificação com cinco sementes; limites/gabaritos preservados. Comparação completa em [COMPARACAO_27](reports/etapa7-fechamento/COMPARACAO_27.md).
- Motor: YOLO/CUDA real em vídeo sintético gravado. Câmera foi exercitada com captura simulada; não é prova de webcam, RTSP ou pessoa real.
- API, autenticação por papel, isolamento, clipes/Range e estados possuem testes executáveis. Clipes FMP4 mantêm download e mensagem de incompatibilidade; reprodução não é presumida.
- A candidata está no GitHub. **Não há novo deployment Vercel nem prova móvel desta versão.** Túnel externo, redes móveis, som/vibração físicos e tecla Q dependente de aprovação continuam pendentes.

## Começar

Use Windows e Node 24. O ambiente Python validado é 3.12.10. Instalação, comandos completos, variáveis apenas por nome e reprodução: [OPERACAO](docs/ENTREGA_OPERACAO.md).

```powershell
cd frontend
npm ci
npm test
npm run typecheck
npm run build
cd ..
python scripts/demo_candidate.py
```

Com os ambientes `.venv-api` e `.venv-engine` preparados, abrir `http://localhost:3177`. O replay público é esquemático e histórico. O launcher encerra os filhos próprios pelo TTL; portas ocupadas são recusadas. Para o fallback só de replay, iniciar Next sem API/motor conforme o guia.

Para arquivo sintético com motor, preparar a calibração compatível em uma saída nova, usar `--public-synthetic --headless` e aguardar a run atual. Câmera/URL real usa `--mode camera` e não é publicada automaticamente. Nunca reutilizar grants/IDs de outra run ou substituir associação humana por cor em pessoas reais.

## Entrega e evidências

- [Fechamento da Etapa 7](reports/etapa7-fechamento/RESULTADO.md): causa, antes/depois e QA atualizado.
- [Entrega da Etapa 8](reports/etapa8-entrega/RESULTADO.md): reprodução limpa, estado e pendências.
- [Roteiro e checklist](docs/ROTEIRO_DEMO.md).
- [Instalação, operação, fallback e rollback](docs/ENTREGA_OPERACAO.md).
- [Publicação autenticada](docs/PUBLICACAO_AUTENTICADA.md): somente o projeto identificado; sem destino anônimo alternativo.
- [Relatório anterior da integração](reports/etapa7-integracao/RESULTADO.md), mantido como histórico.

Os arquivos `requirements-*-validated.txt` registram versões observadas; não constituem garantia de instalação em qualquer GPU/driver. Modelos, calibração, geometria, tracking e latência precisam ser verificados no ambiente real. Precisão/recall de YOLO e certificação operacional não foram demonstrados.
