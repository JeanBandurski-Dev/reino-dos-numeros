# Reino dos Números

RPG educativo medieval para web, pensado inicialmente para crianças de 6 a 8 anos. A base utiliza React, TypeScript, Phaser 3 e Firebase opcional.

## O que já funciona

- Página pública de apresentação.
- Entrada demonstrativa e criação de apelido local.
- Mapa 2D top-down da Vila dos Aprendizes.
- Movimentação com WASD ou setas.
- Interação com casas usando E.
- Aulas demonstrativas de contagem, adição e subtração.
- Dicas, respostas e feedback.
- XP, moedas, nível e conquistas.
- Painel demonstrativo do responsável.
- Preferências básicas de acessibilidade.
- Persistência local por `localStorage`.
- Mapa de cinco regiões planejadas.

## Requisitos

- Node.js 20 ou superior recomendado.
- npm.
- VS Code (opcional).

## Executar

```bash
npm install
npm run dev
```

Abra o endereço local informado pelo Vite.

## Gerar build

```bash
npm run typecheck
npm run build
npm run preview
```

## Controles

- WASD ou setas: movimentar.
- E: interagir com a casa próxima.
- M: visualizar regiões.
- I: inventário.
- Esc: configurações.

## Modo demonstrativo e persistência

Sem configuração adicional, os dados ficam no `localStorage` do navegador. Isso é adequado para prototipagem, não para produção ou para dados reais de crianças.

O arquivo `.env.example` mostra as variáveis necessárias para conectar um projeto Firebase. Copie para `.env.local` e preencha com as configurações do seu projeto. O arquivo `src/lib/firebase.ts` inicializa os SDKs quando as variáveis existem, mas as operações de autenticação e persistência remota ainda precisam ser implementadas.

## Estrutura

```text
src/
  components/    Componentes React reutilizáveis
  data/          Conteúdo e regiões
  game/          Cenas Phaser
  lib/            Persistência e Firebase
  App.tsx         Navegação e telas principais
  styles.css      Identidade visual
  types.ts        Tipos compartilhados
docs/             Documentação do projeto
```

## Limitações conhecidas desta base

- A Vila possui um mapa demonstrativo e dez pontos de interação cadastrados; o plano de conteúdo prevê 20 etapas. As etapas 11–20 ainda precisam ser escritas.
- As quatro regiões adicionais aparecem no mapa de regiões, mas ainda não possuem mapas jogáveis.
- O mapa utiliza formas e desenhos gerados por código, não spritesheets finais.
- O inventário e as moedas são demonstrativos; ainda não há loja funcional.
- O painel apresenta dados locais de demonstração, não relatórios clínicos ou avaliações pedagógicas.
- O botão de áudio registra a preferência, mas efeitos sonoros ainda não foram implementados.
- O login é demonstrativo e não deve ser usado para contas reais.
- Não há backend remoto nem regras Firestore instaladas.

## Próximas prioridades

1. Criar as etapas 11–20 e revisar o conteúdo com educador.
2. Criar os mapas Tiled das cinco regiões.
3. Adicionar spritesheets e animações consistentes.
4. Implementar autenticação Firebase real e perfis vinculados ao responsável.
5. Implementar persistência remota e regras de segurança.
6. Implementar o sistema de habilidades e domínio com evidências variadas.
7. Completar acessibilidade, testes e validação com usuários.

## Segurança e privacidade

Não utilize dados pessoais reais de crianças nesta versão. Antes de qualquer piloto com usuários, implemente autenticação, autorização, regras de segurança, consentimento do responsável, política de privacidade e adequação à LGPD. O projeto é um protótipo educacional, não uma ferramenta clínica.
