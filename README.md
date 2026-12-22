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

### Atalho na tela inicial do celular

- **iPhone (Safari):** botão Compartilhar → "Adicionar à Tela de Início".
- **Android (Chrome):** menu ⋮ → "Instalar app" ou "Adicionar à tela inicial".

Pelo atalho, o painel abre em tela cheia, como um app.

## Como o painel lê os modelos

O nível do topo da faixa é o **aviso oficial do INMET**. Abaixo dele, o painel compara **5 modelos globais**: ECMWF, GFS, ICON, GEM e UKMO, com a mesma regra em toda a página.

- **Riscos** (vento, chuva, tempestade, queda de pressão): o valor é o maior que **pelo menos 2 modelos** atingem **na mesma hora** (chuva acumulada, raios e tempestade severa têm regra própria, descrita abaixo). Um modelo sozinho, exagerando para cima ou para baixo, não muda o número nem o nível.
- **Condições gerais** (temperatura, pressão, Comparar dias): o valor é a **mediana** dos modelos, tirando o modelo que destoar muito dos outros.
- **Tempestade severa:** usa um índice, a raiz de (2 × instabilidade CAPE) multiplicada pelo vento em altura, e só conta quando o modelo também forma pancada (chuva convectiva) ou trovoada perto daquela hora. Vale quando pelo menos 2 modelos concordam com até 3 horas de diferença. Quando o ambiente é favorável mas os modelos não formam pancadas, aparece só uma nota no dia, sem nível de risco. Os limites (700, 1.000 e 1.500) foram escolhidos em dezembro de 2026 comparando as previsões arquivadas de 7 temporais na Serra Gaúcha e de um ano em Caxias do Sul: a regra antiga (instabilidade de 1.000 J/kg e vento em altura de 15 m/s juntos) deixava passar os temporais com pouca instabilidade e muito vento em altura, comuns no Sul. Depois os mesmos limites foram conferidos com 5 temporais e um ano em Porto Alegre, e serviram sem ajuste (veja "Como as regras foram testadas"). São só 12 casos: é um ajuste inicial, não uma validação. **Por que basta uma pancada fraca:** em dezembro de 2026 foi testado um gatilho mais exigente (trovoada ou pancada de 1, 2 ou 3 mm em 1 hora para alerta e severo). Ele reduziu poucos dias por ano e fez o painel perder temporais reais, sobretudo de granizo, porque nesses dias os modelos costumavam mostrar chuva fraca. Os dias de severo que ele cortaria em Porto Alegre também foram de tempestade com aviso oficial no estado. Por isso o gatilho continua sendo qualquer pancada ou trovoada.
- **Sinal antecipado do ECMWF:** quando o ECMWF, sozinho, mostra **severo** (tempestade, vento ou chuva) num dia em que a regra dos 2 modelos ainda não chega a severo, o dia ganha uma etiqueta pontilhada "ECMWF severo", e o resumo de riscos lista esse dia à parte. Não muda o nível do painel. Existe porque, nos testes de dezembro de 2026, o ECMWF foi o modelo que mais avisou com antecedência (veja "Como as regras foram testadas"). É raro: com a rodada feita 2 dias antes, de abril a novembro de 2026, apareceu em 1 dia em Caxias do Sul, 3 em Porto Alegre e 7 em Chapecó.
- **Severo vale para a região, não para a rua:** quer dizer que temporais fortes são prováveis por perto. Eles podem cair a algumas dezenas de quilômetros do ponto escolhido.
- **Raios e trovoada:** o Open-Meteo não traz previsão de raios para o Brasil; o que existe é um código de "trovoada" que ele calcula a partir de chuva, nuvens e instabilidade, com receita diferente em cada modelo. Por isso conta quando 2 modelos indicam trovoada com até 3 horas de diferença, e o ícone do dia segue a mesma regra.
- **Chuva acumulada:** o acordo é sobre a quantidade (2 modelos com o mesmo acumulado em 24 horas seguidas, em períodos que se cruzam), e o risco cobre as horas em que algum desses modelos tem chuva, do começo ao fim do episódio. Antes, o risco usava a soma das 24 horas anteriores e continuava aparecendo depois de a chuva parar.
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

Na matriz, cada linha de modelo mostra um **ponto** quando aquele modelo prevê o fenômeno, mas ainda abaixo do limite (chuva a partir de 0,2 mm na hora, rajada a partir de 30 km/h, instabilidade a partir de 500 J/kg, queda de pressão a partir de 4 hPa). A célula fica **cheia na cor do nível** quando passa do limite. Na linha **"quantos"**, a altura é o número de modelos que preveem o fenômeno ou já estão em risco naquela hora. Nas abas de raios e nevoeiro, a célula é preenchida na cor do fenômeno, violeta ou cinza-azulado.

Níveis: **sem risco**, **atenção**, **alerta** e **severo**.

| Categoria | Atenção | Alerta | Severo |
|---|---|---|---|
| Rajada (km/h) | 40 | 60 | 100 |
| Chuva em 1 hora (mm) | 20 | 30 | 60 |
| Chuva em 24 horas (mm) | 30 | 50 | 100 |
| Queda de pressão em 24 horas (hPa), com a pressão em 1.012 hPa ou menos | 8 | 12 | 18 |
| Tempestade severa (índice: raiz de 2 × CAPE, vezes vento em altura, com pancadas previstas) | 700 | 1.000 | 1.500 |
| Trovoada prevista (2 ou mais modelos com até 3 horas de diferença) | sim | — | — |

Vento e chuva seguem os mesmos degraus dos avisos do INMET (amarelo = perigo potencial, laranja = perigo, vermelho = grande perigo). Para 24 horas, o INMET fala em "até 50 mm" no amarelo; aqui a atenção começa em 30 mm. A queda de pressão só vira risco quando a pressão já está abaixo do normal (1.012 hPa ou menos): uma queda a partir de pressão alta, como a de um anticiclone indo embora, é só mudança de tempo. Os limites podem ser editados no bloco `CFG`, no início do `<script>` do `index.html`.

## O que tem na página

A página tem quatro partes, de cima para baixo.

**1. Para todo mundo**
- **Céu do título com o tempo de agora:** sol, nuvens, chuva, noite estrelada e relâmpagos só quando há trovoada prevista, com a temperatura e a condição no canto.
- **Faixa do topo:** o **aviso oficial do INMET** para o ponto (perigo potencial, perigo ou grande perigo), com tipo e horário, e uma linha com o que os modelos mostram. Se o INMET não puder ser consultado, vale o nível dos modelos, com aviso.
- **Hoje:** a temperatura de agora em destaque, com a mínima e a máxima do dia na barra e a sensação térmica quando ela difere mais de 3 °C; chuva, com o total do dia (o mesmo número da lista dos 10 dias e do dia aberto: o valor do meio entre os totais dos 5 modelos), a chance e as horas com chuva prevista por 2 ou mais modelos; vento em bússola, com a hora e a direção da rajada mais forte; arco do sol com nascer e pôr; e a **janela de sol**: as horas seguidas com sol e sem chuva em que pelo menos 2 modelos concordam, sempre entre o nascer e o pôr do sol calculados para o lugar, numa faixa das 06:00 às 21:00, com três indicadores para esse período:
  - **índice UV:** força do sol na pele, na escala da Organização Mundial da Saúde (baixo, moderado, alto, muito alto e extremo). Vem do CAMS, o serviço de atmosfera do Copernicus; se ele faltar, vem do modelo GFS;
  - **evaporação:** quanto o ar seca o que está molhado, juntando o déficit de vapor e o vento (baixo, moderado ou alto);
  - **conforto:** pelo ponto de orvalho, que não muda ao longo do dia como a umidade (ar seco, agradável, úmido ou abafado).
- **De onde vem o vento (botão no cartão do vento, marcado "no celular, com a bússola"):** abre uma tela com a frase "O vento vem do sul-sudoeste e vai para o norte-nordeste", a velocidade de agora e as rajadas, e uma rosa dos ventos com uma seta grande e riscos animados indo de "vem daqui" para "vai para lá". No celular, segurando deitado, a rosa gira com a bússola para ficar igual ao chão em volta; quando o topo do celular aponta para onde o vento vem, aparece "Você está de frente para o vento" (no Android, o celular também vibra). Embaixo, a direção e a força nas próximas horas. A bússola aponta para o norte magnético, que no Brasil fica de 13° a 23° a oeste do norte verdadeiro; a diferença é corrigida pelo modelo magnético oficial WMM2025. Sem bússola (computador), a rosa fica parada com o norte para cima. Não usa câmera nem baixa nada.
- **Sol e lua na sua casa (botão no cartão do sol):** abre em tela cheia uma cúpula 3D com a casa no centro e o céu do lugar escolhido em volta, na hora que você quiser. Quando há superlua ou eclipse nos próximos 50 dias, o cartão do sol avisa.
  - **Que lado pega sol:** você diz para onde a frente da casa olha (tocando na direção ou, no celular, marcando com a bússola na porta). A página mostra de que horas a que horas o sol bate na frente, nos fundos e nos dois lados, no dia mostrado, e compara com junho e dezembro. No desenho, luz e sombra seguem a posição real do sol.
  - **Faixa do dia:** arraste para mudar a hora. "Passar o dia" mostra as 24 horas em sequência; "Verão e inverno" desenha os caminhos do sol em 21 de junho e 21 de dezembro. À noite aparecem estrelas de catálogo, a Via Láctea, os planetas visíveis e três constelações (Cruzeiro do Sul, Órion e Escorpião) no lugar certo.
  - **Achar no céu com a câmera:** no celular, uma seta indica para onde virar até o sol ou a lua aparecer na tela, com o caminho do dia e as horas. Mudando a hora, dá para ver onde eles vão estar. O giroscópio conduz o movimento e a bússola só acerta o norte, devagar, para a imagem não se perder quando o celular passa da vertical ou chega perto de um ímã; vale para iPhone e Android. Se ficar um pouco fora do lugar, arraste a tela para os lados. No computador, arraste para olhar em volta. **Nunca olhe direto para o sol.**
  - **A lua:** o desenho mostra a fase, a inclinação e a face como aparecem do lugar escolhido, com nascer, pôr e distância.
  - **Próximos fenômenos vistos daqui:** superluas, eclipses do sol e da lua visíveis no lugar (com a parte coberta e os horários), lua ao lado de Vênus e de Júpiter, começo das estações, sol a pino (entre os trópicos) e quatro chuvas de meteoros. Cada um abre na cúpula, no dia e na hora. Dentro dos 10 dias do painel, aparece também a previsão de nuvens. Superlua, aqui, é a lua cheia que está a pelo menos 90% do caminho entre o ponto mais distante e o mais próximo daquela órbita.
- **Qualidade do ar:** o índice de agora (escala dos Estados Unidos, de 0 a 500) em palavras e cor, de "boa" a "perigosa", o poluente que mais pesa, e uma faixa com as próximas 24 horas. Vem do CAMS, em quadrados de cerca de 45 km: é previsão de modelo, não medição de estação. Fumaça de queimadas aparece como partículas finas.

**2. Riscos nos próximos 10 dias**

Um resumo curto, em ordem de data:
- **Próximo risco:** o que é, o nível, o dia e o horário, o pico (rajada, chuva em 24 horas, instabilidade…) e quantos modelos concordam. Tocar abre o dia.
- **Nos próximos dias:** cada risco com os dias em que aparece, por exemplo "raios hoje e amanhã" ou "nevoeiro 7 dias, de amanhã a sexta-feira". Tocar no nome de um dia abre aquele dia, na aba daquele risco.
- **Sinal antecipado do ECMWF:** os dias em que só o ECMWF mostra severo, numa linha própria (descrito acima).
- **Sinais isolados:** o que só um modelo prevê fica à parte, numa linha discreta, porque não conta como risco.

O detalhe de cada risco fica dentro do seu dia, na lista de 10 dias. Depois de 3 dias, as etiquetas ficam tracejadas: valem como **tendência**, porque os modelos erram mais.

**3. Próximos 10 dias**

Uma linha por dia: ícone, chance de chuva, mínima, curva da temperatura ao longo do dia e máxima. Embaixo da curva, uma faixa amarela marca as horas de sol. Embaixo do nome do dia aparece a chuva prevista. Nos dias com risco, uma segunda linha traz uma etiqueta para cada risco com acordo de 2 ou mais modelos, com o nível e o horário, por exemplo "Chuva · alerta · 16:00 → 23:00". Tocar na etiqueta abre o dia já na aba daquele risco. Uma etiqueta pontilhada **"ECMWF severo"** marca o sinal antecipado do ECMWF; dentro do dia, uma linha explica o que ele mostra e a partir de que hora.

**Tocar num dia abre o dia ali mesmo**, com uma aba para cada assunto: **temperatura, chuva, vento, tempestade severa, raios e trovoada, queda de pressão e nevoeiro**. De depois de amanhã em diante, o dia aberto também mostra o quadro **Confiança da previsão** (descrito acima). Cada aba mostra, sempre na mesma ordem:
- quando, por quanto tempo, quantos modelos concordam e um número do dia (chuva total, rajada máxima, menor visibilidade…);
- a **matriz** daquele dia: uma linha por modelo e uma coluna por hora, com a linha do INMET no topo e a linha "quantos" embaixo. Os períodos com acordo ficam contornados, e ao passar o dedo ou o mouse um cursor mostra a hora. Embaixo vem uma explicação em linguagem simples. Na aba temperatura, no lugar da matriz, aparece a faixa de mínima a máxima de cada modelo, com o que destoa em rosa;
- o **hora a hora** do dia (curva, ou colunas na chuva), com a opção de ver a linha de cada modelo, e o **detalhe da hora** escolhida (no vento, de que lado ele vem);
- na aba tempestade severa, uma frase **"Como ler"** (um nível alto quer dizer que o ambiente favorece granizo e vendaval se as pancadas crescerem, não que os modelos desenham uma tempestade forte), o gráfico de **ingredientes** (instabilidade e vento em altura) e dois sinais que dizem se o risco é firme ou frágil, sem mudar o nível:
  - **jato de baixos níveis:** vento de 43 km/h ou mais a cerca de 1,5 km de altura, vindo do norte. É o combustível das grandes tempestades do Sul do Brasil e **reforça** o sinal;
  - **inibição (CIN):** a "tampa" de ar que pode impedir a tempestade de nascer. Forte (100 J/kg ou mais), ela **segura** o sinal. Só o GFS e o UKMO fornecem esse dado.
- nas abas temperatura, chuva e queda de pressão, uma linha **IA** tracejada, logo abaixo dos 5 modelos, mostra o que prevê o AIGFS (a inteligência artificial da NOAA). É uma segunda opinião e não entra na conta.

A aba **queda de pressão** mostra quanto a pressão do ar cai em 24 horas. Queda pequena costuma ser só mudança de tempo, como uma frente fria; só uma queda forte pode indicar ciclone. Por isso o nome não fala em ciclone.

A aba **nevoeiro** considera nevoeiro ou cerração quando o modelo prevê o código de nevoeiro, visibilidade abaixo de 1 km, ou ar saturado (umidade de 97% ou mais) com vento fraco. É um aviso para quem vai pegar a estrada e não muda o nível de risco do painel.

O botão **Ver na mesa** monta os 10 dias como um cenário 3D em estilo de jogo: uma ilha com um termômetro de desenho animado por dia. O líquido vai da mínima (anel branco) à máxima, com uma cor forte a cada 3 graus, o número da máxima aparece numa etiqueta colorida acima de cada termômetro e, flutuando sobre cada termômetro, o tempo do dia em 3D (sol, nuvem, chuva, raio ou neblina). No celular, dá para colocar esse objeto em cima de uma mesa com a câmera (realidade aumentada): no iPhone abre o visualizador da Apple, no Android a câmera do Chrome. No computador, dá para girar e aproximar. Usa o [model-viewer](https://modelviewer.dev), do Google, que é baixado em segundo plano quando os 10 dias aparecem na tela (menos no modo de economia de dados), para a janela abrir rápido.

Ao abrir a página, já vem aberto o dia do risco mais grave das próximas 72 horas; se não houver risco, abre hoje.

**4. Contexto e referência**
- **Neste dia, desde 1940:** como costuma ser a data no lugar escolhido, com dados da **reanálise ERA5**, ou seja, o que aconteceu, e não previsão. Mostra a máxima de cada ano, a normal de 1991 a 2020, recordes e tendência. Carrega depois do resto. O histórico completo é um pedido pesado para o Open-Meteo (vale uns 1.300 pedidos comuns no limite gratuito), então ele é baixado uma vez e guardado compactado no navegador por 7 dias; a Espiral do clima usa essa mesma cópia e abre sem baixar de novo. Se o Open-Meteo recusar por limite de consultas, a página diz isso e a Espiral mostra um botão para tentar de novo.
- **Espiral do clima (botão "Ver todos os anos"):** abre em tela cheia uma torre em 3D com todos os dias desde 1940 no lugar escolhido. Cada volta é um ano, de baixo para cima, e cada quadradinho é um dia. Três modos:
  - **Temperatura:** a cor é a média do dia (entre a máxima e a mínima); o relevo segue a média de 15 dias, então os verões saltam para fora.
  - **Comparado ao normal:** azul quando o dia foi mais frio que o normal daquela data (1991 a 2020), vermelho quando foi mais quente; perto do normal fica apagado.
  - **Chuva:** quanto mais chuva, mais claro e mais saliente.
  - Uma linha de luz marca a data de hoje em todos os anos. Gire com o dedo ou o mouse; tocar num dia mostra a data completa, a máxima, a mínima, a chuva e a diferença para o normal. Embaixo, uma frase resume o modo (recordes, o quanto os últimos 10 anos esquentaram em relação a 1961 a 1990, o ano mais chuvoso e o mais seco).
  - Usa o mesmo histórico ERA5 guardado no navegador e só é montada quando aberta; ao fechar, tudo é desmontado para não pesar na página.
- **Comparar dias:** ontem, hoje e amanhã em 3D, hora a hora, e em barras com a diferença entre os dias. No celular, a cena 3D muda de proporção (mais alta e menos comprida) para encher o quadro.
- **Os 5 modelos:** origem, tamanho do quadrado e última rodada de cada um, o que cada um prevê em réguas visuais (com a tabela recolhida) o cartão **"E o INMET?"**, sobre o modelo COSMO que o INMET roda, e o cartão **"E a inteligência artificial?"**, que explica o **AIGFS** (modelo de IA da NOAA, feito a partir do GraphCast do Google DeepMind) e resume em uma frase como ele difere dos 5 modelos nos próximos dias. Se o AIGFS não responder, o painel tenta o GraphCast experimental. A comparação dia a dia fica dentro de cada dia, na linha IA. O cartão também leva ao **Weather Lab** do Google, que é experimental e pede login.
- **Termos explicados** e **links úteis** (radar, raios ao vivo, satélite, avisos oficiais). Inclui o **Google Flood Hub**, aberto no lugar escolhido, com cheias de rios grandes previstas até 7 dias por inteligência artificial (não cobre enxurrada nem deslizamento e não é aviso oficial), e o **Cemaden**, fonte oficial de alertas de enxurrada, inundação e deslizamento.

## Privacidade

- Não há servidor, conta nem rastreamento. A página só busca previsões no Open-Meteo e nomes de cidades na busca.
- **Câmera e sensores** (em "Sol e lua na sua casa" e "De onde vem o vento"): são usados só na hora e dentro do aparelho; nenhuma imagem é gravada nem enviada. A direção da frente da casa fica guardada só no navegador.
- **Meus lugares** ficam guardados apenas no navegador em que você salvou (localStorage). Em outro aparelho ou navegador, salve de novo.
- **Sem inteligência artificial rodando:** a IA ajudou a escrever o código, mas a página em funcionamento não consulta nenhuma IA. A previsão do AIGFS, que é um modelo de IA, chega pronta pelo Open-Meteo, como a dos outros modelos. Todos os números e textos saem de regras fixas em JavaScript, sempre com o mesmo resultado para os mesmos dados.

## Arquivos

| Arquivo | Para que serve |
|---|---|
| `index.html` | O painel inteiro (HTML, CSS e JavaScript num arquivo só). |
| `manifest.webmanifest` | Nome, ícone e cores usados quando o painel é instalado na tela inicial. |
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

As colunas de antecedência usam as rodadas guardadas pelo Open-Meteo (Single Runs API, desde abril de 2026), feitas 3 dias antes, 2 dias antes e na véspera, às 12 UTC. Conclusões: a regra dos 2 modelos é a melhor na véspera; com antecedência, o ECMWF se destaca, e por isso ganhou o sinal antecipado em vez de mudar a regra. A diferença é de 2 temporais em 12: aponta uma tendência, não prova.

### O vermelho no passado

Os dias em que a regra do painel ou o ECMWF deram severo (de dezembro de 2025 a novembro de 2026 com a previsão da véspera, e de abril a novembro de 2026 com a rodada feita 2 dias antes) foram conferidos em notícias e boletins da Defesa Civil. Contou como acerto um temporal com estrago na cidade ou em municípios vizinhos, até uns 50 km, no dia ou na noite seguinte.

| | Dias em vermelho | Temporal perto | No dia vizinho | Nada encontrado |
|---|---|---|---|---|
| Serra (Caxias do Sul) | 13 | 11 | 1 | 1 |
| Chapecó | 31 | 18 | 3 | 10 |
| Porto Alegre | 16 | 6 | 2 | 8 |

De cada 10 dias em vermelho, cerca de 6 tiveram temporal com estrago por perto. Em Porto Alegre, vários dias em vermelho tiveram temporal forte em outra parte do estado, o que mostra que o severo vale para a região. "Nada encontrado" não prova que nada aconteceu: granizo na zona rural muitas vezes não vira notícia.

### Comparação com o aviso do INMET

Nos 16 temporais, o INMET tinha aviso vermelho em 9, laranja em 4, e em 3 não foi encontrado aviso nas notícias (entre eles o granizo de Eldorado do Sul, que nenhum modelo previu). Os 4 temporais em que o painel deu severo na véspera também tinham aviso vermelho do INMET. Não há um arquivo público dos avisos antigos, então não foi possível contar quantas vezes os dois ficaram vermelhos sem temporal.

## Limites honestos

- Os modelos globais têm resolução de 9 a 25 km. Eles não "veem" uma célula de tempestade isolada nem o efeito exato do relevo. Para o que está acontecendo **agora**, use radar (RainViewer, Windy).
- Ambiente favorável a tornado não quer dizer que haverá tornado. Serve como sinal para ficar de olho.
- Dias passados mostram o que os modelos simularam, não o que foi medido.
- **Não substitui a Defesa Civil nem o INMET.**
- **Raios:** não há previsão de raios aberta para o Brasil. "Raios e trovoada" vem de um código calculado pelo Open-Meteo, diferente em cada modelo; a hora exata erra com frequência.
- **Tempestade severa:** limites ajustados com 12 temporais da Serra Gaúcha e de Porto Alegre e conferidos com mais 4 em Chapecó. O resultado muda de região para região; fora do Sul, não foi testado. Indica dias favoráveis, não onde nem quando a tempestade passa.
- **Vento em tempestades:** os modelos não enxergam a rajada que desce de uma tempestade. Nos testes, previam de 46 a 64 km/h em dias com rajadas medidas de 85 a 106 km/h, e em um ano inteiro o vento nunca chegou ao nível severo (100 km/h), embora rajadas assim tenham ocorrido. Quando há risco de tempestade severa, o painel avisa que as rajadas podem passar bastante do previsto.
- **Inteligência artificial (AIGFS e WeatherNext 2):** dados de 6 em 6 horas. A chuva do AIGFS é desenhada em blocos de 6 horas, porque só o total do período é conhecido; a temperatura mínima da linha IA aparece com "≈", porque não há amostra na hora mais fria. Nenhum dos dois entra nos níveis de risco.
- **Sol e lua na sua casa:** as posições foram comparadas com as fórmulas da [calculadora solar da NOAA](https://gml.noaa.gov/grad/solcalc/) em 5.856 instantes e 4 cidades: diferença máxima de 0,015 grau. As horas de sol supõem céu aberto e horizonte livre; morros, prédios e árvores em volta não entram na conta. Na câmera, o erro depende da bússola do aparelho, que perto de metais e ímãs pode passar de 10 graus. O rastreamento foi testado com movimentos simulados de iPhone e Android.
- **Antecedência:** do quarto dia em diante, a previsão é tendência.

A página mostra esses limites no rodapé, em "Limites deste painel: onde ele costuma errar".

## Créditos

Dados de previsão, qualidade do ar e índice UV: [Open-Meteo](https://open-meteo.com) (licença CC BY 4.0), incluindo o WeatherNext 2 do Google DeepMind (64 cenários), com dados do CAMS/Copernicus para o ar, que reúne os modelos do ECMWF, NOAA (GFS), DWD (ICON), Environment Canada (GEM) e Met Office (UKMO), além do AIGFS (NOAA, a partir do GraphCast do Google DeepMind).
