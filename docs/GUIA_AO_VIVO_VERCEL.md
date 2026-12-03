# Câmera e Vercel na candidata atual

A entrada principal foi consolidada em frontend/ (Next), não em web/ (Vite). O antigo método público de ingest/snapshot/Blob não é usado para dados reais nesta candidata. Histórico e implementação Vite permanecem no Git.

Arquivo/câmera/URL → motor no PC → API local → ponte GET autenticada → Next. A câmera não é exposta diretamente, e não há streaming RTSP/MJPEG no navegador desta demo. A UI pública recebe apenas resumo de uma run sintética explicitamente selecionada; dados pessoais e funções restritas continuam atrás de login/grants. Captura física de webcam/HTTP/RTSP não foi validada; a prova atual de reconexão usa capture_factory sintética.

- Instalação, fonte, calibração e fallback: [ENTREGA_OPERACAO](ENTREGA_OPERACAO.md).
- Publicação no projeto autenticado, segredos somente por nome e aceitação: [PUBLICACAO_AUTENTICADA](PUBLICACAO_AUTENTICADA.md).
- Roteiro e desligamento: [ROTEIRO_DEMO](ROTEIRO_DEMO.md).

Não copiar instruções históricas de `INGEST_TOKEN`, Vercel Blob público ou preview Vite 4173 como procedimento da candidata. `iniciar-ao-vivo.bat` agora inicia o launcher Next isolado, com calibração preparada; a fonte real não ganha autorização pública automaticamente. Sem aparelho ou consentimento, registrar o bloqueio e seguir com a demo sintética local.
