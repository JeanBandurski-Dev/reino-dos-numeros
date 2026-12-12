import Phaser from "phaser";
import { emitKingdomEvent, onKingdomEvent, type SceneSyncPayload, type VirtualInputState } from "../lib/events";

type RoofStyle = "red" | "blue" | "gold" | "tent" | "well" | "bridge";

type House = {
  id: string;
  x: number;
  y: number;
  label: string;
  stageId: string;
  roofStyle: RoofStyle;
  hasChimney?: boolean;
};

interface HouseVisual {
  house: House;
  badgeBg: Phaser.GameObjects.Arc;
  badgeText: Phaser.GameObjects.Text;
  guidanceBeacon: Phaser.GameObjects.Container;
  chimneySmoke?: Phaser.GameObjects.Arc[];
}

export class KingdomScene extends Phaser.Scene {
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private interactKey!: Phaser.Input.Keyboard.Key;
  private player!: Phaser.GameObjects.Container;
  private playerBodyVisual!: Phaser.GameObjects.Container;
  private obstacles!: Phaser.Physics.Arcade.StaticGroup;
  private prompt!: Phaser.GameObjects.Text;
  private houses: House[] = [];
  private houseVisuals: HouseVisual[] = [];
  private nearHouse: House | null = null;
  private lastEmittedNearStageId: string | null = null;
  private fountainRipple!: Phaser.GameObjects.Arc;
  private chicken!: Phaser.GameObjects.Container;
  private villagers: Phaser.GameObjects.Container[] = [];

  private moveSpeed = 190;
  private paused = false;
  private reduceMotion = false;
  private showGuidance = true;
  private completedStages = new Set<string>();
  private nextStageId = "village-01";
  private virtualInput: VirtualInputState = { left: false, right: false, up: false, down: false };
  private cleanupListeners: Array<() => void> = [];
  private animClock = 0;

  constructor() {
    super("KingdomScene");
  }

  create() {
    const worldWidth = 1800;
    const worldHeight = 1200;

    // Read initial state passed via Phaser registry if available
    const initialState = this.registry.get("sceneSync") as SceneSyncPayload | undefined;
    if (initialState) {
      this.applySyncState(initialState);
    }
    const initialPaused = Boolean(this.registry.get("paused"));
    this.paused = initialPaused;

    this.cameras.main.setBackgroundColor("#448341");
    this.physics.world.setBounds(0, 0, worldWidth, worldHeight);
    this.obstacles = this.physics.add.staticGroup();

    this.drawMeadowGround(worldWidth, worldHeight);
    this.drawRoadsAndPlaza();
    this.drawRiverAndPier();
    this.drawWheatField();
    this.drawPastureAndAnimals();
    this.drawVillageDecor();

    this.houses = [
      { id: "house-1", x: 350, y: 430, label: "Casa do Mago", stageId: "village-01", roofStyle: "red", hasChimney: true },
      { id: "house-2", x: 560, y: 745, label: "Celeiro Norte", stageId: "village-02", roofStyle: "red" },
      { id: "house-3", x: 995, y: 365, label: "Casa de Lina", stageId: "village-03", roofStyle: "blue", hasChimney: true },
      { id: "house-4", x: 1140, y: 715, label: "Oficina", stageId: "village-04", roofStyle: "red", hasChimney: true },
      { id: "house-5", x: 1475, y: 500, label: "Ponte do Riacho", stageId: "village-05", roofStyle: "bridge" },
      { id: "house-6", x: 300, y: 735, label: "Poço de Pedra", stageId: "village-06", roofStyle: "well" },
      { id: "house-7", x: 965, y: 175, label: "Biblioteca", stageId: "village-07", roofStyle: "gold" },
      { id: "house-8", x: 1235, y: 315, label: "Jardim das Flores", stageId: "village-08", roofStyle: "blue" },
      { id: "house-9", x: 1170, y: 470, label: "Mercadinho", stageId: "village-09", roofStyle: "red" },
      { id: "house-10", x: 1500, y: 725, label: "Tenda do Desafio", stageId: "village-10", roofStyle: "tent" }
    ];

    this.houseVisuals = this.houses.map((house, index) => this.drawHouse(house, index + 1));
    this.drawVillageCharacters();
    this.drawPerimeterTrees();

    this.add.text(850, 490, "✦ Praça da Fonte ✦", {
      fontFamily: "Georgia, serif",
      fontSize: "19px",
      color: "#fff8df",
      stroke: "#3b2c1a",
      strokeThickness: 5
    }).setOrigin(0.5).setDepth(450);

    this.player = this.createPlayer(850, 665);
    this.physics.add.existing(this.player);
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    body.setCollideWorldBounds(true);
    body.setSize(28, 22).setOffset(-14, 2);

    this.physics.add.collider(this.player, this.obstacles);

    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
    this.cameras.main.setBounds(0, 0, worldWidth, worldHeight);

    this.cursors = this.input.keyboard!.createCursorKeys();
    this.keys = this.input.keyboard!.addKeys("W,A,S,D,I,M") as Record<string, Phaser.Input.Keyboard.Key>;
    this.interactKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.E);

    this.prompt = this.add.text(0, 0, "", {
      fontFamily: "sans-serif",
      fontSize: "16px",
      fontStyle: "bold",
      color: "#fff8e7",
      backgroundColor: "#261a10",
      padding: { x: 16, y: 9 }
    }).setOrigin(0.5).setDepth(2000).setScrollFactor(0).setVisible(false);

    this.input.keyboard!.on("keydown-ESC", () => {
      if (!this.paused) emitKingdomEvent("kingdom:menu", undefined);
    });
    this.input.keyboard!.on("keydown-I", () => {
      if (!this.paused) emitKingdomEvent("kingdom:inventory", undefined);
    });
    this.input.keyboard!.on("keydown-M", () => {
      if (!this.paused) emitKingdomEvent("kingdom:map", undefined);
    });

    this.cleanupListeners = [
      onKingdomEvent("kingdom:pause", ({ paused }) => this.setPaused(paused)),
      onKingdomEvent("kingdom:virtual-input", input => {
        this.virtualInput = input;
      }),
      onKingdomEvent("kingdom:trigger-interact", () => this.triggerInteract()),
      onKingdomEvent("kingdom:sync-state", payload => this.applySyncState(payload))
    ];

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.cleanup());
    this.events.once(Phaser.Scenes.Events.DESTROY, () => this.cleanup());

    this.refreshHouseIndicators();
    this.setPaused(this.paused);
  }

  private cleanup() {
    for (const off of this.cleanupListeners) off();
    this.cleanupListeners = [];
    emitKingdomEvent("kingdom:near-house", null);
  }

  private addObstacle(x: number, y: number, width: number, height: number) {
    const rect = this.add.rectangle(x, y, width, height, 0x000000, 0);
    this.physics.add.existing(rect, true);
    this.obstacles.add(rect);
  }

  private drawMeadowGround(worldWidth: number, worldHeight: number) {
    const ground = this.add.graphics().setDepth(0);
    ground.fillStyle(0x448341, 1);
    ground.fillRect(0, 0, worldWidth, worldHeight);

    // Subtle meadow patches inspired by pixel-art grass tiles
    for (let i = 0; i < 160; i++) {
      const gx = ((i * 193) % (worldWidth - 80)) + 40;
      const gy = ((i * 131) % (worldHeight - 80)) + 40;
      ground.fillStyle(i % 2 === 0 ? 0x4c8e48 : 0x3b7738, 0.55);
      ground.fillRoundedRect(gx, gy, 44, 28, 10);
      // Small grass blades
      ground.fillStyle(0x5fa658, 0.8);
      ground.fillRect(gx + 10, gy + 8, 3, 7);
      ground.fillRect(gx + 16, gy + 10, 3, 6);
      ground.fillRect(gx + 22, gy + 7, 3, 8);
    }
  }

  private drawRoadsAndPlaza() {
    const g = this.add.graphics().setDepth(5);

    // Earthy border under dirt roads
    g.fillStyle(0x8c623d, 1);
    g.fillRoundedRect(50, 520, 1680, 118, 28);
    g.fillRoundedRect(780, 170, 134, 920, 28);
    g.fillRoundedRect(320, 440, 82, 130, 16);
    g.fillRoundedRect(1110, 480, 80, 120, 16);
    g.fillRoundedRect(1115, 580, 76, 150, 16);

    // Warm sandy dirt fill
    g.fillStyle(0xd9b07d, 1);
    g.fillRoundedRect(56, 526, 1668, 106, 24);
    g.fillRoundedRect(786, 176, 122, 908, 24);
    g.fillRoundedRect(326, 444, 70, 122, 14);
    g.fillRoundedRect(1116, 484, 68, 112, 14);
    g.fillRoundedRect(1121, 584, 64, 142, 14);

    // Dirt pebbles texture
    g.fillStyle(0xc59a66, 0.85);
    for (let x = 90; x < 1680; x += 62) {
      g.fillCircle(x, 560 + ((x * 7) % 35), 4);
      g.fillCircle(x + 24, 595 - ((x * 3) % 28), 3);
    }

    // Central cobblestone plaza (Praça da Fonte)
    g.fillStyle(0x7c5938, 1);
    g.fillRoundedRect(712, 466, 276, 236, 36);
    g.fillStyle(0xd6ae7e, 1);
    g.fillRoundedRect(718, 472, 264, 224, 32);

    // Cobblestone paver tiles
    for (let cx = 734; cx < 968; cx += 24) {
      for (let cy = 488; cy < 684; cy += 22) {
        const offset = ((cy / 22) % 2) * 8;
        g.fillStyle((cx + cy) % 4 === 0 ? 0xe5c396 : 0xcfa272, 1);
        g.fillRoundedRect(cx + offset - 4, cy, 18, 15, 5);
        g.lineStyle(1.5, 0x996f48, 0.7);
        g.strokeRoundedRect(cx + offset - 4, cy, 18, 15, 5);
      }
    }

    // Central stone water fountain
    const fx = 850;
    const fy = 584;
    const fountain = this.add.graphics().setDepth(584);
    fountain.fillStyle(0x2d4029, 0.35).fillEllipse(fx, fy + 24, 92, 34);
    fountain.fillStyle(0x748087, 1).fillCircle(fx, fy, 42);
    fountain.fillStyle(0xb9c5cc, 1).fillCircle(fx, fy - 3, 37);
    fountain.fillStyle(0x2f8ad8, 1).fillCircle(fx, fy - 3, 29);
    fountain.fillStyle(0x63b7f5, 0.8).fillCircle(fx - 6, fy - 7, 15);
    fountain.fillStyle(0xd4dde2, 1).fillCircle(fx, fy - 10, 11);
    fountain.fillStyle(0x9bd7ff, 1).fillCircle(fx, fy - 14, 5);
    this.addObstacle(fx, fy, 74, 62);

    this.fountainRipple = this.add.circle(fx, fy - 3, 14).setStrokeStyle(2, 0xc7ecff, 0.85).setDepth(586);

    // Picnic blanket (red & white checkered) southwest of plaza, inspired by reference image
    const px = 670;
    const py = 720;
    const picnic = this.add.graphics().setDepth(6);
    picnic.fillStyle(0xfff7ee, 1).fillRect(px, py, 56, 44);
    picnic.fillStyle(0xc83f3b, 1);
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 5; c++) {
        if ((r + c) % 2 === 0) {
          picnic.fillRect(px + c * 11, py + r * 11, 11, 11);
        }
      }
    }
    picnic.lineStyle(2, 0x5c2c24, 1).strokeRect(px, py, 56, 44);

    // Friendly little chicken wandering in the plaza
    this.chicken = this.add.container(765, 595, [
      this.add.ellipse(0, 7, 14, 6, 0x263b2b, 0.3),
      this.add.circle(0, 0, 7, 0xfff8eb).setStrokeStyle(1.5, 0x564638),
      this.add.circle(5, -4, 4, 0xfff8eb).setStrokeStyle(1.5, 0x564638),
      this.add.triangle(9, -4, 0, -2, 5, 0, 0, 2, 0xe89c2e),
      this.add.circle(4, -8, 2, 0xd44638)
    ]).setDepth(595);
  }

  private drawRiverAndPier() {
    const water = this.add.graphics().setDepth(8);
    // Bottom-right lake & river inspired by reference image
    water.fillStyle(0x285f33, 1);
    water.beginPath();
    water.moveTo(1060, 1200);
    water.lineTo(1110, 1080);
    water.lineTo(1235, 985);
    water.lineTo(1375, 910);
    water.lineTo(1560, 865);
    water.lineTo(1800, 855);
    water.lineTo(1800, 1200);
    water.closePath();
    water.fillPath();

    water.fillStyle(0x2a85d0, 1);
    water.beginPath();
    water.moveTo(1078, 1200);
    water.lineTo(1126, 1090);
    water.lineTo(1248, 998);
    water.lineTo(1386, 924);
    water.lineTo(1568, 880);
    water.lineTo(1800, 870);
    water.lineTo(1800, 1200);
    water.closePath();
    water.fillPath();

    // Water shimmer lines, lily pads & rocks
    water.fillStyle(0x55b0f3, 0.65);
    water.fillRoundedRect(1260, 1045, 70, 8, 4);
    water.fillRoundedRect(1480, 960, 90, 8, 4);
    water.fillRoundedRect(1620, 1060, 85, 8, 4);

    // Lily pads
    water.fillStyle(0x3f9148, 1);
    water.fillCircle(1425, 1015, 12);
    water.fillCircle(1595, 985, 10);
    water.fillStyle(0xf6b8d0, 1);
    water.fillCircle(1427, 1012, 4);

    // Wooden pier / dock
    const pier = this.add.graphics().setDepth(20);
    pier.fillStyle(0x543822, 1).fillRect(1425, 845, 56, 86);
    pier.fillStyle(0xa87549, 1);
    for (let py = 848; py < 928; py += 12) {
      pier.fillRect(1428, py, 50, 9);
    }
    pier.fillStyle(0x6b472b, 1);
    pier.fillRect(1424, 845, 8, 88);
    pier.fillRect(1474, 845, 8, 88);

    // Moored wooden rowboat
    const boat = this.add.graphics().setDepth(22);
    boat.fillStyle(0x613f24, 1).fillEllipse(1538, 920, 74, 30);
    boat.fillStyle(0x9a693f, 1).fillEllipse(1538, 918, 64, 22);
    boat.fillStyle(0x704b2d, 1).fillRect(1524, 908, 7, 20);
    boat.fillRect(1546, 908, 7, 20);

    // Creek under bridge near house-5
    water.fillStyle(0x2b87d3, 1);
    water.fillRoundedRect(1442, 430, 68, 170, 22);

    // Lake collision zones (keeps player on dry land)
    this.addObstacle(1520, 1055, 560, 260);
    this.addObstacle(1235, 1115, 240, 160);
  }

  private drawWheatField() {
    const fx = 1365;
    const fy = 175;
    const fw = 270;
    const fh = 195;
    const g = this.add.graphics().setDepth(10);

    // Tilled earth inside fence
    g.fillStyle(0x8d633b, 1).fillRoundedRect(fx, fy, fw, fh, 10);
    g.fillStyle(0x734f2e, 1).fillRoundedRect(fx + 10, fy + 10, fw - 20, fh - 20, 6);

    // Golden wheat stalks in neat rows (from reference image)
    for (let rx = fx + 28; rx < fx + fw - 24; rx += 42) {
      for (let ry = fy + 26; ry < fy + fh - 20; ry += 36) {
        g.fillStyle(0xc48b2b, 1).fillRect(rx - 4, ry, 8, 20);
        g.fillStyle(0xf1c24f, 1).fillEllipse(rx, ry, 14, 18);
        g.fillStyle(0xffe084, 1).fillCircle(rx - 2, ry - 4, 4);
      }
    }

    // Wooden fence posts
    g.lineStyle(5, 0x5c3e26, 1).strokeRect(fx - 4, fy - 4, fw + 8, fh + 8);
    g.fillStyle(0x8e633f, 1);
    for (let px = fx - 6; px <= fx + fw; px += 34) {
      g.fillRect(px, fy - 12, 8, 16);
      g.fillRect(px, fy + fh - 4, 8, 16);
    }
    this.addObstacle(fx + fw / 2, fy + fh / 2, fw, fh);
  }

  private drawPastureAndAnimals() {
    const g = this.add.graphics().setDepth(12);
    // Hay bales & water trough in southwest meadow (from reference image)
    const drawHay = (x: number, y: number) => {
      g.fillStyle(0xa87929, 1).fillRoundedRect(x, y, 36, 26, 6);
      g.fillStyle(0xe8be4f, 1).fillRoundedRect(x + 2, y + 2, 32, 20, 5);
      g.lineStyle(2, 0x8f5b22, 1).lineBetween(x + 12, y + 2, x + 12, y + 22);
      g.lineBetween(x + 24, y + 2, x + 24, y + 22);
    };
    drawHay(210, 880);
    drawHay(252, 892);
    drawHay(455, 920);

    // Water trough
    g.fillStyle(0x52616e, 1).fillRoundedRect(265, 1020, 62, 24, 6);
    g.fillStyle(0x479ee3, 1).fillRoundedRect(271, 1025, 50, 14, 4);

    // Little brown cow & white sheep
    const cow = this.add.container(190, 975, [
      this.add.ellipse(0, 12, 30, 10, 0x263b2b, 0.3),
      this.add.rectangle(0, 0, 28, 18, 0x8f5434).setStrokeStyle(2, 0x452616),
      this.add.rectangle(-4, -2, 10, 8, 0xfff3e0),
      this.add.circle(14, -4, 7, 0x8f5434).setStrokeStyle(2, 0x452616),
      this.add.circle(18, -3, 4, 0xf2b59b)
    ]).setDepth(975);
    void cow;

    this.add.container(395, 1010, [
      this.add.ellipse(0, 10, 24, 9, 0x263b2b, 0.3),
      this.add.circle(0, 0, 11, 0xfbf8f1).setStrokeStyle(2, 0x625a4e),
      this.add.circle(9, -2, 6, 0x3b3630)
    ]).setDepth(1010);
  }

  private drawVillageDecor() {
    // Street lamps along roads
    const lamps = [
      [740, 485], [965, 485], [740, 675], [965, 675], [520, 520], [1230, 520]
    ];
    for (const [lx, ly] of lamps) {
      const lamp = this.add.graphics().setDepth(ly);
      lamp.fillStyle(0xf9c95d, 0.25).fillCircle(lx, ly - 32, 20);
      lamp.fillStyle(0x3f2b1c, 1).fillRect(lx - 3, ly - 32, 6, 36);
      lamp.fillStyle(0xf7d06b, 1).fillRect(lx - 6, ly - 38, 12, 10);
      lamp.lineStyle(2, 0x2e1f14, 1).strokeRect(lx - 6, ly - 38, 12, 10);
    }

    // Wooden signposts at intersections
    const signs = [[745, 515], [1335, 640]];
    for (const [sx, sy] of signs) {
      const s = this.add.graphics().setDepth(sy);
      s.fillStyle(0x523722, 1).fillRect(sx - 2, sy - 20, 4, 24);
      s.fillStyle(0xb68554, 1).fillRoundedRect(sx - 14, sy - 28, 28, 12, 3);
      s.lineStyle(1.5, 0x4b311d, 1).strokeRoundedRect(sx - 14, sy - 28, 28, 12, 3);
    }

    // Wildflowers, mushrooms, logs & rocks
    const flowers = [
      [215, 505], [470, 465], [690, 440], [1055, 650], [1345, 455], [640, 860], [1085, 895]
    ];
    const dec = this.add.graphics().setDepth(15);
    for (let i = 0; i < flowers.length; i++) {
      const [fx, fy] = flowers[i];
      dec.fillStyle(i % 2 === 0 ? 0x91d2ff : 0xfff8dc, 1).fillCircle(fx, fy, 4);
      dec.fillStyle(0xf5c842, 1).fillCircle(fx, fy, 2);
      // Small red mushroom nearby
      if (i % 2 === 1) {
        dec.fillStyle(0xf5eee2, 1).fillRect(fx + 22, fy + 10, 4, 5);
        dec.fillStyle(0xd94338, 1).fillCircle(fx + 24, fy + 8, 6);
      }
    }
  }

  private drawTree(x: number, y: number, autumn = false) {
    const tree = this.add.graphics().setDepth(y);
    tree.fillStyle(0x243b25, 0.32).fillEllipse(x, y + 32, 54, 20);
    tree.fillStyle(0x5c3c24, 1).fillRect(x - 8, y + 6, 16, 28);
    tree.lineStyle(2, 0x352214, 1).strokeRect(x - 8, y + 6, 16, 28);

    const darkLeaf = autumn ? 0xb57f24 : 0x2b6637;
    const midLeaf = autumn ? 0xdeaa3c : 0x3e8844;
    const lightLeaf = autumn ? 0xf5cd62 : 0x62ab56;

    tree.fillStyle(darkLeaf, 1).fillCircle(x, y - 6, 28);
    tree.fillStyle(midLeaf, 1).fillCircle(x - 8, y - 12, 22);
    tree.fillCircle(x + 10, y - 8, 19);
    tree.fillStyle(lightLeaf, 1).fillCircle(x - 5, y - 18, 13);
    tree.lineStyle(2.5, 0x234427, 0.85).strokeCircle(x, y - 6, 28);
  }

  private drawPerimeterTrees() {
    const treePositions: Array<[number, number, boolean]> = [
      [110, 120, false], [240, 140, true], [410, 110, false], [580, 140, false],
      [700, 110, true], [1140, 120, false], [1290, 110, false], [1690, 140, false],
      [1710, 320, true], [1690, 500, false], [1695, 690, false],
      [110, 290, false], [140, 460, true], [105, 670, false], [125, 860, false],
      [115, 1080, false], [520, 1090, false], [680, 1070, true], [1045, 1060, false],
      [485, 290, true], [645, 265, false], [1340, 625, false], [715, 895, false]
    ];

    for (const [x, y, autumn] of treePositions) {
      this.drawTree(x, y, autumn);
      this.addObstacle(x, y + 18, 30, 22);
    }
  }

  private drawHouse(house: House, number: number): HouseVisual {
    const g = this.add.graphics().setDepth(house.y);
    const chimneySmoke: Phaser.GameObjects.Arc[] = [];

    if (house.roofStyle === "bridge") {
      // Wooden bridge over the creek (house-5)
      g.fillStyle(0x523620, 1).fillRect(house.x - 62, house.y - 26, 124, 58);
      g.fillStyle(0xb6814e, 1);
      for (let bx = house.x - 56; bx < house.x + 56; bx += 14) {
        g.fillRect(bx, house.y - 22, 11, 50);
      }
      g.fillStyle(0x6d4728, 1);
      g.fillRect(house.x - 62, house.y - 30, 124, 8);
      g.fillRect(house.x - 62, house.y + 26, 124, 8);
    } else if (house.roofStyle === "well") {
      // Stone well pavilion (house-6)
      g.fillStyle(0x283f28, 0.3).fillEllipse(house.x, house.y + 28, 90, 30);
      g.fillStyle(0x7c878d, 1).fillCircle(house.x, house.y + 8, 28);
      g.fillStyle(0x3a94db, 1).fillCircle(house.x, house.y + 6, 19);
      g.fillStyle(0x5c3c24, 1).fillRect(house.x - 26, house.y - 38, 7, 46);
      g.fillRect(house.x + 19, house.y - 38, 7, 46);
      g.fillStyle(0x9b4635, 1).fillTriangle(house.x - 38, house.y - 34, house.x, house.y - 68, house.x + 38, house.y - 34);
      g.lineStyle(2.5, 0x3b2618, 1).strokeTriangle(house.x - 38, house.y - 34, house.x, house.y - 68, house.x + 38, house.y - 34);
      this.addObstacle(house.x, house.y + 6, 54, 42);
    } else if (house.roofStyle === "tent") {
      // Medieval explorer tent (house-10)
      g.fillStyle(0x283f28, 0.3).fillEllipse(house.x, house.y + 34, 118, 34);
      g.fillStyle(0xd8c39e, 1).fillTriangle(house.x - 54, house.y + 28, house.x, house.y - 54, house.x + 54, house.y + 28);
      g.lineStyle(3, 0x5c4732, 1).strokeTriangle(house.x - 54, house.y + 28, house.x, house.y - 54, house.x + 54, house.y + 28);
      g.fillStyle(0x473527, 1).fillTriangle(house.x - 16, house.y + 28, house.x, house.y - 10, house.x + 16, house.y + 28);
      // Flag on top
      g.fillStyle(0xc83e36, 1).fillTriangle(house.x, house.y - 54, house.x + 18, house.y - 47, house.x, house.y - 40);
      this.addObstacle(house.x, house.y + 8, 86, 40);
    } else {
      const roofPalette = {
        red: { main: 0xb94a39, dark: 0x873226, stripe: 0xd3614e },
        blue: { main: 0x3f6e86, dark: 0x2b4e61, stripe: 0x568da8 },
        gold: { main: 0xc99c38, dark: 0x997321, stripe: 0xe3ba56 }
      }[house.roofStyle];

      // Ground shadow
      g.fillStyle(0x233824, 0.32).fillEllipse(house.x, house.y + 44, 138, 36);

      // Stone foundation and warm plaster walls
      g.fillStyle(0x263b27, 0.28).fillEllipse(house.x + 4, house.y + 43, 146, 34);
      g.fillStyle(0x77736a, 1).fillRoundedRect(house.x - 56, house.y + 30, 112, 20, 4);
      g.fillStyle(0xaaa49a, 1).fillRect(house.x - 51, house.y + 33, 102, 12);
      for (let stone = 0; stone < 6; stone++) {
        g.lineStyle(1.5, 0x66635c, 0.8).lineBetween(house.x - 48 + stone * 17, house.y + 34, house.x - 48 + stone * 17, house.y + 44);
      }
      g.fillStyle(0x7c5438, 1).fillRect(house.x - 52, house.y - 24, 104, 68);
      g.fillStyle(0xc99b6b, 1).fillRect(house.x - 46, house.y - 20, 92, 60);
      g.lineStyle(3, 0x452c1b, 1).strokeRect(house.x - 52, house.y - 24, 104, 68);
      g.lineStyle(5, 0x70472d, 1);
      g.lineBetween(house.x - 45, house.y - 17, house.x - 45, house.y + 35);
      g.lineBetween(house.x + 45, house.y - 17, house.x + 45, house.y + 35);
      g.lineBetween(house.x - 48, house.y + 1, house.x + 48, house.y + 1);

      // Chimney
      if (house.hasChimney) {
        g.fillStyle(0x7c7b7e, 1).fillRect(house.x + 22, house.y - 78, 18, 34);
        g.lineStyle(2, 0x434245, 1).strokeRect(house.x + 22, house.y - 78, 18, 34);
        for (let s = 0; s < 3; s++) {
          const puff = this.add.circle(house.x + 31, house.y - 86 - s * 12, 6 + s * 2, 0xf7f5ef, 0.72).setDepth(house.y + 12);
          chimneySmoke.push(puff);
        }
      }

      // Shingled roof
      g.fillStyle(roofPalette.main, 1);
      g.fillTriangle(house.x - 64, house.y - 22, house.x, house.y - 84, house.x + 64, house.y - 22);
      g.fillStyle(roofPalette.stripe, 0.55);
      g.fillTriangle(house.x - 46, house.y - 22, house.x, house.y - 74, house.x + 12, house.y - 22);
      g.lineStyle(3, 0x3a2417, 1);
      g.strokeTriangle(house.x - 64, house.y - 22, house.x, house.y - 84, house.x + 64, house.y - 22);
      g.lineStyle(2, roofPalette.dark, 0.9);
      for (let row = 0; row < 3; row++) {
        const y = house.y - 36 + row * 12;
        const half = 48 - row * 12;
        g.lineBetween(house.x - half, y, house.x + half, y);
      }
      g.fillStyle(0xe8c17a, 1).fillCircle(house.x, house.y - 68, 4);

      // Arched wooden door, iron handle and warm windows
      g.fillStyle(0x4b2d1b, 1).fillRoundedRect(house.x - 16, house.y + 3, 32, 43, { tl: 14, tr: 14, bl: 1, br: 1 });
      g.fillStyle(0x98643a, 1).fillRoundedRect(house.x - 12, house.y + 7, 24, 37, { tl: 11, tr: 11, bl: 1, br: 1 });
      g.lineStyle(2, 0x684326, 1).lineBetween(house.x, house.y + 10, house.x, house.y + 42);
      g.fillStyle(0xf3cf72, 1).fillCircle(house.x + 7, house.y + 26, 2.5);

      g.fillStyle(0xf7cf78, 1);
      g.fillRoundedRect(house.x - 40, house.y - 8, 19, 18, 3);
      g.fillRoundedRect(house.x + 20, house.y - 8, 19, 18, 3);
      g.fillStyle(0x75b9d0, 0.9);
      g.fillRect(house.x - 37, house.y - 5, 13, 12);
      g.fillRect(house.x + 23, house.y - 5, 13, 12);
      g.lineStyle(2.5, 0x3b2517, 1);
      g.strokeRect(house.x - 40, house.y - 8, 19, 18);
      g.strokeRect(house.x + 20, house.y - 8, 19, 18);
      g.lineBetween(house.x - 30.5, house.y - 7, house.x - 30.5, house.y + 9);
      g.lineBetween(house.x + 29.5, house.y - 7, house.x + 29.5, house.y + 9);

      // Flower box under left window
      g.fillStyle(0x4d7e3e, 1).fillRect(house.x - 42, house.y + 10, 23, 7);
      g.fillStyle(0xeb6b7f, 1).fillCircle(house.x - 36, house.y + 11, 3);
      g.fillStyle(0xf5d259, 1).fillCircle(house.x - 26, house.y + 11, 3);

      // Stacked firewood or barrels beside house
      g.fillStyle(0x6e472b, 1).fillRoundedRect(house.x + 56, house.y + 18, 16, 22, 4);
      g.fillStyle(0xa8764b, 1).fillRect(house.x + 56, house.y + 24, 16, 3);

      this.addObstacle(house.x, house.y + 12, 98, 54);
    }

    // Wooden nameplate plaque below house
    this.add.text(house.x, house.y + 64, `${number}. ${house.label}`, {
      fontFamily: "sans-serif",
      fontSize: "15px",
      fontStyle: "bold",
      color: "#fff8e7",
      backgroundColor: "#3b2818",
      padding: { x: 9, y: 4 }
    }).setOrigin(0.5).setDepth(house.y + 15);

    // Stage number / completion badge
    const badgeBg = this.add.circle(house.x, house.y - 96, 15, 0xf2cd6a)
      .setStrokeStyle(2.5, 0x4b3319)
      .setDepth(house.y + 18);
    const badgeText = this.add.text(house.x, house.y - 96, String(number), {
      fontFamily: "sans-serif",
      fontSize: "14px",
      color: "#382410",
      fontStyle: "bold"
    }).setOrigin(0.5).setDepth(house.y + 19);

    // Guidance beacon for next recommended house
    const beaconBg = this.add.circle(0, 0, 14, 0xffdf7a).setStrokeStyle(2, 0x734a12);
    const beaconIcon = this.add.text(0, 0, "★", {
      fontFamily: "sans-serif",
      fontSize: "15px",
      color: "#6b3e08",
      fontStyle: "bold"
    }).setOrigin(0.5);
    const guidanceBeacon = this.add.container(house.x, house.y - 126, [beaconBg, beaconIcon])
      .setDepth(house.y + 25)
      .setVisible(false);

    // Make house clickable/tappable on canvas for direct pointer interaction
    const hitZone = this.add.zone(house.x, house.y - 10, 130, 130)
      .setDepth(house.y + 20)
      .setInteractive({ useHandCursor: true });
    hitZone.on("pointerdown", () => {
      if (this.paused) return;
      const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, house.x, house.y + 38);
      if (dist < 165) {
        emitKingdomEvent("kingdom:interact", { stageId: house.stageId, label: house.label });
      } else {
        this.prompt.setText(`Aproxime-se de ${house.label} para entrar`)
          .setPosition(this.scale.width / 2, this.scale.height - 84)
          .setVisible(true);
      }
    });

    return { house, badgeBg, badgeText, guidanceBeacon, chimneySmoke };
  }

  private createPlayer(x: number, y: number) {
    const shadow = this.add.ellipse(0, 20, 38, 15, 0x17291b, 0.42);
    const leftBoot = this.add.ellipse(-8, 14, 12, 9, 0x49301f).setStrokeStyle(1.5, 0x24180f);
    const rightBoot = this.add.ellipse(8, 14, 12, 9, 0x49301f).setStrokeStyle(1.5, 0x24180f);
    const legs = this.add.rectangle(0, 10, 19, 12, 0x4d6680).setStrokeStyle(1.5, 0x26384a);
    const tunic = this.add.ellipse(0, 1, 31, 34, 0x2e6d91).setStrokeStyle(2.5, 0xf4d58a);
    const tunicPanel = this.add.triangle(0, 10, -12, -5, 12, -5, 0, 15, 0x245574);
    const belt = this.add.rectangle(0, 5, 25, 5, 0x8b5a2b).setStrokeStyle(1, 0x4a2d18);
    const buckle = this.add.rectangle(0, 5, 5, 5, 0xf1c75b).setStrokeStyle(1, 0x6c4a1c);
    const backpack = this.add.rectangle(-15, 1, 9, 18, 0x9a6234).setStrokeStyle(2, 0x54351f);
    const head = this.add.circle(0, -20, 12, 0xf2c69b).setStrokeStyle(2, 0x543724);
    const hair = this.add.ellipse(0, -28, 22, 10, 0x70452b);
    const fringe = this.add.triangle(-5, -25, -8, -5, 5, -8, 2, 2, 0x70452b);
    const ear = this.add.circle(-11, -19, 3, 0xe7ad83);
    const eye = this.add.circle(-4, -19, 1.8, 0x2a1d14);
    const eye2 = this.add.circle(4, -19, 1.8, 0x2a1d14);
    const smile = this.add.arc(0, -15, 5, 20, 160, false, 0x8f4e3e).setStrokeStyle(1.3, 0x8f4e3e);
    const hatBrim = this.add.ellipse(0, -29, 30, 8, 0x65478e).setStrokeStyle(2, 0xf0d27d);
    const hatCone = this.add.triangle(0, -39, -10, 9, 0, -14, 10, 9, 0x8060b1).setStrokeStyle(2, 0xf0d27d);
    const feather = this.add.ellipse(8, -44, 6, 15, 0xe65e55).setAngle(28);

    this.playerBodyVisual = this.add.container(0, 0, [backpack, legs, leftBoot, rightBoot, tunic, tunicPanel, belt, buckle, head, ear, hair, fringe, eye, eye2, smile, hatBrim, hatCone, feather]);
    return this.add.container(x, y, [shadow, this.playerBodyVisual]).setDepth(y);
  }

  private drawVillageCharacters() {
    const makeVillager = (x: number, y: number, tunicColor: number, hairColor: number, hatColor?: number) => {
      const shadow = this.add.ellipse(0, 17, 31, 12, 0x1d2c1d, 0.35);
      const body = this.add.ellipse(0, 2, 25, 29, tunicColor).setStrokeStyle(2, 0x49321f);
      const belt = this.add.rectangle(0, 7, 19, 4, 0x76502b);
      const head = this.add.circle(0, -17, 10, 0xf0c49a).setStrokeStyle(1.5, 0x65452d);
      const hair = this.add.ellipse(0, -24, 19, 9, hairColor);
      const eye = this.add.circle(-3, -17, 1.3, 0x2b2018);
      const eye2 = this.add.circle(3, -17, 1.3, 0x2b2018);
      const hat = hatColor === undefined ? null : this.add.ellipse(0, -27, 25, 8, hatColor).setStrokeStyle(1.5, 0x4a321d);
      const cap = hatColor === undefined ? null : this.add.triangle(0, -32, -8, 6, 0, -10, 8, 6, hatColor);
      const parts = [shadow, body, belt, head, hair, eye, eye2, ...(hat ? [hat] : []), ...(cap ? [cap] : [])];
      const villager = this.add.container(x, y, parts).setDepth(y);
      this.villagers.push(villager);
      this.add.circle(x, y - 36, 3, 0xffe49a, 0.85).setDepth(y + 1);
    };

    makeVillager(640, 575, 0x9b5548, 0x563521, 0x477c54);
    makeVillager(1050, 585, 0x4d7897, 0x6b432a);
    makeVillager(455, 650, 0xc18a43, 0x493020, 0x9a4938);
    makeVillager(1280, 575, 0x7b659d, 0x4d3023);
    makeVillager(900, 820, 0x6d985e, 0x80502f, 0x426b87);
  }

  private applySyncState(payload: SceneSyncPayload) {
    this.completedStages = new Set(payload.completedStages);
    this.nextStageId = payload.nextStageId;
    this.reduceMotion = payload.reduceMotion;
    this.showGuidance = payload.showGuidance;
    this.refreshHouseIndicators();
  }

  private refreshHouseIndicators() {
    this.houseVisuals.forEach((visual, index) => {
      const done = this.completedStages.has(visual.house.stageId);
      const isNext = !done && visual.house.stageId === this.nextStageId && this.showGuidance;

      if (done) {
        visual.badgeBg.setFillStyle(0x499a5f).setStrokeStyle(2.5, 0xfff3c4);
        visual.badgeText.setText("✓").setColor("#ffffff");
      } else {
        visual.badgeBg.setFillStyle(0xf2cd6a).setStrokeStyle(2.5, 0x4b3319);
        visual.badgeText.setText(String(index + 1)).setColor("#382410");
      }
      visual.guidanceBeacon.setVisible(isNext);
    });
  }

  public setPaused(paused: boolean) {
    this.paused = paused;
    if (this.player?.body) {
      const body = this.player.body as Phaser.Physics.Arcade.Body;
      body.setVelocity(0, 0);
    }
    if (this.input?.keyboard) {
      this.input.keyboard.enabled = !paused;
      if (paused) {
        this.input.keyboard.resetKeys();
        this.virtualInput = { left: false, right: false, up: false, down: false };
      }
    }
    if (this.physics?.world) {
      if (paused) this.physics.world.pause();
      else this.physics.world.resume();
    }
    if (paused && this.prompt) {
      this.prompt.setVisible(false);
    }
  }

  private triggerInteract() {
    if (this.paused || !this.nearHouse) return;
    emitKingdomEvent("kingdom:interact", {
      stageId: this.nearHouse.stageId,
      label: this.nearHouse.label
    });
  }

  update(_time: number, delta: number) {
    if (this.paused) return;

    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const left = this.cursors.left.isDown || this.keys.A.isDown || this.virtualInput.left;
    const right = this.cursors.right.isDown || this.keys.D.isDown || this.virtualInput.right;
    const up = this.cursors.up.isDown || this.keys.W.isDown || this.virtualInput.up;
    const down = this.cursors.down.isDown || this.keys.S.isDown || this.virtualInput.down;

    let vx = 0;
    let vy = 0;
    if (left) vx = -this.moveSpeed;
    else if (right) vx = this.moveSpeed;
    if (up) vy = -this.moveSpeed;
    else if (down) vy = this.moveSpeed;
    if (vx !== 0 && vy !== 0) {
      vx *= 0.7071;
      vy *= 0.7071;
    }

    body.setVelocity(vx, vy);
    this.player.setDepth(this.player.y);

    // Gentle animations when reduceMotion is off
    if (!this.reduceMotion) {
      this.animClock += delta * 0.004;
      const isMoving = vx !== 0 || vy !== 0;
      this.playerBodyVisual.y = isMoving ? Math.sin(this.animClock * 3.5) * 2.5 : 0;

      if (this.fountainRipple) {
        const pulse = (this.animClock * 0.6) % 1;
        this.fountainRipple.setScale(0.6 + pulse * 0.9).setAlpha(0.85 * (1 - pulse));
      }

      if (this.chicken) {
        this.chicken.x = 765 + Math.sin(this.animClock * 0.45) * 18;
      }
      this.villagers.forEach((villager, index) => {
        villager.y += Math.sin(this.animClock * 1.4 + index * 1.7) * 0.035;
      });

      for (const visual of this.houseVisuals) {
        if (visual.guidanceBeacon.visible) {
          visual.guidanceBeacon.y = visual.house.y - 126 + Math.sin(this.animClock * 1.6) * 4;
        }
        visual.chimneySmoke?.forEach((puff, idx) => {
          const offset = (this.animClock * 0.5 + idx * 0.33) % 1;
          puff.y = visual.house.y - 82 - offset * 28;
          puff.setAlpha(0.75 * (1 - offset));
        });
      }
    } else {
      this.playerBodyVisual.y = 0;
    }

    // Nearby house detection
    this.nearHouse = null;
    let nearest = Infinity;
    for (const house of this.houses) {
      const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, house.x, house.y + 42);
      if (distance < 125 && distance < nearest) {
        nearest = distance;
        this.nearHouse = house;
      }
    }

    const nearStageId = this.nearHouse?.stageId ?? null;
    if (nearStageId !== this.lastEmittedNearStageId) {
      this.lastEmittedNearStageId = nearStageId;
      emitKingdomEvent(
        "kingdom:near-house",
        this.nearHouse ? { stageId: this.nearHouse.stageId, label: this.nearHouse.label } : null
      );
    }

    if (this.nearHouse) {
      this.prompt
        .setText(`E ou Toque  •  Entrar em ${this.nearHouse.label}`)
        .setPosition(this.scale.width / 2, this.scale.height - 40)
        .setVisible(true);
      if (Phaser.Input.Keyboard.JustDown(this.interactKey)) {
        this.triggerInteract();
      }
    } else {
      this.prompt.setVisible(false);
    }
  }
}
