# Wheel Analytics

Aplicacao local para importar arquivos XML de wheelset, salvar medicoes normalizadas em uma base local e exportar dados para analise com IA.

## Como usar

1. Abra `index.html` em um navegador moderno, de preferencia Chrome ou Edge.
2. Clique em `Importar pasta`.
3. Selecione a pasta `Dados` ou outra pasta com XMLs.
4. Use os filtros por data, serie, numero/vagao, referencia, eixo, roda, lado, status, arquivo, metrica e faixas numericas.
   Os filtros de lista aceitam selecao multipla.
   O seletor `Serie / referencia` permite alternar entre `AND` e `OR` quando os dois filtros estiverem preenchidos.
5. Exporte os dados filtrados em `JSON`, `CSV` ou `JSONL AI`.
6. Clique em uma linha da tabela para selecionar a medicao e atualizar os graficos.
7. Use `Remover duplicados` para limpar registros repetidos ja salvos.

## Base de dados

Os dados sao salvos no IndexedDB do navegador:

- Banco: `WheelAnalyticsDB`
- Tabela principal: `measurements`
- Tabela de importacoes: `imports`

Cada medicao e salva com:

- origem do arquivo
- chave do XML
- data e hora
- serie, numero, eixo, roda, lado e referencia
- metricas calculadas: `sH`, `sD`, `sF`, `Wt`, `Wf`, `D`, `T`, `dD`, `A`, `S1`
- perfil da roda a partir de `Profile/YStr`
- status automatico: `OK`, `Atencao` ou `Critico`

Se os mesmos arquivos forem importados novamente, os registros sao atualizados pelo mesmo `id` estavel em vez de duplicados.

## Tratamento de duplicidade

Durante a importacao, a aplicacao ignora medicoes duplicadas comparando uma assinatura tecnica formada por:

- data e hora
- serie
- numero/vagao
- eixo, par de rodas, roda e lado
- referencia
- metricas `sH`, `sD`, `D`, `T`, `dD`, `Wt` e `Wf`

O botao `Remover duplicados` aplica o mesmo criterio sobre a base local existente e remove copias, mantendo a primeira ocorrencia encontrada.

## Graficos interativos

- A linha do tempo muda conforme a metrica selecionada.
- Ao passar o mouse sobre pontos dos graficos, um tooltip mostra os valores e detalhes da medicao.
- Ao clicar em um ponto da linha do tempo, a medicao e selecionada e o perfil da roda e atualizado.
- O grafico `Taxa de desgaste` compara medicoes consecutivas do mesmo componente, ordena a tendencia por data crescente e ignora intervalos em que o valor seguinte aumenta, tratando esse aumento como possivel substituicao do componente.
- Os filtros de minimo e maximo podem atuar sobre a metrica atual.
- O grafico de perfil acompanha a linha selecionada na tabela.
- O seletor de perfil permite selecionar mais de uma medicao para comparar perfis sobrepostos.
- A linha selecionada tambem aparece destacada na linha do tempo.
- O botao `Limpar selecao` volta os graficos para a visao filtrada geral.

## Legenda tecnica

| Sigla | Nome tecnico em portugues | Nome tecnico em ingles | Aplicacao |
| --- | --- | --- | --- |
| D | Diametro da Roda | Wheel Diameter | Desgaste geral da roda |
| T | Espessura do Friso | Flange Thickness | Desgaste lateral do friso |
| sH | Altura do Friso | Flange Height | Seguranca contra escalamento |
| sD | Profundidade do Friso | Flange Depth | Controle geometrico do perfil |
| sF | Inclinacao do Friso | Flange Slope / Flange Angle | Geometria da face do friso |
| Wt | Espessura do Aro | Rim Thickness | Vida util da roda |
| Wf | Largura do Aro de Rolamento | Wheel Tread Width | Area de contato roda-trilho |
| dD | Diferenca de Diametro | Diameter Difference | Comparacao entre rodas do mesmo eixo |
| A | Angulo do Friso | Flange Angle | Geometria do perfil |
| S1 | Cota S1 (Back-to-Back) | Wheel Back-to-Back Distance | Distancia interna entre rodas |

## Uso com AI

O botao `JSONL AI` baixa um arquivo `wheel-ai-context.jsonl`, com uma medicao por linha em JSON.

Depois cole o prompt gerado no painel `Pacote para AI` ou envie o conteudo do JSONL no seu fluxo local de analise.

Prompt sugerido:

```text
Analise as medicoes de wheelset, identifique anomalias, tendencias de desgaste, diferencas por lado/eixo e prioridades de inspecao.
```
