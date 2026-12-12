import { useCallback, useEffect, useState } from "react";
import {
  Award, Check, ChevronRight, Coins, Compass, Crown, Gamepad2, Heart,
  LockKeyhole, LogIn, Map, ScrollText, Settings, Shield, Sparkles, Star,
  Trash2, UserRound, Volume2, VolumeX
} from "lucide-react";
import ConfirmResetModal from "./components/ConfirmResetModal";
import GameCanvas from "./components/GameCanvas";
import InventoryModal from "./components/InventoryModal";
import MapModal from "./components/MapModal";
import ParentGateModal from "./components/ParentGateModal";
import StageModal from "./components/StageModal";
import TouchControls from "./components/TouchControls";
import { getStage } from "./data/stages";
import { regions } from "./data/world";
import { onKingdomEvent, type NearHousePayload } from "./lib/events";
import {
  applyStageCompletion,
  getAchievementLabel,
  getNextRecommendedStage,
  getRegionProgress,
  getVillageSkillMastery,
  recordStageAttempt
} from "./lib/progression";
import { playSound } from "./lib/sound";
import { defaultPlayer, loadGame, resetGame, saveGame } from "./lib/storage";
import type { PlayerProfile, SavedGame, Stage } from "./types";

type Screen = "landing" | "login" | "parent" | "game" | "settings";

const REGION_ICONS = ["🏡", "🌲", "⛵", "⛰️", "🏰"];

export default function App() {
  const [game, setGame] = useState<SavedGame>(() => loadGame());
  const [screen, setScreen] = useState<Screen>("landing");
  const [stageId, setStageId] = useState<string | null>(null);
  const [toast, setToast] = useState("");
  const [loginName, setLoginName] = useState(() => loadGame().parentName || "Responsável");
  const [nickname, setNickname] = useState(() => loadGame().player.nickname);
  const [showMap, setShowMap] = useState(false);
  const [showInventory, setShowInventory] = useState(false);
  const [showParentGate, setShowParentGate] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [parentUnlocked, setParentUnlocked] = useState(false);
  const [nearHouse, setNearHouse] = useState<NearHousePayload | null>(null);
  const [showTouchPad, setShowTouchPad] = useState(() => {
    if (typeof window === "undefined") return true;
    return window.matchMedia("(pointer: coarse)").matches || window.innerWidth <= 960;
  });

  const player = game.player;

  useEffect(() => {
    saveGame(game);
  }, [game]);

  const closeAllModals = useCallback(() => {
    setStageId(null);
    setShowMap(false);
    setShowInventory(false);
    setShowParentGate(false);
    setShowResetConfirm(false);
  }, []);

  const navigateTo = useCallback(
    (nextScreen: Screen) => {
      closeAllModals();
      setNearHouse(null);
      setScreen(nextScreen);
    },
    [closeAllModals]
  );

  const openParentArea = useCallback(() => {
    closeAllModals();
    if (parentUnlocked) {
      setScreen("parent");
    } else {
      setShowParentGate(true);
    }
  }, [closeAllModals, parentUnlocked]);

  useEffect(() => {
    const offInteract = onKingdomEvent("kingdom:interact", detail => {
      playSound("interact", player.settings.soundEnabled);
      setShowMap(false);
      setShowInventory(false);
      setStageId(detail.stageId);
    });
    const offNear = onKingdomEvent("kingdom:near-house", detail => {
      setNearHouse(detail);
    });
    const offMenu = onKingdomEvent("kingdom:menu", () => {
      navigateTo("settings");
    });
    const offMap = onKingdomEvent("kingdom:map", () => {
      setStageId(null);
      setShowInventory(false);
      setShowMap(true);
    });
    const offInventory = onKingdomEvent("kingdom:inventory", () => {
      setStageId(null);
      setShowMap(false);
      setShowInventory(true);
    });

    return () => {
      offInteract();
      offNear();
      offMenu();
      offMap();
      offInventory();
    };
  }, [navigateTo, player.settings.soundEnabled]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(""), 3200);
    return () => window.clearTimeout(id);
  }, [toast]);

  const activeStage = stageId ? getStage(stageId) : undefined;
  const villageProgress = getRegionProgress("village", player.completedStages);
  const completedCount = villageProgress.completed;
  const nextStage = getNextRecommendedStage(player.completedStages);
  const skillMasteries = getVillageSkillMastery(player);
  const hasOpenModal = Boolean(activeStage || showMap || showInventory || showParentGate || showResetConfirm);

  function updatePlayer(updater: (current: PlayerProfile) => PlayerProfile) {
    setGame(current => ({ ...current, player: updater(current.player) }));
  }

  function enterDemo() {
    setLoginName(game.parentName || "Responsável");
    setNickname(game.player.nickname || "Aventureiro");
    navigateTo("login");
  }

  function startGame() {
    playSound("interact", player.settings.soundEnabled);
    const trimmedParent = loginName.trim() || "Responsável";
    const trimmedNickname = nickname.trim() || "Aventureiro";
    setGame(current => ({
      ...current,
      parentName: trimmedParent,
      player: { ...current.player, nickname: trimmedNickname }
    }));
    navigateTo("game");
  }

  function handleAttempt(payload: {
    stage: Stage;
    selectedAnswer: number;
    correct: boolean;
    attemptNumber: number;
    hintsUsed: number;
  }) {
    updatePlayer(current =>
      recordStageAttempt(current, payload.stage, {
        selectedAnswer: payload.selectedAnswer,
        correct: payload.correct,
        attemptNumber: payload.attemptNumber,
        hintsUsed: payload.hintsUsed
      })
    );
  }

  function completeStage(stage: Stage) {
    updatePlayer(current => applyStageCompletion(current, stage));
    setStageId(null);
    setToast(`Etapa concluída! +${stage.xp} XP e +${stage.coins} moedas.`);
  }

  function updateSetting(key: keyof PlayerProfile["settings"], value: boolean) {
    updatePlayer(current => ({
      ...current,
      settings: { ...current.settings, [key]: value }
    }));
  }

  function handleResetAllData() {
    resetGame();
    const fresh: SavedGame = { parentName: "Responsável", player: defaultPlayer() };
    setGame(fresh);
    setLoginName(fresh.parentName);
    setNickname(fresh.player.nickname);
    setParentUnlocked(false);
    navigateTo("landing");
    setToast("Todos os dados locais foram apagados.");
  }

  const recentAttempts = [...player.attempts].reverse().slice(0, 12);

  return (
    <div className={`app-shell ${player.settings.reduceMotion ? "reduce-motion" : ""}`}>
      <a className="skip-link" href="#main-content">
        Pular para o conteúdo principal
      </a>

      {screen === "landing" && (
        <main id="main-content" className="landing-page">
          <header className="public-header">
            <div className="brand">
              <span className="brand-mark" aria-hidden="true">✦</span> REINO DOS NÚMEROS
            </div>
            <nav aria-label="Navegação principal">
              <a href="#universo">O reino</a>
              <a href="#aprendizagem">Aprendizagem</a>
              <a href="#responsaveis">Responsáveis</a>
            </nav>
            <button type="button" className="button outline-light" onClick={enterDemo}>
              <LogIn size={16} aria-hidden="true" /> Entrar
            </button>
          </header>

          <section className="hero">
            <div className="hero-copy">
              <span className="hero-tag">
                <Sparkles size={15} aria-hidden="true" /> AVENTURA EDUCATIVA MEDIEVAL
              </span>
              <h1>
                A magia está<br />
                <em>em aprender.</em>
              </h1>
              <p>
                Explore uma vila medieval encantada, ajude moradores e descubra a matemática em pequenas missões feitas para aprender no seu ritmo.
              </p>
              <div className="hero-actions">
                <button type="button" className="button gold-button" onClick={enterDemo}>
                  <Gamepad2 size={18} aria-hidden="true" /> Começar aventura
                </button>
                <a className="text-link" href="#universo">
                  Conhecer o reino <ChevronRight size={16} aria-hidden="true" />
                </a>
              </div>
              <div className="hero-footnote">
                <Shield size={15} aria-hidden="true" /> Experiência individual • Sem cronômetro • No seu ritmo
              </div>
            </div>

            <div className="hero-art" role="img" aria-label="Ilustração medieval com castelo, colinas, mago e dragão em Eldoria">
              <div className="floating-star star-one" aria-hidden="true">✦</div>
              <div className="floating-star star-two" aria-hidden="true">✧</div>
              <div className="castle-art" aria-hidden="true">
                <div className="castle-tower left"></div>
                <div className="castle-main">
                  <div className="castle-door"></div>
                </div>
                <div className="castle-tower right"></div>
              </div>
              <div className="hero-hill hill-one" aria-hidden="true"></div>
              <div className="hero-hill hill-two" aria-hidden="true"></div>
              <div className="hero-character" aria-hidden="true">🧙</div>
              <div className="hero-dragon" aria-hidden="true">🐉</div>
              <div className="art-label">ELDORIA · UM MUNDO DE DESCOBERTAS</div>
            </div>
          </section>

          <section className="world-strip" id="universo">
            <div className="section-heading">
              <span>EXPLORE ELDORIA</span>
              <h2>Cinco regiões. Muitas descobertas.</h2>
              <p>Cada região do mapa guarda uma nova habilidade matemática para explorar.</p>
            </div>
            <div className="region-preview-grid">
              {regions.map((region, index) => {
                const progress = getRegionProgress(region.id, player.completedStages);
                const locked = !region.unlocked || !progress.implemented;
                return (
                  <article className={`region-preview ${locked ? "locked-preview" : ""}`} key={region.id}>
                    <div className="region-preview-icon" aria-hidden="true">
                      {REGION_ICONS[index]}
                    </div>
                    <div>
                      <h3>{region.name}</h3>
                      <p>{progress.implemented ? `${progress.total} missões disponíveis` : region.subtitle}</p>
                    </div>
                    {locked && <LockKeyhole size={16} aria-label="Região futura" />}
                  </article>
                );
              })}
            </div>
          </section>

          <section className="learning-strip" id="aprendizagem">
            <div>
              <span className="eyebrow">APRENDER JOGANDO</span>
              <h2>Conhecimento que vira aventura.</h2>
              <p>
                As missões acontecem dentro da vila: colher maçãs com o mago, contar pássaros no celeiro, consertar a ponte do riacho e organizar o mercadinho.
              </p>
            </div>
            <div className="learning-cards">
              <div>
                <span aria-hidden="true">🍎</span>
                <b>Observar e contar</b>
                <small>Objetos clicáveis ajudam a visualizar cada quantidade.</small>
              </div>
              <div>
                <span aria-hidden="true">💡</span>
                <b>Dicas em níveis</b>
                <small>Assistência gradual passo a passo sem punição por erro.</small>
              </div>
              <div>
                <span aria-hidden="true">🌟</span>
                <b>Conquistar no seu ritmo</b>
                <small>Ganhe XP, moedas e registre cada descoberta.</small>
              </div>
            </div>
          </section>

          <section className="parent-strip" id="responsaveis">
            <div className="parent-icon" aria-hidden="true">
              <Heart size={30} />
            </div>
            <div>
              <span className="eyebrow">PARA QUEM ACOMPANHA</span>
              <h2>Uma jornada que respeita cada ritmo.</h2>
              <p>
                Preferências de acessibilidade, trava do responsável e registro de tentativas por habilidade.
              </p>
            </div>
            <button type="button" className="button primary" onClick={enterDemo}>
              Acessar demonstração <ChevronRight size={17} aria-hidden="true" />
            </button>
          </section>

          <footer className="site-footer">
            <span>✦ REINO DOS NÚMEROS</span>
            <small>Projeto demonstrativo de RPG educativo • 2026</small>
          </footer>
        </main>
      )}

      {screen === "login" && (
        <main id="main-content" className="auth-page">
          <button type="button" className="back-link" onClick={() => navigateTo("landing")}>
            ← Voltar ao início
          </button>
          <section className="auth-card parchment-card">
            <div className="auth-emblem" aria-hidden="true">🏰</div>
            <span className="eyebrow">PORTAL DE ELDORIA</span>
            <h1>Prepare sua aventura</h1>
            <p>Esta versão está em modo demonstrativo. Confirme os nomes para entrar na vila.</p>
            <label>
              Nome do responsável
              <input
                value={loginName}
                onChange={e => setLoginName(e.target.value)}
                placeholder="Como podemos chamar você?"
              />
            </label>
            <label>
              Nome do aventureiro
              <input
                value={nickname}
                onChange={e => setNickname(e.target.value)}
                placeholder="Nome ou apelido da criança"
              />
            </label>
            <button type="button" className="button primary full-button" onClick={startGame}>
              Entrar no reino <ChevronRight size={18} aria-hidden="true" />
            </button>
            <div className="demo-note">
              <Shield size={15} aria-hidden="true" /> Nenhuma conta externa é criada nesta demonstração. Os dados ficam salvos apenas neste navegador.
            </div>
          </section>
        </main>
      )}

      {screen === "game" && (
        <main id="main-content" className="game-page">
          <header className="game-header">
            <button type="button" className="brand game-brand" onClick={() => navigateTo("landing")}>
              <span className="brand-mark" aria-hidden="true">✦</span> REINO DOS NÚMEROS
            </button>

            <div className="game-header-stats" aria-label="Resumo do aventureiro">
              <span className="hud-pill">
                <Star size={16} aria-hidden="true" /> Nível {player.level}
              </span>
              <span className="hud-pill">
                <Coins size={16} aria-hidden="true" /> {player.coins} moedas
              </span>
              <span className="hud-pill">
                <Sparkles size={16} aria-hidden="true" /> {player.xp} XP
              </span>
            </div>

            <div className="header-actions">
              <button
                type="button"
                className="icon-button"
                title={player.settings.soundEnabled ? "Silenciar sons" : "Ativar sons"}
                aria-label={player.settings.soundEnabled ? "Silenciar efeitos sonoros" : "Ativar efeitos sonoros"}
                aria-pressed={player.settings.soundEnabled}
                onClick={() => updateSetting("soundEnabled", !player.settings.soundEnabled)}
              >
                {player.settings.soundEnabled ? <Volume2 size={19} aria-hidden="true" /> : <VolumeX size={19} aria-hidden="true" />}
              </button>
              <button
                type="button"
                className="icon-button"
                title="Controles na tela"
                aria-label={showTouchPad ? "Ocultar controles na tela" : "Mostrar controles na tela"}
                aria-pressed={showTouchPad}
                onClick={() => setShowTouchPad(v => !v)}
              >
                <Gamepad2 size={19} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="icon-button"
                title="Mapa das regiões (M)"
                aria-label="Abrir mapa das regiões"
                onClick={() => {
                  closeAllModals();
                  setShowMap(true);
                }}
              >
                <Map size={19} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="icon-button"
                title="Inventário (I)"
                aria-label="Abrir mochila do aventureiro"
                onClick={() => {
                  closeAllModals();
                  setShowInventory(true);
                }}
              >
                <span aria-hidden="true">🎒</span>
              </button>
              <button
                type="button"
                className="icon-button"
                title="Configurações (Esc)"
                aria-label="Abrir configurações"
                onClick={() => navigateTo("settings")}
              >
                <Settings size={19} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="icon-button"
                title="Área do responsável"
                aria-label="Abrir área do responsável"
                onClick={openParentArea}
              >
                <UserRound size={19} aria-hidden="true" />
              </button>
            </div>
          </header>

          <div className="game-layout">
            <aside className="game-sidebar" aria-label="Diário de missões">
              <div className="player-mini">
                <div className="avatar-circle" aria-hidden="true">{player.avatar}</div>
                <div>
                  <b>{player.nickname}</b>
                  <small>Aprendiz de Eldoria</small>
                </div>
              </div>

              <div className="sidebar-progress">
                <div className="progress-label">
                  <span>Vila dos Aprendizes</span>
                  <b>{completedCount}/{villageProgress.total}</b>
                </div>
                <div
                  className="progress-track"
                  role="progressbar"
                  aria-label="Progresso na Vila dos Aprendizes"
                  aria-valuenow={villageProgress.percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <i style={{ width: `${villageProgress.percent}%` }} />
                </div>
              </div>

              <div className="sidebar-section">
                <span className="eyebrow">
                  <ScrollText size={13} aria-hidden="true" /> {player.settings.showGuidance ? "PRÓXIMA MISSÃO SUGERIDA" : "DIÁRIO DA VILA"}
                </span>
                <div className={`quest-card ${player.settings.showGuidance ? "guided" : ""}`}>
                  <span aria-hidden="true">{nextStage.npcAvatar}</span>
                  <div>
                    <b>{nextStage.title}</b>
                    <small>{nextStage.locationLabel} • {nextStage.subject}</small>
                  </div>
                </div>
                <button
                  type="button"
                  className="sidebar-action"
                  onClick={() => {
                    closeAllModals();
                    setStageId(nextStage.id);
                  }}
                >
                  Abrir atividade <ChevronRight size={15} aria-hidden="true" />
                </button>
              </div>

              <div className="sidebar-section controls-guide">
                <span className="eyebrow">CONTROLES</span>
                <div className="key-guide" aria-label="Teclas W A S D ou setas para movimentar">
                  <span>W</span><span>A</span><span>S</span><span>D</span>
                  <small>Movimentar</small>
                </div>
                <p className="control-note"><kbd>E</kbd> Entrar na construção</p>
                <p className="control-note"><kbd>M</kbd> Mapa do reino</p>
                <p className="control-note"><kbd>I</kbd> Mochila e itens</p>
                <p className="control-note"><kbd>Esc</kbd> Preferências</p>
              </div>

              <button type="button" className="sidebar-bottom" onClick={openParentArea}>
                <Shield size={16} aria-hidden="true" /> Área do responsável
              </button>
            </aside>

            <section className="game-world">
              <div className="world-topline">
                <div>
                  <span className="eyebrow">ELDORIA · REGIÃO 01</span>
                  <h1>Vila dos Aprendizes</h1>
                </div>
                <div className="world-badges">
                  <span className="weather-pill">☀ Dia tranquilo</span>
                  <button
                    type="button"
                    className="region-map-trigger"
                    onClick={() => {
                      closeAllModals();
                      setShowMap(true);
                    }}
                  >
                    <Map size={16} aria-hidden="true" /> Regiões
                  </button>
                </div>
              </div>

              <div className="canvas-frame">
                <GameCanvas
                  paused={hasOpenModal}
                  completedStages={player.completedStages}
                  nextStageId={nextStage.id}
                  reduceMotion={player.settings.reduceMotion}
                  showGuidance={player.settings.showGuidance}
                />
                {player.settings.showGuidance && (
                  <div className="map-hint">
                    <Compass size={16} aria-hidden="true" />
                    <span>
                      {nearHouse
                        ? `Perto de ${nearHouse.label}: pressione E ou toque em Entrar.`
                        : "Siga pela praça da fonte até a estrela dourada e pressione E perto das casas."}
                    </span>
                  </div>
                )}
              </div>

              {showTouchPad && (
                <TouchControls disabled={hasOpenModal} nearHouse={nearHouse} />
              )}
            </section>
          </div>
        </main>
      )}

      {screen === "parent" && (
        <main id="main-content" className="dashboard-page">
          <header className="dashboard-header">
            <button type="button" className="brand" onClick={() => navigateTo("landing")}>
              <span className="brand-mark" aria-hidden="true">✦</span> REINO DOS NÚMEROS
            </button>
            <div className="dashboard-header-actions">
              <button
                type="button"
                className="button secondary"
                onClick={() => {
                  setParentUnlocked(false);
                  navigateTo("game");
                }}
              >
                <LockKeyhole size={16} aria-hidden="true" /> Bloquear área
              </button>
              <button type="button" className="button primary" onClick={() => navigateTo("game")}>
                <Gamepad2 size={16} aria-hidden="true" /> Voltar ao jogo
              </button>
            </div>
          </header>

          <div className="dashboard-content">
            <span className="eyebrow">ÁREA DO RESPONSÁVEL</span>
            <h1>Olá, {game.parentName}!</h1>
            <p className="muted">Acompanhe a jornada de {player.nickname} em Eldoria sem pressa e sem competição.</p>

            <div className="metric-grid">
              <div className="metric-card">
                <span aria-hidden="true">⭐</span>
                <b>{player.level}</b>
                <small>Nível atual</small>
              </div>
              <div className="metric-card">
                <span aria-hidden="true">📚</span>
                <b>{completedCount}/{villageProgress.total}</b>
                <small>Etapas da vila</small>
              </div>
              <div className="metric-card">
                <span aria-hidden="true">✨</span>
                <b>{player.xp}</b>
                <small>Experiência (XP)</small>
              </div>
              <div className="metric-card">
                <span aria-hidden="true">📝</span>
                <b>{player.attempts.length}</b>
                <small>Tentativas registradas</small>
              </div>
            </div>

            <section className="dashboard-panel">
              <h2>Progresso por região</h2>
              {regions.map((region, index) => {
                const progress = getRegionProgress(region.id, player.completedStages);
                return (
                  <div className="region-progress-row" key={region.id}>
                    <span>
                      <span aria-hidden="true">{REGION_ICONS[index]}</span> {region.name}
                    </span>
                    <div
                      className="progress-track"
                      role="progressbar"
                      aria-label={`Progresso em ${region.name}`}
                      aria-valuenow={progress.percent}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <i style={{ width: `${progress.percent}%` }} />
                    </div>
                    <small>
                      {progress.implemented
                        ? `${progress.completed}/${progress.total}`
                        : "Em breve"}
                    </small>
                  </div>
                );
              })}
            </section>

            <section className="dashboard-panel">
              <h2>Habilidades e domínio</h2>
              <div className="skills-mastery-grid">
                {skillMasteries.map(skill => (
                  <div className="skill-mastery-card" key={skill.skillId}>
                    <div className="skill-mastery-head">
                      <b>{skill.name}</b>
                      <span className="mastery-badge">{skill.masteryLabel}</span>
                    </div>
                    <div
                      className="progress-track"
                      role="progressbar"
                      aria-label={`Domínio em ${skill.name}`}
                      aria-valuenow={skill.progress}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <i style={{ width: `${skill.progress}%` }} />
                    </div>
                    <small className="muted">
                      {skill.attemptsCount} tentativas • {skill.correctCount} acertos • {skill.hintsUsedTotal} dicas usadas
                    </small>
                  </div>
                ))}
              </div>
            </section>

            <section className="dashboard-panel">
              <h2>Registro de tentativas recentes</h2>
              {recentAttempts.length === 0 ? (
                <p className="muted">
                  Nenhuma tentativa registrada ainda. Quando {player.nickname} responder às atividades da vila, o histórico aparecerá aqui.
                </p>
              ) : (
                <div className="attempts-list">
                  {recentAttempts.map(attempt => {
                    const stage = getStage(attempt.stageId);
                    return (
                      <div className="history-row" key={attempt.id}>
                        <span className={`attempt-badge ${attempt.correct ? "ok" : "retry"}`}>
                          {attempt.correct ? "Acertou" : "Tentativa"}
                        </span>
                        <div>
                          <b>{stage?.title ?? attempt.stageId}</b>
                          <small className="attempt-meta">
                            Resposta: {attempt.selectedAnswer} • Tentativa #{attempt.attemptNumber} • {attempt.hintsUsed} {attempt.hintsUsed === 1 ? "dica" : "dicas"}
                          </small>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="dashboard-panel">
              <div className="panel-title-row">
                <h2>Conquistas da jornada</h2>
                <span className="muted small">{player.achievements.length} desbloqueadas</span>
              </div>
              {player.achievements.length === 0 ? (
                <p className="muted">Conclua a primeira missão na Vila dos Aprendizes para ganhar sua primeira conquista.</p>
              ) : (
                <div className="achievements-row">
                  {player.achievements.map(id => (
                    <span className="achievement-chip" key={id}>
                      <Award size={16} aria-hidden="true" /> {getAchievementLabel(id)}
                    </span>
                  ))}
                </div>
              )}
            </section>

            <section className="dashboard-panel">
              <div className="panel-title-row">
                <h2>Preferências e dados locais</h2>
                <button type="button" className="text-button" onClick={() => navigateTo("settings")}>
                  Editar preferências <ChevronRight size={15} aria-hidden="true" />
                </button>
              </div>
              <p className="muted">
                Personalize movimento reduzido, sons, textos simplificados e orientações visuais, ou limpe os dados salvos neste dispositivo.
              </p>
              <div className="danger-zone">
                <button
                  type="button"
                  className="button danger"
                  onClick={() => setShowResetConfirm(true)}
                >
                  <Trash2 size={16} aria-hidden="true" /> Apagar dados locais
                </button>
              </div>
            </section>
          </div>
        </main>
      )}

      {screen === "settings" && (
        <main id="main-content" className="settings-page">
          <header className="dashboard-header">
            <button type="button" className="brand" onClick={() => navigateTo("game")}>
              ← Voltar ao jogo
            </button>
            <span className="eyebrow">PREFERÊNCIAS DO JOGADOR</span>
          </header>

          <section className="settings-card parchment-card">
            <span className="eyebrow">ACESSIBILIDADE E EXPERIÊNCIA</span>
            <h1>Uma aventura no seu ritmo.</h1>
            <p className="muted">Todas as opções têm efeito imediato no jogo e ficam salvas neste navegador.</p>

            <SettingRow
              title="Reduzir animações"
              description="Diminui transições na interface e desativa movimentos de fumaça, água e salto no mapa."
              checked={player.settings.reduceMotion}
              onChange={v => updateSetting("reduceMotion", v)}
            />
            <SettingRow
              title="Sons do jogo"
              description="Ativa efeitos sonoros suaves ao interagir, pedir dicas e concluir missões."
              checked={player.settings.soundEnabled}
              onChange={v => updateSetting("soundEnabled", v)}
            />
            <SettingRow
              title="Instruções simplificadas"
              description="Exibe enunciados mais curtos e diretos nas atividades da vila."
              checked={player.settings.simplifiedInstructions}
              onChange={v => updateSetting("simplifiedInstructions", v)}
            />
            <SettingRow
              title="Destacar orientações"
              description="Mostra a estrela dourada na próxima casa recomendada e a barra de orientação no mapa."
              checked={player.settings.showGuidance}
              onChange={v => updateSetting("showGuidance", v)}
            />

            <button
              type="button"
              className="button primary full-button"
              onClick={() => {
                navigateTo("game");
                setToast("Preferências salvas.");
              }}
            >
              Salvar e voltar ao mapa
            </button>
          </section>
        </main>
      )}

      {activeStage && (
        <StageModal
          key={activeStage.id}
          stage={activeStage}
          completed={player.completedStages.includes(activeStage.id)}
          simplifiedInstructions={player.settings.simplifiedInstructions}
          soundEnabled={player.settings.soundEnabled}
          onClose={() => setStageId(null)}
          onAttempt={handleAttempt}
          onComplete={completeStage}
        />
      )}

      {showMap && (
        <MapModal
          completedStages={player.completedStages}
          onClose={() => setShowMap(false)}
        />
      )}

      {showInventory && (
        <InventoryModal
          coins={player.coins}
          completedCount={completedCount}
          achievementsCount={player.achievements.length}
          onClose={() => setShowInventory(false)}
        />
      )}

      {showParentGate && (
        <ParentGateModal
          onClose={() => setShowParentGate(false)}
          onSuccess={() => {
            setShowParentGate(false);
            setParentUnlocked(true);
            setScreen("parent");
          }}
        />
      )}

      {showResetConfirm && (
        <ConfirmResetModal
          onClose={() => setShowResetConfirm(false)}
          onConfirm={handleResetAllData}
        />
      )}

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <Crown size={17} aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

function SettingRow({
  title,
  description,
  checked,
  onChange
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="setting-row">
      <span>
        <b>{title}</b>
        <small>{description}</small>
      </span>
      <input
        type="checkbox"
        role="switch"
        aria-checked={checked}
        checked={checked}
        onChange={e => onChange(e.target.checked)}
      />
    </label>
  );
}
