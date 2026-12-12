# Arquitetura técnica

## Stack
- React + TypeScript + Vite: aplicação e interface.
- Phaser 3: mundo 2D, input, câmera, colisões e cenas.
- Firebase Authentication e Cloud Firestore: destino planejado para identidade e persistência.
- localStorage: persistência temporária do protótipo.
- Tiled: editor recomendado para mapas futuros.

## Limites de responsabilidade
- `src/game`: mecânicas e cenas Phaser.
- `src/components`: componentes de interface.
- `src/data`: conteúdo estático e definições das regiões.
- `src/lib`: persistência e integrações externas.
- `src/types.ts`: contratos de dados.

## Comunicação React ↔ Phaser
O protótipo usa eventos customizados do navegador (`kingdom:interact`, `kingdom:menu`, `kingdom:map`, `kingdom:inventory`). Em uma evolução, considere um adaptador tipado de eventos para evitar strings espalhadas.

## Persistência
O protótipo salva o objeto de jogo inteiro no localStorage. Para produção, mover para repositórios específicos, com validação de esquema e sincronização remota. Nunca confiar no cliente para conceder recompensas ou alterar progresso autoritativo.

## Firebase
O inicializador opcional está em `src/lib/firebase.ts`. A configuração do SDK não equivale à implementação completa de autenticação, autorização e regras. Antes de dados reais:
- autenticar o responsável;
- vincular perfis infantis à conta responsável;
- aplicar regras Firestore de menor privilégio;
- validar operações sensíveis;
- definir política de retenção e exclusão;
- testar regras com Firebase Emulator Suite.

## Performance
Carregar mapas por região/cena. Não manter o continente inteiro como uma única imagem ou cena. Usar tilesets e chunks quando o mundo crescer.
