# NOOBY CINEMATIC STUDIO

Editor de vídeo Android-first da NOOBY CORPORATION-LDA.

## Publicação do editor e da IA

A versão com IA usa **Cloudflare Pages**, porque GitHub Pages só serve ficheiros estáticos e não executa o endpoint privado da IA.

1. Entra em https://dash.cloudflare.com/ e cria um projecto Pages ligado ao GitHub.
2. Selecciona o repositório `jeomilson/Nooby-cinematic-estudio4`.
3. Framework preset: **None**.
4. Build command: deixa vazio.
5. Build output directory: `/`.
6. Faz o deploy.
7. Em Settings → Variables and Secrets, adiciona:
   - Secret `OPENAI_API_KEY`: chave privada da API.
   - Variable `OPENAI_MODEL`: modelo multimodal disponível na tua conta que aceite imagens e Structured Outputs.
8. Faz novo deploy para aplicar as variáveis.

O endpoint de IA fica em `https://TEU-PROJECTO.pages.dev/api/ai-plan`.

**Importante:** não coloques a chave da API no HTML nem em ficheiros do GitHub. O uso da API pode ter custos e exige uma conta com facturação/créditos activos. GitHub Pages pode continuar a servir uma versão estática, mas não fornece este backend.

## Estado
- Interface inicial e pré-visualização local.
- Endpoint NOOBY AI para análise visual de até 8 fotogramas.
- Plano editorial estruturado (cor, cortes, transições, áudio e títulos).
- Aplicação da cor sugerida à pré-visualização.
- Próxima implementação: motor multipista para executar cortes/transições e guardar projecto.
