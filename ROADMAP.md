# NOOBY CINEMATIC STUDIO
## Plano de desenvolvimento — Android-first

Objectivo: construir um editor de vídeo não linear, utilizável em telemóveis Android, com interface profissional e ferramentas reais de edição.

## Princípios
- Mobile-first: interface táctil, controlos grandes e painéis adaptáveis.
- Edição não destrutiva: operações guardadas como projecto; os originais não são alterados.
- Projectos locais: importar e trabalhar com ficheiros no dispositivo; persistência local quando suportada.
- Honestidade técnica: resolução, codecs, memória e exportação dependem do navegador e do aparelho.
- Entrega incremental: cada módulo deve funcionar antes de avançar.

## Fases

### Fase 1 — Núcleo de edição
- Biblioteca de media com vários vídeos, imagens e ficheiros de áudio.
- Timeline multipista com clips seleccionáveis e reposicionáveis.
- Cortar início/fim, dividir clips, remover, duplicar e reorganizar.
- Pré-visualização sincronizada com a posição da timeline.
- Controlos de reprodução, zoom da timeline e navegação por tempo.
- Guardar e reabrir a estrutura do projecto localmente.

### Fase 2 — Composição
- Faixas separadas de vídeo, imagem, texto e áudio.
- Sobreposições, títulos, legendas e elementos gráficos.
- Transições básicas entre clips.
- Velocidade de reprodução e ajustes de enquadramento.
- Desfazer/refazer e atalhos táctteis.

### Fase 3 — Cor e som
- Exposição, contraste, saturação, temperatura, matiz e balanço.
- Presets/LUTs quando tecnicamente suportados.
- Volume por clip, fades e mistura de faixas.
- Forma de onda de áudio e sincronização.

### Fase 4 — Exportação
- Renderização por composição, com indicação de progresso.
- Perfis 720p, 1080p e opções superiores apenas quando suportadas.
- Verificação de espaço/memória e mensagens de erro recuperáveis.
- Testes de duração, proporção, áudio e qualidade.
- Não anunciar 4K como garantido: testar capacidades reais do dispositivo.

### Fase 5 — Ferramentas inteligentes
- Legendas automáticas e transcrição, se houver serviço/modelo disponível.
- Remoção de fundo e melhoria assistida, sujeitas a capacidade e integração.
- Sugestões de montagem e ferramentas de produtividade.
- Qualquer processamento remoto será claramente identificado e exigirá ligação.

## Critérios de qualidade
- Não usar botões decorativos: cada controlo deve executar a função indicada.
- Testar em ecrãs Android pequenos e grandes.
- Tratar ficheiros inválidos, formatos não suportados e falta de memória.
- Manter os ficheiros originais intactos.
- Documentar limitações de codecs e exportação.

## Estado actual
- v0.1: interface inicial, importação de um vídeo e ajustes básicos de pré-visualização.
- Próximo marco: Fase 1, núcleo multipista e operações reais sobre clips.
