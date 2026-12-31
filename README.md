# Sentinela do Tempo

Painel web de tempo severo para qualquer ponto do Brasil: vento, chuva, raios, tempestades, ciclones e nevoeiro.
Gratuito, código aberto, sem cadastro e sem chave de API. Os dados vêm do [Open-Meteo](https://open-meteo.com).

**✨ Vibe coded com Claude Opus 5.5.** Todo o código foi escrito em conversa com a IA da Anthropic, a partir de ideias, testes e ajustes meus.

> [!WARNING]
> **Projeto pessoal e experimental. Pode conter erros**, tanto nos dados (previsões de modelos erram, principalmente para tempestades isoladas e efeitos do relevo) quanto no próprio código.
> Como o código foi gerado com IA e revisado por uma pessoa só, vale desconfiar e conferir.
> **Não use como única fonte para decisões de segurança.** Siga sempre os avisos oficiais da **Defesa Civil** (cadastre seu CEP por SMS no **40199**) e do **INMET**.

## Como usar

Abra o link do GitHub Pages no navegador, no computador ou no celular. Escolha uma capital, busque sua cidade, use "📍 Onde estou" ou cole coordenadas (ou um link do Google Maps). O painel se atualiza sozinho a cada 30 minutos.

- **Horários:** sempre os do lugar escolhido. Fora do horário de Brasília, o topo avisa a diferença.
- **Compartilhar:** gera um link que abre o painel naquele lugar, sem mudar o lugar salvo de quem abre. A localização do GPS vai arredondada (cerca de 1 km).
- **Sem internet:** a página abre com a última previsão guardada (até 3 dias), e o topo mostra "Offline" com a hora dos dados. Com internet, mostra "Online".

### Atalho na tela inicial do celular

- **iPhone (Safari):** botão Compartilhar → "Adicionar à Tela de Início".
- **Android (Chrome):** menu ⋮ → "Instalar app" ou "Adicionar à tela inicial".

Pelo atalho, o painel abre em tela cheia, como um app.

## Como o painel lê os modelos

O nível do topo da faixa é o **aviso oficial do INMET**. Abaixo dele, o painel compara **5 modelos globais**: ECMWF, GFS, ICON, GEM e UKMO, com a mesma regra em toda a página.

- **Riscos** (vento, chuva, tempestade, queda de pressão): o valor é o maior que **pelo menos 2 modelos** atingem **na mesma hora** (chuva acumulada, raios e tempestade severa têm regra própria, descrita abaixo). Um modelo sozinho, exagerando para cima ou para baixo, não muda o número nem o nível.
- **Condições gerais** (temperatura, pressão, Comparar dias): o valor é a **mediana** dos modelos, tirando o modelo que destoar muito dos outros.
- **Tempestade severa:** usa um índice, a raiz de (2 × instabilidade CAPE) multiplicada pelo vento em altura, e só conta quando o modelo também forma pancada (chuva convectiva) ou trovoada perto daquela hora. Vale quando pelo menos 2 modelos concordam com até 2 horas de diferença. Quando o ambiente é favorável mas os modelos não formam pancadas, aparece só uma nota no dia, sem nível de risco. Os limites (700, 1.000 e 1.500) foram escolhidos em dezembro de 2026 comparando as previsões arquivadas de 7 temporais na Serra Gaúcha e de um ano em Caxias do Sul: a regra antiga (instabilidade de 1.000 J/kg e vento em altura de 15 m/s juntos) deixava passar os temporais com pouca instabilidade e muito vento em altura, comuns no Sul. Depois os mesmos limites foram conferidos com 5 temporais e um ano em Porto Alegre, e serviram sem ajuste (veja "Como as regras foram testadas"). São só 12 casos: é um ajuste inicial, não uma validação. **Por que basta uma pancada fraca:** em dezembro de 2026 foi testado um gatilho mais exigente (trovoada ou pancada de 1, 2 ou 3 mm em 1 hora para alerta e severo). Ele reduziu poucos dias por ano e fez o painel perder temporais reais, sobretudo de granizo, porque nesses dias os modelos costumavam mostrar chuva fraca. Os dias de severo que ele cortaria em Porto Alegre também foram de tempestade com aviso oficial no estado. Por isso o gatilho continua sendo qualquer pancada ou trovoada.
- **Severo vale para a região, não para a rua:** quer dizer que temporais fortes são prováveis por perto. Eles podem cair a algumas dezenas de quilômetros do ponto escolhido.
- **Raios e trovoada:** o Open-Meteo não traz previsão de raios para o Brasil; o que existe é um código de "trovoada" que ele calcula a partir de chuva, nuvens e instabilidade, com receita diferente em cada modelo. Por isso conta quando 2 modelos indicam trovoada com até 2 horas de diferença, e o ícone do dia segue a mesma regra.
- **Chuva acumulada:** o acordo é sobre a quantidade (2 modelos com o mesmo acumulado em 24 horas seguidas, em períodos que se cruzam), e o risco cobre as horas em que algum desses modelos tem chuva, do começo ao fim do episódio. Antes, o risco usava a soma das 24 horas anteriores e continuava aparecendo depois de a chuva parar. A chuva que já caiu só entra na soma se ainda vierem 10 mm ou mais.
- **Confiança da previsão** (dentro de cada dia aberto, de depois de amanhã em diante): compara a previsão feita agora com as feitas ontem, há 2 e há 3 dias para aquele dia: **previsão revisada para cima**, **previsão revisada para baixo**, **previsão mantida**, **risco novo na previsão** ou **previsão muda a cada rodada**. O Open-Meteo guarda cada rodada inteira dos modelos (Single Runs API); o painel busca a rodada das 12 UTC (9:00 em Brasília) de ontem, de há 2 e de há 3 dias, que é a que estava no painel no fim da tarde e à noite, e refaz as contas de tempestade severa, vento e chuva com as mesmas regras. Cada rodada aparece com o nível exato e o número por trás (por exemplo "feita ontem: severo · tempestade severa (índice 3.064) · feita agora: atenção (índice 885)"). Junto, quantos cenários (GFS e WeatherNext 2, do Google) dão chuva forte, 30 mm ou mais no dia, e a faixa da máxima entre os 5 modelos. São 15 pedidos (5 modelos e 3 dias): só são feitos quando alguém abre um dia distante, um de cada vez, e ficam guardados por 3 horas. Se algum pedido for recusado, o motivo aparece no console do navegador.
- **Chance de chuva** (o número azul embaixo do ícone de cada dia): vem dos **cenários**, versões da mesma previsão rodadas com pequenas diferenças no ponto de partida. São 31 do GFS (NOAA) e 64 do **WeatherNext 2**, o modelo de inteligência artificial do Google DeepMind. Para cada um, conta-se a fração de cenários com pelo menos 1 mm no dia; a chance é a média dos dois, **com o mesmo peso** (o Google tem mais cenários, mas isso não o torna mais certo). Ao abrir um dia, as abas Temperatura e Chuva mostram cada fonte, por exemplo "60% de chance de chuva (1 mm ou mais no dia) · GFS 50% (chuva em 15 de 31 cenários) · Google 60% (chuva em 37 de 64 cenários)". Tudo é arredondado de 10 em 10, para a média conferir de cabeça e para não sugerir uma precisão que o dado não tem. **A chance mede a confiança; quando e quanto chove fica no hora a hora dos 5 modelos.** Os dois podem parecer discordar (por exemplo, 3 modelos com chuva à tarde e chance de 30%): os modelos mostram como seria a chuva, os cenários dizem que ela talvez nem venha. Os 5 modelos continuam hora a hora no dia aberto; só entram na chance se os cenários não vierem. Os cenários do Google carregam depois do resto da página e têm dados de 6 em 6 horas; eles entram só na chance, não nos níveis de risco. As porcentagens são um indicador, não uma probabilidade exata: os cenários costumam ficar parecidos entre si mais do que deveriam.
- **Modelo que destoa:** nos medidores, cada modelo é um ponto. O que se afasta muito dos outros aparece em rosa e fica fora da conta.

**Uma regra de cores em toda a página** (riscos, matriz, Hoje e dia aberto):
- nas colunas de chuva do hora a hora, cada coluna mostra o que pelo menos 2 modelos preveem naquela hora, e a altura é a quantidade de chuva; uma coluna cinza quer dizer que só um modelo prevê chuva ali; amarelo a partir de 20 mm na hora, laranja a partir de 30 e vermelho a partir de 60;
- **azul** é previsto por 2 ou mais modelos;
- **cinza** é previsto por um modelo só (sem acordo);
- **amarelo, laranja e vermelho** são atenção, alerta e severo, os mesmos degraus do INMET;
- **violeta** é trovoada;
- **cinza-azulado** é nevoeiro.

Na matriz, cada linha de modelo mostra um **ponto** quando aquele modelo prevê o fenômeno, mas ainda abaixo do limite (chuva a partir de 0,2 mm na hora, rajada a partir de 40 km/h, instabilidade a partir de 500 J/kg, queda de pressão a partir de 4 hPa). A célula fica **cheia na cor do nível** quando passa do limite. Na linha **"quantos"**, a altura é o número de modelos que preveem o fenômeno ou já estão em risco naquela hora. Nas abas de raios e nevoeiro, a célula é preenchida na cor do fenômeno, violeta ou cinza-azulado.

Níveis: **sem risco**, **atenção**, **alerta** e **severo**.

| Categoria | Atenção | Alerta | Severo |
|---|---|---|---|
| Rajada (km/h); no INMET, o amarelo começa em 40 | 50 | 60 | 100 |
| Chuva em 1 hora (mm) | 20 | 30 | 60 |
| Chuva em 24 horas (mm) | 30 | 50 | 100 |
| Queda de pressão em 24 horas (hPa), com a pressão em 1.012 hPa ou menos | 8 | 12 | 18 |
| Tempestade severa (índice: raiz de 2 × CAPE, vezes vento em altura, com pancadas previstas) | 700 | 1.000 | 1.500 |
| Trovoada prevista (2 ou mais modelos com até 2 horas de diferença) | sim | — | — |

Vento e chuva seguem os mesmos degraus dos avisos do INMET (amarelo = perigo potencial, laranja = perigo, vermelho = grande perigo). Para 24 horas, o INMET fala em "até 50 mm" no amarelo; aqui a atenção começa em 30 mm. A queda de pressão só vira risco quando a pressão já está abaixo do normal (1.012 hPa ou menos): uma queda a partir de pressão alta, como a de um anticiclone indo embora, é só mudança de tempo. Os limites podem ser editados no bloco `CFG`, no início do `<script>` do `index.html`.

## O que tem na página

- **Defesa Civil:** os alertas vigentes para o ponto escolhido aparecem no topo, com a orientação do órgão. Vêm do feed nacional da Defesa Civil, reduzido por uma tarefa do GitHub (veja "Arquivos"). A página mostra a hora da consulta e, se ela tiver mais de 90 minutos, não afirma que não há alertas.
- **Agora:** cartão com radar e satélite que diz a que distância está a chuva mais próxima. O mapa em tela cheia tem o radar das últimas 2 horas, nuvens, áreas dos alertas e relevo. A distância é lida nas cores do radar, num raio de 150 km; onde o radar não alcança, a página avisa.

A página tem quatro partes, de cima para baixo.

**1. Para todo mundo**
- **Céu do título com o tempo de agora:** sol, nuvens, chuva, noite estrelada e relâmpagos só quando há trovoada prevista, com a temperatura e a condição no canto.
- **Faixa do topo:** o **aviso oficial do INMET** para o ponto (perigo potencial, perigo ou grande perigo), com tipo e horário, e uma linha com o que os modelos mostram. Se o INMET não puder ser consultado, vale o nível dos modelos, com aviso.
- **Hoje:** um painel só, com céu, temperatura, chuva e vento na mesma régua de 24 horas e uma linha marcando o agora. Passar o mouse, tocar ou usar as setas do teclado troca os números grandes pelos da hora escolhida. O céu mostra o nascer, o pôr do sol e o tempo ao longo do dia; a chuva só tem coluna azul onde 2 ou mais modelos concordam; as setas mostram para onde o vento sopra. O total de chuva é o mesmo da lista dos 10 dias. Embaixo ficam o próximo período de sol sem chuva e a qualidade do ar. O sol sem chuva é a maior sequência de horas de sol em que 2 ou mais modelos concordam, entre o nascer e o pôr do sol, com o vento previsto (médio, rajada e direção) e três indicadores:
  - **índice UV:** força do sol na pele, na escala da Organização Mundial da Saúde (baixo, moderado, alto, muito alto e extremo). Vem do CAMS, o serviço de atmosfera do Copernicus; se ele faltar, vem do modelo GFS;
  - **evaporação:** quanto o ar seca o que está molhado, juntando o déficit de vapor e o vento (baixo, moderado ou alto);
  - **conforto:** pelo ponto de orvalho, que não muda ao longo do dia como a umidade (ar seco, agradável, úmido ou abafado).
- **De onde vem o vento (botão no painel Hoje, marcado "no celular, com a bússola"):** abre uma tela com a frase "O vento vem do sul-sudoeste e vai para o norte-nordeste", a velocidade de agora e as rajadas, e uma rosa dos ventos com uma seta grande e riscos animados indo de "vem daqui" para "vai para lá". No celular, na posição normal (de lado ela não aparece), a rosa gira com a bússola para ficar igual ao chão em volta; quando você se vira para onde o vento vem, aparece "Você está de frente para o vento" (no Android, o celular também vibra). Embaixo, a direção e a força nas próximas horas. A bússola aponta para o norte magnético, que no Brasil fica de 13° a 23° a oeste do norte verdadeiro; a diferença é corrigida pelo modelo magnético oficial WMM2025. Sem bússola (computador), a rosa fica parada com o norte para cima. Não usa câmera nem baixa nada.
- **Sol e lua na sua casa (botão no painel Hoje):** abre em tela cheia uma cúpula 3D com a casa no centro e o céu do lugar escolhido em volta, na hora que você quiser. Quando há superlua ou eclipse nos próximos 50 dias, o painel Hoje avisa.
  - **Sol na sua janela:** você escolhe uma janela e diz de que lado o sol aparece de manhã cedo (ou usa a bússola do celular). A página mostra de que horas a que horas o sol bate nela e nas outras paredes, no dia mostrado, e compara com junho e dezembro. No desenho, luz e sombra seguem a posição real do sol.
  - **Faixa do dia:** arraste para mudar a hora. "Passar o dia" mostra as 24 horas em sequência; "Verão e inverno" desenha os caminhos do sol em 21 de junho e 21 de dezembro. À noite aparecem estrelas de catálogo, a Via Láctea, os planetas visíveis e três constelações (Cruzeiro do Sul, Órion e Escorpião) no lugar certo.
  - **Achar no céu com a câmera:** no celular, uma seta indica para onde virar até o sol ou a lua aparecer na tela, com o caminho do dia e as horas. Mudando a hora, dá para ver onde eles vão estar. O giroscópio conduz o movimento e a bússola só acerta o norte, devagar, para a imagem não se perder quando o celular passa da vertical ou chega perto de um ímã; vale para iPhone e Android. Se ficar um pouco fora do lugar, arraste a tela para os lados. No computador, arraste para olhar em volta. **Nunca olhe direto para o sol.**
  - **A lua:** o desenho mostra a fase, a inclinação e a face como aparecem do lugar escolhido, com nascer, pôr e distância.
  - **Próximos fenômenos vistos daqui:** superluas, eclipses do sol e da lua visíveis no lugar (com a parte coberta e os horários), lua ao lado de Vênus e de Júpiter, começo das estações, sol a pino (entre os trópicos) e quatro chuvas de meteoros. Cada um abre na cúpula, no dia e na hora. Dentro dos 10 dias do painel, aparece também a previsão de nuvens. Superlua, aqui, é a lua cheia que está a pelo menos 90% do caminho entre o ponto mais distante e o mais próximo daquela órbita.
- **Qualidade do ar:** o índice de agora (escala dos Estados Unidos, de 0 a 500) em palavras e cor, de "boa" a "perigosa", o poluente que mais pesa, e uma faixa com as próximas 24 horas. Vem do CAMS, em quadrados de cerca de 45 km: é previsão de modelo, não medição de estação. Fumaça de queimadas aparece como partículas finas.

**2. Riscos nos próximos 10 dias**

Um resumo curto, em ordem de data:
- **O risco mais grave dos próximos 3 dias**, numa frase: o que é, o nível, o horário, o pico e quantos modelos concordam. Tocar abre o dia.
- **Linha do tempo de 10 dias:** uma faixa por risco e a primeira para os avisos do INMET, com cada bloco na hora em que o risco aparece. A linha tracejada marca 72 horas: depois dela, é só tendência. Tocar num bloco abre aquele dia, na aba daquele risco.

**Rios perto daqui:** nível medido nos últimos 14 dias pelas estações da ANA e das operadoras mais próximas, com nome do rio e cidade, busca por rio ou cidade e a tendência do GloFAS (Copernicus, via Open-Meteo). A lista de estações fica em `rios.js`. Não informa a altura em que o rio transborda.

**Raios:** quantos o satélite GOES-19 (sensor GLM, NOAA) viu a menos de 25 km, na última hora e nos últimos 7 dias, e se a previsão da véspera indicava trovoada. No mapa "Agora", os raios da última hora aparecem junto com a chuva. Conta também raios dentro da nuvem, com precisão de uns 10 km, e deixa escapar alguns. Pode atrasar: não serve de alarme. Só cobre o Brasil e arredores.

**Queimadas:** focos de fogo das últimas 24 horas num raio de 150 km, no cartão da qualidade do ar e no mapa "Agora" (Programa Queimadas, INPE). O mesmo fogo pode ser contado por mais de um satélite.

**El Niño e La Niña:** seção recolhida, que só busca os dados quando é aberta: situação atual, até quando deve durar, o que costuma mudar em cada estado, a tendência de chuva dos próximos meses (SEAS5, do ECMWF) e a chuva do lugar nos El Niños fortes desde 1950. Índice RONI e chances: NOAA.

**O mar perto daqui:** ondas e temperatura da água, só para lugares a até 30 km do litoral. Não serve para navegação.

**Ingredientes da tempestade:** na aba Tempestade de cada dia, energia, vento em altura, pancadas e "tampa" hora a hora, com um desenho animado da hora escolhida (ilustrativo) e a explicação de cada um. Nas próximas 48 horas, mostra também a opinião do modelo brasileiro MONAN (CPTEC/INPE), no ponto publicado mais próximo, a até 200 km. Ela não muda os níveis de risco.

**Um ano de avisos perto daqui:** compara os avisos do INMET com a estação automática do INMET mais próxima do lugar escolhido (315 estações com 200 dias ou mais medidos, de 9 de dezembro de 2025 a 30 de novembro de 2026), em dias de rajada de 60 km/h ou mais e de 50 mm de chuva ou mais. Trovoada vem do aeroporto mais próximo. O painel só aparece nas estações em que já foi testado.
- **Só um modelo prevê:** fica dentro de "Como o painel decide", porque não conta como risco.

O detalhe de cada risco fica dentro do seu dia, na lista de 10 dias. Depois de 3 dias, as etiquetas ficam tracejadas: valem como **tendência**, porque os modelos erram mais.

**3. Próximos 10 dias**

Uma linha por dia: ícone, chance de chuva, mínima, curva da temperatura e máxima, com a chuva prevista embaixo do nome. Uma faixa amarela embaixo da curva marca as horas de sol. Nos dias com risco, cada risco com acordo de 2 ou mais modelos ganha uma faixa colorida nas horas em que ele aparece, alinhada à curva. Tocar na faixa abre o dia já naquele risco.

**Tocar num dia abre o dia ali mesmo**, com uma aba para cada assunto: **temperatura, chuva, vento, tempestade severa, raios e trovoada, queda de pressão e nevoeiro**. De depois de amanhã em diante, o dia aberto também mostra o quadro **Confiança da previsão** (descrito acima). Cada aba mostra, sempre na mesma ordem:
- quando, por quanto tempo, quantos modelos concordam e um número do dia (chuva total, rajada máxima, menor visibilidade…);
- a **matriz** daquele dia: uma linha por modelo e uma coluna por hora, com a linha do INMET no topo e a linha "quantos" embaixo. Os períodos com acordo ficam contornados, e ao passar o dedo ou o mouse um cursor mostra a hora. Embaixo vem uma explicação em linguagem simples. Na aba temperatura, no lugar da matriz, aparece a faixa de mínima a máxima de cada modelo, com o que destoa em rosa;
- o **hora a hora** do dia (curva, ou colunas na chuva), com a opção de ver a linha de cada modelo, e o **detalhe da hora** escolhida (no vento, de que lado ele vem);
- na aba tempestade severa, uma frase **"Como ler"** (um nível alto quer dizer que o ambiente favorece granizo e vendaval se as pancadas crescerem, não que os modelos desenham uma tempestade forte), o gráfico de **ingredientes** (instabilidade e vento em altura) e dois sinais que dizem se o risco é firme ou frágil, sem mudar o nível:
  - **jato de baixos níveis:** vento de 43 km/h ou mais a cerca de 1,5 km de altura, vindo do norte. É o combustível das grandes tempestades do Sul do Brasil e **reforça** o sinal;
  - **inibição (CIN):** a "tampa" de ar que pode impedir a tempestade de nascer. Forte (100 J/kg ou mais), ela **segura** o sinal. Só o GFS e o UKMO fornecem esse dado.

A aba **queda de pressão** mostra quanto a pressão do ar cai em 24 horas. Queda pequena costuma ser só mudança de tempo, como uma frente fria; só uma queda forte pode indicar ciclone. Por isso o nome não fala em ciclone.

A aba **nevoeiro** considera nevoeiro ou cerração quando o modelo prevê o código de nevoeiro, visibilidade abaixo de 1 km, ou ar saturado (umidade de 97% ou mais) com vento fraco. É um aviso para quem vai pegar a estrada e não muda o nível de risco do painel.

O botão **Ver na mesa** monta os 10 dias como um cenário 3D em estilo de jogo: uma ilha com um termômetro de desenho animado por dia. O líquido vai da mínima (anel branco) à máxima, com uma cor forte a cada 3 graus, o número da máxima aparece numa etiqueta colorida acima de cada termômetro e, flutuando sobre cada termômetro, o tempo do dia em 3D (sol, nuvem, chuva, raio ou neblina). No celular, dá para colocar esse objeto em cima de uma mesa com a câmera (realidade aumentada): no iPhone abre o visualizador da Apple, no Android a câmera do Chrome. No computador, dá para girar e aproximar. Usa o [model-viewer](https://modelviewer.dev), do Google, que é baixado em segundo plano quando os 10 dias aparecem na tela (menos no modo de economia de dados), para a janela abrir rápido.

Ao abrir a página, já vem aberto o dia do risco mais grave das próximas 72 horas; se não houver risco, abre hoje.

**4. Contexto e referência**
- **Painel e INMET:** hoje e amanhã, quando um dos dois chega a laranja (alerta) ou mais, o topo diz se eles concordam. Se hoje o painel chega lá e o INMET não tem aviso nenhum, a etiqueta do nível fica vazada, para pesar menos.
- **Previsto e medido:** duas partes recolhidas, os últimos 7 dias e o último ano do INMET. As medições só são buscadas ao abrir a primeira. Ela compara a previsão feita 24 horas antes (máxima, rajada e trovoada) com os boletins do aeroporto mais próximo, até 100 km. Dia com poucas horas medidas não conta como alarme falso. A tempestade severa não pode ser refeita depois, então o navegador anota, a cada visita, o nível do painel e do INMET para o dia seguinte.
- **Este dia, desde 1940:** como foi a mesma data em cada ano no lugar escolhido, com dados da **reanálise ERA5**, ou seja, o que aconteceu, e não previsão. Cada bolinha é um ano, empilhada na coluna da temperatura máxima daquele dia; a coluna de hoje fica marcada, e a cor diz se fez sol, sol e nuvens, nublado, pouca chuva (1 a 10 mm no dia) ou muita chuva (10 mm ou mais). Sol é sol em 60% ou mais do tempo entre o nascer e o pôr; sol e nuvens, de 30% a 60% (estimado pela energia do sol que chegou ao chão, com a fórmula de Ångström da FAO 56). Vale só o dia exato, sem juntar dias vizinhos. Mostra também a máxima comum (mediana de todos os anos), os recordes e a diferença entre os últimos 30 anos e antes de 1970. A busca é pesada para o limite do Open-Meteo, então só acontece quando a pessoa toca no botão: uma por hora, até 3 lugares novos por dia, e cada lugar fica guardado no aparelho por 30 dias.
- **Espiral do clima (botão "Ver todos os anos"):** abre em tela cheia uma torre em 3D com todos os dias desde 1940 no lugar escolhido. Cada volta é um ano, de baixo para cima, e cada quadradinho é um dia. Três modos:
  - **Temperatura:** a cor é a média do dia (entre a máxima e a mínima); o relevo segue a média de 15 dias, então os verões saltam para fora.
  - **Comparado ao normal:** azul quando o dia foi mais frio que o normal daquela data (1991 a 2020), vermelho quando foi mais quente; perto do normal fica apagado.
  - **Chuva:** quanto mais chuva, mais claro e mais saliente.
  - Uma linha de luz marca a data de hoje em todos os anos. Gire com o dedo ou o mouse; tocar num dia mostra a data completa, a máxima, a mínima, a chuva e a diferença para o normal. Embaixo, uma frase resume o modo (recordes, o quanto os últimos 10 anos esquentaram em relação a 1961 a 1990, o ano mais chuvoso e o mais seco).
  - Usa o mesmo histórico ERA5 guardado no navegador e só é montada quando aberta; ao fechar, tudo é desmontado para não pesar na página.
- **Comparar dias:** dois dias à escolha, com o nome de cada um em todos os números. O dia que vem antes aparece sempre primeiro. Na cena 3D, as duas linhas ficam no mesmo plano (uma nunca esconde a outra) e o vidro entre elas é a diferença: laranja = a mais, azul = a menos. A chuva aparece nas faixas de céu: uma gota por hora com chuva, maior quando chove mais, na mesma escala nos dois dias. Há também os três gráficos juntos, sem 3D.
- **Os 5 modelos:** mapa com zoom (OpenFreeMap) mostrando o quadrado que cada modelo usa para o lugar, com a lista ao lado servindo de legenda (origem, tamanho, alcance e última rodada), o que cada um prevê em réguas visuais (com a tabela recolhida) o cartão **"E o INMET?"**, sobre o modelo COSMO que o INMET roda
- **O que a inteligência artificial prevê:** compara, dia a dia, a temperatura máxima, a chuva e o vento médio dos 5 modelos (que simulam a física do ar) com as de duas IAs: o **AIFS**, do ECMWF (se faltar, o AIGFS, da NOAA), e o **WeatherNext 3**, do Google, com a faixa provável da temperatura e do vento. Vento médio não é rajada: nenhuma das duas traz rajada aqui. O WeatherNext 3 é um pedido só por lugar, feito apenas quando a pessoa chega nessa parte. É uma segunda opinião e não muda os níveis de risco.
- **Termos explicados** e **links úteis** (radar, raios ao vivo, satélite, avisos oficiais). Inclui o **Google Flood Hub**, aberto no lugar escolhido, com cheias de rios grandes previstas até 7 dias por inteligência artificial (não cobre enxurrada nem deslizamento e não é aviso oficial), e o **Cemaden**, fonte oficial de alertas de enxurrada, inundação e deslizamento.

## Privacidade

- Não há servidor, conta nem rastreamento. Para funcionar, o navegador consulta direto: Open-Meteo (previsões e busca de cidades), INMET (avisos), GitHub (arquivos da Defesa Civil, dos raios, das queimadas e do El Niño), CPTEC/INPE (perfis do MONAN), RainViewer (radar), NASA GIBS (satélite), OpenFreeMap e AWS (mapa e relevo, só ao abrir o mapa) e Google Fonts, jsDelivr e cdnjs (fontes e bibliotecas). Esses serviços recebem o endereço IP do aparelho; os de previsão recebem as coordenadas do lugar e os de mapa, a região vista.
- **Câmera e sensores** (em "Sol e lua na sua casa" e "De onde vem o vento"): são usados só na hora e dentro do aparelho; nenhuma imagem é gravada nem enviada. A direção da janela fica guardada só no navegador.
- **Meus lugares** ficam guardados apenas no navegador em que você salvou (localStorage). Em outro aparelho ou navegador, salve de novo.
- **Anotações da véspera** (nível do painel e do INMET para o dia seguinte) também ficam só no navegador e são apagadas depois de 12 dias.
- A parte "Rios perto daqui" consulta a ANA com o código da estação, não o seu ponto.
- A parte "Previsto e medido" consulta os boletins do aeroporto no Iowa Environmental Mesonet. Ele recebe o código do aeroporto, não o seu ponto.
- **Sem inteligência artificial rodando:** a IA ajudou a escrever o código, mas a página em funcionamento não consulta nenhuma IA. As previsões do AIFS, do AIGFS, do WeatherNext 2 e do WeatherNext 3, que são modelos de IA, chegam prontas pelo Open-Meteo, como a dos outros modelos. Todos os números e textos saem de regras fixas em JavaScript, sempre com o mesmo resultado para os mesmos dados.

## Arquivos

| Arquivo | Para que serve |
|---|---|
| `index.html` | O painel inteiro (HTML, CSS e JavaScript num arquivo só). |
| `manifest.webmanifest` | Nome, ícone e cores usados quando o painel é instalado na tela inicial. |
| `sw.js` | Guarda a página e as bibliotecas para abrir sem internet. As previsões e os alertas não passam por ele. |
| `scripts/defesa-civil.mjs` | Baixa os alertas da Defesa Civil (cerca de 17 MB) e gera um arquivo pequeno, só com os vigentes. |
| `.github/workflows/defesa-civil.yml` | Roda o script acima a cada 10 minutos e publica o resultado no ramo `dados`. |
| `scripts/raios.mjs` | Conta os raios do satélite por hora, em quadrados de 0,1 grau, e guarda só os últimos 8 dias. |
| `.github/workflows/raios.yml` | Roda o script acima a cada 15 minutos e publica o resultado no ramo `raios`. |
| `scripts/elnino.mjs`, `.github/workflows/elnino.yml` | Uma vez por dia, resume os dados da NOAA no ramo `elnino`. |
| `scripts/queimadas.mjs`, `.github/workflows/queimadas.yml` | De hora em hora, soma os focos de fogo do INPE no ramo `queimadas`. |
| `package.json`, `package-lock.json` | Só para a tarefa dos raios (leitor dos arquivos do satélite). A página não usa. |
| `icons/` | Ícones para a aba do navegador, iPhone e Android. |

Bibliotecas carregadas de CDN: [three.js](https://threejs.org) (cenas 3D), [Chart.js](https://www.chartjs.org) (gráficos) e o [model-viewer](https://modelviewer.dev) (realidade aumentada), baixado depois do resto da página. As posições do sol, da lua e dos planetas vêm do [Astronomy Engine](https://github.com/cosinekitty/astronomy) (código aberto, licença MIT). As estrelas são do catálogo Hipparcos, na versão do [d3-celestial](https://github.com/ofrohn/d3-celestial), e a imagem da lua é a dos exemplos do three.js. Sem internet para elas, o painel funciona sem essas partes.

## Como as regras foram testadas

Em dezembro de 2026, as regras de tempestade severa, vento e chuva foram aplicadas às previsões arquivadas pelo Open-Meteo (Historical Forecast API) em 12 dias de temporal noticiados e em um ano inteiro (1º de dezembro de 2025 a 28 de novembro de 2026) em duas cidades.

| | Serra Gaúcha | Porto Alegre |
|---|---|---|
| Temporais testados | 7 (Vale Real, Flores da Cunha, Caxias do Sul, Nova Prata, Garibaldi e outra cidade da Serra Gaúcha) | 5 (Porto Alegre e Eldorado do Sul) |
| Em alerta ou severo por alguma regra | 7 de 7 | 4 de 5 |
| Em alerta ou severo só pela regra de tempestade severa | 6 de 7 | 3 de 5 |
| Dias do ano em alerta ou severo (cidade de referência) | 55 em Caxias do Sul | 37 em Porto Alegre |
| Dias do ano em severo | 5 | 5 |

- **Porto Alegre:** os três temporais que a regra de tempestade pegou ficaram na mesma faixa do índice que os da Serra (1.111 a 1.838, contra 1.049 a 1.580), e o limite de alerta marcou quase a mesma quantidade de dias no ano (22, contra 27). Por isso os limites são os mesmos nas duas regiões. O vendaval de 8 de maio de 2026 não foi visto pela regra de tempestade, mas foi pego pelo risco de vento (68 km/h). O temporal de 21 de setembro de 2026, com rajada medida de 106 km/h, deu o maior índice de todos os testes e saiu como severo.
- **O que passou sem aviso:** o granizo de Eldorado do Sul na madrugada de 11 de julho de 2026, muito localizado. Nenhuma das três regras marcou.
- **Os dias em alerta vêm em blocos:** agrupando os dias seguidos, são cerca de 25 episódios por ano em cada cidade, perto de 2 por mês, num ano de El Niño forte. Vários coincidem com temporais noticiados; não há um registro completo para contar os alarmes falsos.
- **Ressalvas:** o arquivo guarda a previsão mais recente de cada momento, então o teste é otimista quanto à antecedência; os limites foram escolhidos olhando para parte desses mesmos casos; queda de pressão e nevoeiro não foram testados.

### Qual modelo acerta mais (dezembro de 2026)

Ao teste acima foram somados 4 temporais em **Chapecó**, no oeste catarinense (microexplosão em 19 de abril de 2025, granizo em 25 de maio de 2026, vendaval de 101,9 km/h em 8 de outubro de 2026 e tornado de 4 de novembro de 2026). Cada modelo sozinho e várias formas de juntar os modelos foram comparados. "Acerto" é o temporal aparecer em alerta ou severo. Os dias de alarme contam o ano em Caxias do Sul, Porto Alegre e Chapecó somados.

| | Temporais na véspera (de 16) | Dias de alarme no ano | 3 dias antes (de 12) | 2 dias antes (de 12) | Véspera (de 12) |
|---|---|---|---|---|---|
| Só ECMWF | 11 | 151 | 10 | 11 | 9 |
| Só GFS | 11 | 125 | 8 | 9 | 7 |
| Só ICON | 9 | 91 | 7 | 8 | 7 |
| Só GEM | 8 | 154 | 4 | 6 | 5 |
| Só UKMO | 12 | 185 | 8 | 8 | 9 |
| **2 de 5 (regra do painel)** | **13** | **163** | **8** | **9** | **8** |
| 3 de 5 | 7 | 100 | 5 | 8 | 8 |
| ECMWF e GFS juntos | 5 | 60 | 5 | 9 | 5 |
| ECMWF sozinho ou 2 de 5 | 14 | 209 | 10 | 11 | 10 |

As colunas de antecedência usam as rodadas guardadas pelo Open-Meteo (Single Runs API, desde abril de 2026), feitas 3 dias antes, 2 dias antes e na véspera, às 12 UTC. Conclusões: a regra dos 2 modelos é a melhor na véspera; com antecedência, o ECMWF se destaca. A diferença é de 2 temporais em 12: aponta uma tendência, não prova.

### Um ano de medições em aeroportos

As previsões arquivadas de dezembro de 2025 a novembro de 2026 foram comparadas com os boletins (METAR) dos aeroportos de Porto Alegre, Caxias do Sul, Chapecó, Canoas e Florianópolis: 1.725 dias.

- **Rajada:** com atenção a partir de 40 km/h, 765 dias tinham algum risco; com 50 km/h, 537. Dos 39 dias com 60 km/h ou mais medidos, só 2 dependiam do limite de 40. Por isso o painel usa 50, e o INMET, 40.
- **Raios:** a regra detectou 53% dos dias de trovoada; 34% dos dias marcados não tiveram trovoada no aeroporto.
- **Tempestade severa:** em 83% dos dias marcados não houve tempo forte no aeroporto. O número exagera o erro, porque o aeroporto é um ponto e a regra vale para a região. Exigir 3 modelos quase não muda isso (82%) e reduz a detecção de 54% para 34%.
- **Granizo:** o código "trovoada com granizo" de 2 ou mais modelos apareceu em poucos dias e pegou 14% dos dias de tempo forte. Por isso aparece só como indício, sem nível.
- **Destaque "Pode ter granizo":** aparece no alto da página, na lista dos dias, no painel do dia e no desenho dos ingredientes quando há pelo menos um destes sinais: tempestade em alerta ou severo, 2 ou mais modelos com trovoada e granizo, aviso laranja ou vermelho do INMET que cite granizo (o amarelo de tempestade também cita, mas não conta), ou alerta da Defesa Civil que cite granizo. Diz sempre de onde vem o sinal, não tem nível nem cor de alerta e não muda o nível de risco. Sem sinal, a página não diz que o granizo está descartado.
- **Ressalva:** o arquivo usa a previsão mais recente, então o resultado é otimista quanto à antecedência.

### O vermelho no passado

Os dias em que a regra do painel ou o ECMWF deram severo (de dezembro de 2025 a novembro de 2026 com a previsão da véspera, e de abril a novembro de 2026 com a rodada feita 2 dias antes) foram conferidos em notícias e boletins da Defesa Civil. Contou como acerto um temporal com estrago na cidade ou em municípios vizinhos, até uns 50 km, no dia ou na noite seguinte.

| | Dias em vermelho | Temporal perto | No dia vizinho | Nada encontrado |
|---|---|---|---|---|
| Serra (Caxias do Sul) | 13 | 11 | 1 | 1 |
| Chapecó | 31 | 18 | 3 | 10 |
| Porto Alegre | 16 | 6 | 2 | 8 |

De cada 10 dias em vermelho, cerca de 6 tiveram temporal com estrago por perto. Em Porto Alegre, vários dias em vermelho tiveram temporal forte em outra parte do estado, o que mostra que o severo vale para a região. "Nada encontrado" não prova que nada aconteceu: granizo na zona rural muitas vezes não vira notícia.

### Comparação com o aviso do INMET

Nos 16 temporais, o INMET tinha aviso vermelho em 9, laranja em 4, e em 3 não foi encontrado aviso nas notícias (entre eles o granizo de Eldorado do Sul, que nenhum modelo previu). Os 4 temporais em que o painel deu severo na véspera também tinham aviso vermelho do INMET. O feed do INMET mostra só cerca de 11 dias, mas os avisos antigos continuam abertos pelo número (`https://apiprevmet3.inmet.gov.br/avisos/rss/NÚMERO`). Com eles, painel e INMET foram comparados por um ano (dezembro de 2025 a novembro de 2026) com os boletins de 5 aeroportos do Sul: 1.687 dias somados.

| Em laranja (alerta) ou mais | Dias por ano | Rajada de 60 km/h ou mais (39 dias) | Tempestade forte (83 dias) | Dias avisados com trovoada |
|---|---|---|---|---|
| INMET, avisos até a véspera | 65 | 25 | 53 | 53% |
| Painel, previsão mais recente | 36 | 26 | 29 | 56% |
| Os dois | 19 | 17 | 18 | 64% |
| Painel laranja, INMET amarelo | 13 | 9 | 10 | 51% |
| Painel laranja, INMET sem aviso | 4 | 0 | 1 | 29% |

Contam só os avisos e níveis de tempestade ou vento; os que são apenas de chuva acumulada ficam fora.

- **Vento forte:** empate em acertos, com menos dias de alarme no painel. O painel leva alguma vantagem, por usar a previsão mais recente.
- **Tempestade forte:** o INMET avisa mais.
- **Painel sozinho:** só perde força quando o INMET não tem aviso nenhum. Com o INMET no amarelo, houve vento forte em 15% dos dias, perto dos 19% de quando os dois estão em laranja. Por isso só o primeiro caso deixa a etiqueta vazada.
- **Granizo:** só 1 dia registrado nos aeroportos em um ano; não dá para dizer quem acerta mais.

De 19 a 29 de dezembro de 2026, em 8 aeroportos do Sul (88 dias somados), os dois foram comparados com o que foi medido:

| | Dias | Com trovoada | Com rajada de 60 km/h ou mais (7 no total) |
|---|---|---|---|
| INMET laranja ou mais | 36 | 22 | 6 |
| Painel alerta ou mais | 39 | 19 | 7 |
| Os dois | 23 | 16 | 6 |
| Painel alerta ou mais, INMET amarelo | 12 | 3 | 1 |

Quando os dois concordam, o sinal é bem mais forte. São poucos dias, todos do mesmo período de temporais, e a previsão usada é a mais recente: indica uma tendência, não prova. A tabela usa os limites de vento antigos, mas a mudança de 40 para 50 não altera a linha de alerta.

## Limites honestos

- Os modelos globais têm resolução de 9 a 25 km. Eles não "veem" uma célula de tempestade isolada nem o efeito exato do relevo. Para o que está acontecendo **agora**, use radar (RainViewer, Windy).
- Ambiente favorável a tornado não quer dizer que haverá tornado. Serve como sinal para ficar de olho.
- Dias passados mostram o que os modelos simularam, não o que foi medido.
- **Não substitui a Defesa Civil nem o INMET.**
- **Raios:** não há previsão de raios aberta para o Brasil. "Raios e trovoada" vem de um código calculado pelo Open-Meteo, diferente em cada modelo; a hora exata erra com frequência.
- **Tempestade severa:** limites ajustados com 12 temporais da Serra Gaúcha e de Porto Alegre e conferidos com mais 4 em Chapecó. O resultado muda de região para região; fora do Sul, não foi testado. Indica dias favoráveis, não onde nem quando a tempestade passa.
- **Vento em tempestades:** os modelos não enxergam a rajada que desce de uma tempestade. Nos testes, previam de 46 a 64 km/h em dias com rajadas medidas de 85 a 106 km/h, e em um ano inteiro o vento nunca chegou ao nível severo (100 km/h), embora rajadas assim tenham ocorrido. Quando há risco de tempestade severa, o painel avisa que as rajadas podem passar bastante do previsto.
- **Inteligência artificial (AIFS, AIGFS, WeatherNext 2 e WeatherNext 3):** dados originais de 6 em 6 horas, menos o WeatherNext 3, que é de hora em hora; servem para comparar os dias, não as horas. Não entram nos níveis de risco.
- **Sol e lua na sua casa:** as posições foram comparadas com as fórmulas da [calculadora solar da NOAA](https://gml.noaa.gov/grad/solcalc/) em 5.856 instantes e 4 cidades: diferença máxima de 0,015 grau. As horas de sol supõem céu aberto e horizonte livre; morros, prédios e árvores em volta não entram na conta. Na câmera, o erro depende da bússola do aparelho, que perto de metais e ímãs pode passar de 10 graus. O rastreamento foi testado com movimentos simulados de iPhone e Android.
- **Antecedência:** do quarto dia em diante, a previsão é tendência.

A página mostra esses limites no rodapé, em "Limites deste painel: onde ele costuma errar".

## Créditos

Dados de previsão, qualidade do ar e índice UV: [Open-Meteo](https://open-meteo.com) (licença CC BY 4.0), incluindo o WeatherNext 2 (64 cenários) e o WeatherNext 3 (média e percentis) do Google DeepMind, com dados do CAMS/Copernicus para o ar, que reúne os modelos do ECMWF, NOAA (GFS), DWD (ICON), Environment Canada (GEM) e Met Office (UKMO), além do AIFS (ECMWF) e do AIGFS (NOAA, a partir do GraphCast do Google DeepMind). Radar: [RainViewer](https://www.rainviewer.com/). Satélite: GOES, da NOAA, pela [NASA GIBS](https://earthdata.nasa.gov/gibs). Mapa: [OpenFreeMap](https://openfreemap.org/), © OpenMapTiles, © [OpenStreetMap](https://www.openstreetmap.org/copyright). Alertas: Defesa Civil.
- Boletins dos aeroportos (METAR): [Iowa Environmental Mesonet](https://mesonet.agron.iastate.edu/), Universidade Estadual de Iowa.
