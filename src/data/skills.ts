import type { SkillDefinition, SkillId } from "../types";

export const skills: SkillDefinition[] = [
  {
    id: "counting",
    name: "Contagem",
    regionId: "village",
    description: "Contar elementos um a um e associar quantidades a números."
  },
  {
    id: "addition",
    name: "Adição",
    regionId: "village",
    description: "Juntar grupos de objetos e descobrir o total."
  },
  {
    id: "subtraction",
    name: "Subtração",
    regionId: "village",
    description: "Retirar uma parte de um grupo e contar o que restou."
  },
  {
    id: "comparison",
    name: "Comparação",
    regionId: "village",
    description: "Comparar grupos e descobrir quantidades combinadas ou diferenças."
  },
  {
    id: "mixed-operations",
    name: "Escolha da operação",
    regionId: "village",
    description: "Decidir entre juntar ou retirar quantidades em histórias da vila."
  },
  {
    id: "sequences",
    name: "Sequências",
    regionId: "forest",
    description: "Identificar o próximo elemento em sequências numéricas."
  },
  {
    id: "patterns",
    name: "Padrões",
    regionId: "forest",
    description: "Perceber repetições e regras na floresta."
  },
  {
    id: "grouping",
    name: "Agrupamentos",
    regionId: "forest",
    description: "Organizar quantidades em pares e grupos iguais."
  },
  {
    id: "multiplication",
    name: "Multiplicação",
    regionId: "forest",
    description: "Somar grupos iguais de maneira prática."
  },
  {
    id: "money",
    name: "Dinheiro",
    regionId: "harbor",
    description: "Contar moedas e resolver trocas simples."
  },
  {
    id: "length",
    name: "Comprimento",
    regionId: "harbor",
    description: "Comparar e medir tamanhos e distâncias."
  },
  {
    id: "weight",
    name: "Peso",
    regionId: "harbor",
    description: "Comparar massas em balanças do porto."
  },
  {
    id: "time",
    name: "Tempo",
    regionId: "harbor",
    description: "Ler horas e organizar sequências do dia."
  },
  {
    id: "shapes",
    name: "Formas",
    regionId: "mountains",
    description: "Reconhecer figuras planas e espaciais."
  },
  {
    id: "geometry",
    name: "Geometria",
    regionId: "mountains",
    description: "Explorar lados, vértices e construções."
  },
  {
    id: "symmetry",
    name: "Simetria",
    regionId: "mountains",
    description: "Identificar partes espelhadas e equilibradas."
  },
  {
    id: "space",
    name: "Espaço",
    regionId: "mountains",
    description: "Orientar-se por direções e posições."
  },
  {
    id: "operations",
    name: "Operações",
    regionId: "castle",
    description: "Combinar diferentes operações matemáticas."
  },
  {
    id: "problems",
    name: "Problemas",
    regionId: "castle",
    description: "Resolver desafios contextualizados no castelo."
  },
  {
    id: "strategies",
    name: "Estratégias",
    regionId: "castle",
    description: "Escolher caminhos próprios para calcular."
  },
  {
    id: "review",
    name: "Revisão",
    regionId: "castle",
    description: "Integrar tudo o que foi aprendido na jornada."
  }
];

export const getSkill = (id: SkillId): SkillDefinition | undefined =>
  skills.find(skill => skill.id === id);

export const getSkillName = (id: SkillId): string =>
  getSkill(id)?.name ?? id;
