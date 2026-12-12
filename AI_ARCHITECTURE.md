# NOOBY AI — Arquitectura híbrida

## O que já está implementado
- Endpoint Cloudflare Pages Function: `POST /api/ai-plan`.
- A chave do fornecedor de IA fica exclusivamente no backend (`OPENAI_API_KEY`); nunca no JavaScript do navegador.
- O navegador envia uma instrução, duração/resolução e até 8 fotogramas JPEG amostrados do vídeo.
- O backend chama a OpenAI Responses API e exige uma resposta em JSON Schema estrito.
- O plano devolvido contém proposta de cor, cortes, transições, áudio e títulos.
- O backend limita tamanho e quantidade dos fotogramas e valida os tempos antes de devolver o plano.

## Fluxo híbrido

1. **Android / navegador:** importa os ficheiros, mostra a pré-visualização, recolhe fotogramas e mantém a interface da timeline.
2. **Cloudflare Pages Function:** valida o pedido, protege a chave, aplica limites e chama o modelo configurado.
3. **Modelo multimodal:** analisa as amostras visuais e transforma o pedido do utilizador num plano estruturado.
4. **Motor de edição local:** deverá converter o plano em operações reais de timeline, filtros, transições e áudio.
5. **Renderização:** usar capacidades do navegador (Canvas/WebCodecs/Web Audio quando suportados) para projectos leves; encaminhar tarefas pesadas para um worker de renderização na nuvem quando for implementado.

## Configuração do backend

Publicar o repositório como um projecto **Cloudflare Pages** com:
- Framework preset: None
- Build command: deixar vazio
- Build output directory: `/`
- Root directory: `/`

Em Settings → Variables and Secrets, adicionar:
- `OPENAI_API_KEY` — secret com a chave da API.
- `OPENAI_MODEL` — nome de um modelo multimodal disponível na conta e compatível com imagens e Structured Outputs.

O endpoint ficará em `https://O-TEU-DOMINIO/api/ai-plan`.

A chave da API não deve ser colocada no HTML, no GitHub, em query strings ou em variáveis públicas do frontend. O uso da API pode gerar custos e depende de facturação/créditos activos.

## Estado e limitações honestas

- **Implementado agora:** endpoint seguro de planeamento, análise visual de fotogramas e plano JSON validado.
- **Ainda por implementar:** motor multipista, cortes aplicados automaticamente, transições renderizadas, mistura de áudio, legendas, exportação e fila de renderização na nuvem.
- O plano gerado é uma decisão editorial assistida por IA; não significa que o vídeo final já tenha sido renderizado.
- O endpoint analisa fotogramas amostrados, não uma compreensão perfeita de cada instante ou de todo o áudio.
- Nunca prometer 4K: depende do dispositivo, navegador, codecs, memória e motor de renderização.

## Segurança e privacidade
- Pedir consentimento antes de enviar fotogramas para análise na nuvem.
- Enviar apenas imagens de amostra comprimidas, não o vídeo inteiro nesta primeira versão.
- Não guardar imagens nem prompts no servidor por defeito.
- Adicionar autenticação, quotas por utilizador, limites de tamanho e protecção contra abuso antes de abrir publicamente.
- Mostrar claramente quando o processamento é local ou remoto.
