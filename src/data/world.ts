import type { Region, RegionId } from "../types";

export const regions: Region[] = [
  {
    id: "village",
    name: "Vila dos Aprendizes",
    subtitle: "O começo da aventura",
    description: "Aprenda a contar, juntar, comparar e retirar quantidades com os moradores da vila.",
    color: "#6b9c5e",
    x: 12,
    y: 56,
    unlocked: true,
    plannedStages: 10,
    skills: ["counting", "addition", "subtraction", "comparison", "mixed-operations"]
  },
  {
    id: "forest",
    name: "Floresta dos Padrões",
    subtitle: "Descobertas entre as árvores",
    description: "Encontre sequências, padrões e grupos escondidos na floresta.",
    color: "#4e9167",
    x: 34,
    y: 25,
    unlocked: false,
    plannedStages: 20,
    skills: ["sequences", "patterns", "grouping", "multiplication"]
  },
  {
    id: "harbor",
    name: "Porto das Medidas",
    subtitle: "Um mundo de quantidades",
    description: "Ajude comerciantes a trabalhar com dinheiro, peso, tempo e medidas.",
    color: "#5c9eae",
    x: 56,
    y: 63,
    unlocked: false,
    plannedStages: 20,
    skills: ["money", "length", "weight", "time"]
  },
  {
    id: "mountains",
    name: "Montanhas das Formas",
    subtitle: "Geometria em cada caminho",
    description: "Explore formas, posições, simetria e construções.",
    color: "#a58c70",
    x: 74,
    y: 22,
    unlocked: false,
    plannedStages: 20,
    skills: ["shapes", "geometry", "symmetry", "space"]
  },
  {
    id: "castle",
    name: "Castelo da Sabedoria",
    subtitle: "O conhecimento reunido",
    description: "Use tudo o que aprendeu para resolver desafios em novas situações.",
    color: "#b69a51",
    x: 88,
    y: 54,
    unlocked: false,
    plannedStages: 20,
    skills: ["operations", "problems", "strategies", "review"]
  }
];

export const regionName = (id: RegionId) => regions.find(r => r.id === id)?.name ?? id;
