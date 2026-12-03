// Os pontos de amostragem não representam a posição de uma corrente.
const estudoCorrentes = 'https://revistas.ufpr.br/abequa/article/view/36775';
const planoRecife = 'https://parcerias.recife.pe.gov.br/wp-content/uploads/2025/04/2022_PGI_Plano-de-Gestao-Integrada-da-Orla-Maritima-do-Recife.pdf#page=76';
const estudoEnseada = 'https://repositorio.ufpe.br/bitstream/123456789/47049/1/DISSERTA%C3%87%C3%83O%20Davy%20Barbosa%20B%C3%A9rgamo.pdf#page=18';
const setoresMar = [
  ['Boa Viagem · Holiday','Há registro histórico de corrente neste setor. A posição é aproximada e pode variar.',planoRecife],
  ['Goiana a Olinda','Sem dados locais suficientes para marcar correntes na faixa de banho. A CPRH descreve um canal de maré na barra sul de Santa Cruz, junto à Coroa do Avião.','https://www2.cprh.pe.gov.br/wp-content/uploads/2016/12/ZATANE_Itamaraca_Zoneamento_Ambiental_e_Territorial_das_Atividades_Nauticas.pdf#page=35'],
  ['Pina','O estudo identificou correntes em duas depressões no arrecife. A posição na faixa de banho ainda precisa de conferência.',estudoCorrentes],
  ['Boa Viagem e Piedade','Há registros de correntes fixas e móveis. A posição de cada ocorrência precisa de conferência.',estudoCorrentes],
  ['Candeias e Barra de Jangada','Sem dados locais suficientes para marcar correntes. O estudo não identificou ocorrências nas imagens analisadas.',estudoCorrentes],
  ['Paiva e Ilha do Amor','Há registros históricos de canais móveis na arrebentação. A posição pode mudar.',estudoCorrentes],
  ['Itapuama e Pedra do Xaréu','Há registros de correntes fixas e móveis. Falta conferir onde alcançam a área de banho.',estudoCorrentes],
  ['Enseada dos Corais e Gaibu','Há registros históricos de correntes. Na Enseada, um estudo descreve uma abertura com cerca de 20 m de largura e 3 m de profundidade na maré alta. A posição exata da abertura está em revisão.',estudoEnseada],
  ['Cupe','Um experimento identificou um canal de retorno. As trajetórias da água variaram durante a campanha.','https://repositorio.ufpe.br/bitstream/123456789/29699/1/DISSERTA%C3%87%C3%83O%20Daniel%20Brandt%20Galv%C3%A3o.pdf'],
  ['Toquinho','Há descrição de canal entre a praia e o arrecife. A profundidade local e o traçado estão em revisão.',estudoEnseada],
  ['Sirinhaém a São José da Coroa Grande','Sem dados locais suficientes para marcar correntes. Há levantamento do estuário do rio Formoso, cuja cobertura na faixa de banho precisa de conferência.','https://repositorio.ufpe.br/jspui/bitstream/123456789/6255/1/arquivo3920_1.pdf#page=54'],
  ['Fernando de Noronha','Há sinalização distrital para correntes. Sem posição validada neste levantamento para desenhar o fluxo na faixa de banho.','https://www.noronha.pe.gov.br/requalificacao-altera-atuacao-de-guarda-vidas-nas-praias-de-fernando-de-noronha/'],
  ['Demais trechos','Sem dados locais suficientes. Consulte a sinalização na praia e o guarda-vidas.']
];

const areaHistoricaHoliday = {"type":"Polygon","coordinates":[[[-34.8949549,-8.1223295],[-34.8948635,-8.1223647],[-34.894781,-8.1224318],[-34.8947093,-8.1225291],[-34.8946502,-8.1226543],[-34.8946052,-8.1228042],[-34.8945753,-8.1229752],[-34.8945614,-8.123163],[-34.8945637,-8.123363],[-34.8945823,-8.1235704],[-34.8946165,-8.1237799],[-34.8946657,-8.1239865],[-34.8947285,-8.124185],[-34.8948035,-8.1243705],[-34.8948888,-8.1245386],[-34.8949823,-8.124685],[-34.8950816,-8.1248062],[-34.8951844,-8.1248991],[-34.8952882,-8.1249615],[-34.8953902,-8.1249918],[-34.8954882,-8.1249894],[-34.8955795,-8.1249541],[-34.8956621,-8.124887],[-34.8957338,-8.1247897],[-34.8957929,-8.1246646],[-34.8958379,-8.1245147],[-34.8958677,-8.1243437],[-34.8958816,-8.1241559],[-34.8958793,-8.1239558],[-34.8958608,-8.1237485],[-34.8958265,-8.123539],[-34.8957774,-8.1233324],[-34.8957145,-8.1231339],[-34.8956395,-8.1229483],[-34.8955543,-8.1227802],[-34.8954608,-8.1226338],[-34.8953614,-8.1225127],[-34.8952586,-8.1224197],[-34.8951549,-8.1223574],[-34.8950528,-8.122327],[-34.8949549,-8.1223295]]]};

