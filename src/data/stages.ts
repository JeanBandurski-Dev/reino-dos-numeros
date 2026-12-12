import type { Stage } from "../types";

export const stages: Stage[] = [
  {
    id: "village-01",
    regionId: "village",
    number: 1,
    title: "As maçãs do mago",
    npc: "Mago Arion",
    npcAvatar: "🧙",
    locationLabel: "Casa do Mago",
    skillId: "addition",
    subject: "Adição",
    explanation:
      "Na torre da vila, o Mago Arion prepara uma torta mágica. Quando juntamos dois grupos de frutas, descobrimos o total.",
    simpleExplanation: "Junte os dois grupos de maçãs para achar o total.",
    question: "Arion já tinha 3 maçãs na mesa e colheu mais 2 no pomar. Quantas maçãs ele tem agora?",
    simpleQuestion: "Havia 3 maçãs e chegaram mais 2. Quantas maçãs há no total?",
    options: [3, 6, 5, 4],
    answer: 5,
    hints: [
      "Comece pensando no primeiro grupo: 3 maçãs já estavam na mesa.",
      "Toque nas 3 maçãs da esquerda e continue contando as 2 maçãs da direita.",
      "Depois do 3 vêm o 4 e o 5. Então 3 + 2 = 5 maçãs."
    ],
    visual: {
      type: "addition",
      operator: "+",
      groups: [
        { icon: "🍎", label: "Na mesa", count: 3, tone: "primary" },
        { icon: "🍎", label: "Colhidas", count: 2, tone: "secondary" }
      ],
      summaryLabel: "Três maçãs na mesa somadas a duas maçãs colhidas."
    },
    xp: 30,
    coins: 10
  },
  {
    id: "village-02",
    regionId: "village",
    number: 2,
    title: "Os passarinhos do celeiro",
    npc: "Mago Arion",
    npcAvatar: "🧙",
    locationLabel: "Celeiro Norte",
    skillId: "counting",
    subject: "Contagem",
    explanation:
      "Todas as manhãs, os passarinhos cantam sobre o celeiro da vila. Contar um de cada vez nos ajuda a não perder nenhum.",
    simpleExplanation: "Conte cada passarinho apenas uma vez.",
    question: "Vários passarinhos pousaram perto do celeiro. Quantos passarinhos aparecem no desenho?",
    simpleQuestion: "Quantos passarinhos estão aqui?",
    options: [6, 5, 7, 4],
    answer: 6,
    hints: [
      "Siga uma ordem da esquerda para a direita para não contar o mesmo passarinho duas vezes.",
      "Toque em cada passarinho do desenho para marcar os que você já contou.",
      "Contando um a um temos: 1, 2, 3, 4, 5 e 6 passarinhos."
    ],
    visual: {
      type: "counting",
      groups: [
        { icon: "🐦", label: "No celeiro", count: 6, tone: "primary" }
      ],
      summaryLabel: "Grupo com seis passarinhos para contar."
    },
    xp: 30,
    coins: 10
  },
  {
    id: "village-03",
    regionId: "village",
    number: 3,
    title: "A cesta da padaria",
    npc: "Lina",
    npcAvatar: "👩‍🌾",
    locationLabel: "Casa de Lina",
    skillId: "addition",
    subject: "Adição",
    explanation:
      "Lina separa frutas frescas para os viajantes que chegam pela estrada de pedra. Vamos juntar as cestas dela!",
    simpleExplanation: "Some as peras antigas com as peras novas.",
    question: "Na cesta havia 4 peras douradas e Lina colocou mais 3. Quantas peras ficaram na cesta?",
    simpleQuestion: "Havia 4 peras e entraram mais 3. Quantas peras ficaram?",
    options: [6, 8, 4, 7],
    answer: 7,
    hints: [
      "Guarde o número 4 na cabeça e conte apenas as peras novas que entraram.",
      "Use o desenho: depois das 4 primeiras peras, conte mais 3.",
      "Partindo do 4, contamos 5, 6, 7. Ao todo são 7 peras."
    ],
    visual: {
      type: "addition",
      operator: "+",
      groups: [
        { icon: "🍐", label: "Na cesta", count: 4, tone: "primary" },
        { icon: "🍐", label: "Adicionadas", count: 3, tone: "secondary" }
      ],
      summaryLabel: "Quatro peras na cesta somadas a três peras adicionadas."
    },
    xp: 35,
    coins: 12
  },
  {
    id: "village-04",
    regionId: "village",
    number: 4,
    title: "Os doces da oficina",
    npc: "Borin",
    npcAvatar: "🧔",
    locationLabel: "Oficina",
    skillId: "subtraction",
    subject: "Subtração",
    explanation:
      "Na oficina de carpintaria, Borin dividiu alguns doces de mel durante a pausa. Quando retiramos uma parte, fazemos uma subtração.",
    simpleExplanation: "Conte quantos doces sobraram depois que 2 foram comidos.",
    question: "Havia 6 doces de mel na bandeja e Borin comeu 2. Quantos doces sobraram?",
    simpleQuestion: "De 6 doces, 2 foram comidos. Quantos restaram?",
    options: [8, 4, 3, 2],
    answer: 4,
    hints: [
      "Se os doces foram comidos, o total diminuiu. Não devemos somar!",
      "Observe os 2 doces riscados no desenho e conte somente os que ainda estão inteiros.",
      "Começamos com 6 e tiramos 2: voltamos 5, 4. Sobraram 4 doces."
    ],
    visual: {
      type: "subtraction",
      operator: "−",
      groups: [
        { icon: "🍯", label: "Doces de mel", count: 6, crossedOut: 2, tone: "primary" }
      ],
      summaryLabel: "Seis doces de mel com dois marcados como retirados, restando quatro."
    },
    xp: 35,
    coins: 12
  },
  {
    id: "village-05",
    regionId: "village",
    number: 5,
    title: "A ponte do riacho",
    npc: "Borin",
    npcAvatar: "🧔",
    locationLabel: "Ponte do Riacho",
    skillId: "addition",
    subject: "Desafio: adição",
    explanation:
      "O pequeno píer e a ponte perto do riacho precisam de novas tábuas firmes para os moradores atravessarem com segurança.",
    simpleExplanation: "Junte os dois montes de tábuas para consertar a ponte.",
    question: "Borin trouxe 5 tábuas de carvalho e você achou mais 4 na margem. Quantas tábuas há ao todo?",
    simpleQuestion: "5 tábuas com mais 4 tábuas formam quantas tábuas?",
    options: [8, 10, 9, 5],
    answer: 9,
    hints: [
      "Junte a pilha maior de 5 tábuas com a pilha menor de 4 tábuas.",
      "Toque nas tábuas do segundo grupo continuando a contagem depois do 5.",
      "5 + 4 = 9: depois de 5, contamos 6, 7, 8 e 9 tábuas."
    ],
    visual: {
      type: "addition",
      operator: "+",
      groups: [
        { icon: "🪵", label: "Pilha de Borin", count: 5, tone: "primary" },
        { icon: "🪵", label: "Encontradas", count: 4, tone: "secondary" }
      ],
      summaryLabel: "Cinco tábuas de Borin somadas a quatro tábuas encontradas."
    },
    xp: 60,
    coins: 25,
    isChallenge: true
  },
  {
    id: "village-06",
    regionId: "village",
    number: 6,
    title: "A água do poço",
    npc: "Mago Arion",
    npcAvatar: "🧙",
    locationLabel: "Poço de Pedra",
    skillId: "subtraction",
    subject: "Subtração",
    explanation:
      "Ao lado do poço de pedra, os moradores usam baldes para regar o trigo dourado da vila. Vamos descobrir o que sobrou.",
    simpleExplanation: "Retire 3 baldes de água dos 7 iniciais.",
    question: "O reservatório tinha 7 baldes de água e 3 foram usados no campo de trigo. Quantos baldes restaram?",
    simpleQuestion: "Havia 7 baldes e 3 foram usados. Quantos restaram?",
    options: [4, 10, 3, 5],
    answer: 4,
    hints: [
      "Pense: a água foi usada, então sobrou menos do que 7 baldes.",
      "Conte apenas os baldes que não estão riscados no desenho.",
      "De 7 baldes retiramos 3 (6, 5, 4). Restam 4 baldes."
    ],
    visual: {
      type: "subtraction",
      operator: "−",
      groups: [
        { icon: "🪣", label: "Baldes de água", count: 7, crossedOut: 3, tone: "primary" }
      ],
      summaryLabel: "Sete baldes de água com três marcados como usados, restando quatro."
    },
    xp: 35,
    coins: 12
  },
  {
    id: "village-07",
    regionId: "village",
    number: 7,
    title: "Os livros da biblioteca",
    npc: "Elara",
    npcAvatar: "🧝",
    locationLabel: "Biblioteca",
    skillId: "addition",
    subject: "Adição",
    explanation:
      "Na casa de telhado dourado, Elara organiza livros antigos de receitas e mapas do reino em duas prateleiras iguais.",
    simpleExplanation: "Junte 4 livros com outros 4 livros.",
    question: "Elara organizou 4 livros azuis na prateleira de cima e mais 4 na de baixo. Quantos livros ela guardou ao todo?",
    simpleQuestion: "4 livros mais 4 livros dão quantos livros?",
    options: [6, 9, 7, 8],
    answer: 8,
    hints: [
      "Os dois grupos têm exatamente a mesma quantidade: 4 livros em cada.",
      "Toque nos livros de cima (1 a 4) e continue contando os de baixo.",
      "4 + 4 = 8: depois de 4, contamos 5, 6, 7 e 8 livros."
    ],
    visual: {
      type: "addition",
      operator: "+",
      groups: [
        { icon: "📘", label: "Prateleira de cima", count: 4, tone: "primary" },
        { icon: "📘", label: "Prateleira de baixo", count: 4, tone: "secondary" }
      ],
      summaryLabel: "Quatro livros na prateleira de cima somados a quatro livros na de baixo."
    },
    xp: 40,
    coins: 14
  },
  {
    id: "village-08",
    regionId: "village",
    number: 8,
    title: "As flores do jardim",
    npc: "Elara",
    npcAvatar: "🧝",
    locationLabel: "Jardim das Flores",
    skillId: "comparison",
    subject: "Comparação",
    explanation:
      "Comparar quantidades é formar duplas entre dois grupos para descobrir qual tem mais e quantos elementos sobram sem par.",
    simpleExplanation: "Compare as tulipas e as margaridas para ver quantas tulipas há a mais.",
    question: "No jardim de Elara há 6 tulipas vermelhas e 4 margaridas amarelas. Quantas tulipas existem a mais do que margaridas?",
    simpleQuestion: "Há 6 tulipas e 4 margaridas. Quantas tulipas há a mais?",
    options: [10, 2, 4, 3],
    answer: 2,
    hints: [
      "Não queremos somar todas as flores, queremos comparar os dois grupos.",
      "Imagine cada margarida fazendo par com uma tulipa. Quantas tulipas ficam sem par?",
      "4 tulipas fazem par com 4 margaridas, e sobram 2 tulipas sem par. 6 − 4 = 2."
    ],
    visual: {
      type: "comparison",
      groups: [
        { icon: "🌷", label: "Tulipas (6)", count: 6, tone: "primary" },
        { icon: "🌼", label: "Margaridas (4)", count: 4, tone: "secondary" }
      ],
      summaryLabel: "Comparação entre seis tulipas vermelhas e quatro margaridas amarelas."
    },
    xp: 45,
    coins: 16
  },
  {
    id: "village-09",
    regionId: "village",
    number: 9,
    title: "A colheita do mercadinho",
    npc: "Lina",
    npcAvatar: "👩‍🌾",
    locationLabel: "Mercadinho",
    skillId: "subtraction",
    subject: "Subtração",
    explanation:
      "Na horta cercada da vila, Lina colheu cenouras frescas e já vendeu uma parte para os viajantes do porto.",
    simpleExplanation: "Comece com 8 cenouras e tire 5 que foram vendidas.",
    question: "Lina tinha 8 cenouras na barraca e vendeu 5 pela manhã. Quantas cenouras ainda restam?",
    simpleQuestion: "De 8 cenouras, 5 foram vendidas. Quantas sobraram?",
    options: [5, 2, 3, 13],
    answer: 3,
    hints: [
      "Como 5 cenouras saíram da barraca, o número restante é menor que 8.",
      "Veja as 5 cenouras riscadas e conte apenas as cenouras que ficaram na barraca.",
      "Tirando 5 de 8, restam 3 cenouras."
    ],
    visual: {
      type: "subtraction",
      operator: "−",
      groups: [
        { icon: "🥕", label: "Cenouras da barraca", count: 8, crossedOut: 5, tone: "primary" }
      ],
      summaryLabel: "Oito cenouras com cinco marcadas como vendidas, restando três."
    },
    xp: 45,
    coins: 16
  },
  {
    id: "village-10",
    regionId: "village",
    number: 10,
    title: "A tenda da praça",
    npc: "Lina",
    npcAvatar: "👩‍🌾",
    locationLabel: "Tenda do Desafio",
    skillId: "mixed-operations",
    subject: "Desafio: escolha da operação",
    explanation:
      "Neste desafio da vila, leia a história com atenção para decidir se devemos juntar quantidades ou retirar uma parte.",
    simpleExplanation: "Se você gastou moedas, retire esse valor do total.",
    question: "Você juntou 9 moedas douradas na vila e trocou 4 delas por um mapa antigo. Com quantas moedas você ficou?",
    simpleQuestion: "Você tinha 9 moedas e gastou 4. Quantas moedas sobraram?",
    options: [13, 4, 6, 5],
    answer: 5,
    hints: [
      "Trocar moedas significa entregar uma parte delas. Então devemos subtrair, não somar.",
      "Conte apenas as moedas que não foram riscadas na bolsa.",
      "Começando em 9 e retirando 4 (8, 7, 6, 5), você fica com 5 moedas."
    ],
    visual: {
      type: "subtraction",
      operator: "−",
      groups: [
        { icon: "🪙", label: "Moedas na bolsa", count: 9, crossedOut: 4, tone: "primary" }
      ],
      summaryLabel: "Nove moedas com quatro marcadas como gastas, restando cinco."
    },
    xp: 65,
    coins: 30,
    isChallenge: true
  }
];

export const getStage = (id: string) => stages.find(stage => stage.id === id);

export const getStagesByRegion = (regionId: Stage["regionId"]) =>
  stages.filter(stage => stage.regionId === regionId);
