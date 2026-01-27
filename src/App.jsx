import { useEffect, useState, useCallback, useRef } from "react";
import { WorldMap } from "./components/WorldMap.jsx";
import { InteriorMap } from "./components/InteriorMap.jsx";
import { DialogBox } from "./components/dialogs/DialogBox.jsx";
import { QuizDialog } from "./components/dialogs/QuizDialog.jsx";
import { ShopDialog } from "./components/dialogs/ShopDialog.jsx";
import { BattleScreen } from "./components/screens/BattleScreen.jsx";
import { GameOverScreen } from "./components/screens/GameOverScreen.jsx";
import { StartScreen } from "./components/screens/StartScreen.jsx";
import { InventoryPanel } from "./components/panels/InventoryPanel.jsx";
import { EquipmentPanel } from "./components/panels/EquipmentPanel.jsx";
import { ControlsHint } from "./components/ControlsHint.jsx";
import { getInteriorMapForScene, getInteriorPlayerStart } from "./game/interiors.js";
import { createLuceraMap, getTileTypeFromMap, isRandomEncounterTile } from "./game/mapGeneration.js";
import { getNpcDialogAndQuestUpdate, getQuestObjective, getStoryText } from "./game/questData.js";
import { getRandomEnemyForPosition, getEffectiveAttack, getDamageToPlayer } from "./game/enemyData.js";
import { getDoorQuiz } from "./game/quizzes.js";
import {
  TILE_TYPE,
  MAP_WIDTH,
  MAP_HEIGHT,
  ENCOUNTER_CHANCE,
  POTION_PRICE,
  MEGAPOTION_PRICE,
  SAVE_KEY,
  INITIAL_PLAYER_STATS,
  INITIAL_INVENTORY,
  INITIAL_EQUIPMENT,
  INITIAL_DOORS_VISITED,
  INITIAL_MINIBOSS_DEFEATED,
  getExpNeededForLevel,
} from "./game/constants.js";


// =======================
//   COMPONENTE APP
// =======================
export default function App() {
  const [playerName, setPlayerName] = useState("");
  const [playerAvatar, setPlayerAvatar] = useState("hero-blue"); // personaggio di default
  const [mode, setMode] = useState("intro"); // "intro" | "start" | "world" | "dialog" | "battle" | "quiz" | "shop" | "gameover" | "credits"
  const [scene, setScene] = useState("world"); // "world" | "duomo" | "castle" | "villa" | "amphi"
  const [storyStage, setStoryStage] = useState(0);
  const [map] = useState(() => createLuceraMap(MAP_WIDTH, MAP_HEIGHT));
  const sfx = useRef(null);

  const playSound = useCallback((name) => {
    const sounds = sfx.current;
    if (!sounds) return;
    const audio = sounds[name];
    if (!audio) return;

    try {
      audio.currentTime = 0;
      audio.play();

      // Limita i sound effects a 0.8 secondi
      setTimeout(() => {
        if (audio.playing || audio.currentTime > 0) {
          audio.pause();
          audio.currentTime = 0;
        }
      }, 800);
    } catch (e) {
      console.warn("Errore audio:", e);
    }
  }, []);

  useEffect(() => {
    // inizializzo tutti i suoni solo una volta
    // usa path assoluti dalla /public (Vite/CRA)
    const move = new Audio("/sounds/step.mp3");
    const attack = new Audio("/sounds/sword.mp3");
    const hit = new Audio("/sounds/hit.mp3");
    const potion = new Audio("/sounds/potion.mp3");
    const megapotion = new Audio("/sounds/megapotion.mp3");
    const levelup = new Audio("/sounds/level-up.mp3");
    const gameover = new Audio("/sounds/game-over.mp3");
    const victory = new Audio("/sounds/victory.mp3");
    const flee = new Audio("/sounds/run.mp3");

    [move, attack, hit, potion, megapotion, levelup, gameover, victory, flee].forEach(
      (a) => {
        a.volume = 0.7;
      }
    );

    sfx.current = {
      move,
      attack,
      hit,
      potion,
      megapotion,
      levelup,
      gameover,
      victory,
      flee,
    };
  }, []);

  const [player, setPlayer] = useState(() => ({
    x: Math.floor(MAP_WIDTH / 2),
    y: MAP_HEIGHT - 3,
  }));

  // posizione del player nelle mini-mappe
  const [interiorPlayer, setInteriorPlayer] = useState(null);

  const [currentDialog, setCurrentDialog] = useState(null);

  const [playerStats, setPlayerStats] = useState(INITIAL_PLAYER_STATS);

  const [enemyStats, setEnemyStats] = useState(null);
  const [battleStats, setBattleStats] = useState({
    damageDealt: 0,
    damageTaken: 0,
  });

  const [battleTurn, setBattleTurn] = useState(null); // "player" | "enemy"
  const [playerTimer, setPlayerTimer] = useState(0);
  const [enemyCountdown, setEnemyCountdown] = useState(0);
  const [parryQueued, setParryQueued] = useState(false);

  const [inventory, setInventory] = useState(INITIAL_INVENTORY);
  const [equipment, setEquipment] = useState(INITIAL_EQUIPMENT);

  const [showInventory, setShowInventory] = useState(false);
  const [showEquipment, setShowEquipment] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);

  const [coins, setCoins] = useState(0);

  const [playerLevel, setPlayerLevel] = useState(1);
  const [playerExp, setPlayerExp] = useState(0);
  const [playerExpToNext, setPlayerExpToNext] = useState(
    getExpNeededForLevel(1)
  );
  const [levelUpInfo, setLevelUpInfo] = useState(null);

  const [questStep, setQuestStep] = useState(0);
  const [doorsVisited, setDoorsVisited] = useState(INITIAL_DOORS_VISITED);
  const [doorRewards, setDoorRewards] = useState(INITIAL_DOORS_VISITED);

  const [quiz, setQuiz] = useState(null);

  const [minibossDefeated, setMinibossDefeated] = useState(INITIAL_MINIBOSS_DEFEATED);
  const [finalBossDefeated, setFinalBossDefeated] = useState(false);

  const [battleContext, setBattleContext] = useState({
    type: null, // "random" | "miniboss_duomo" | "miniboss_villa" | "miniboss_amphi" | "final_boss"
  });
  const [gameOverReason, setGameOverReason] = useState("death");
  const [isGameOver, setIsGameOver] = useState(false);
  const [allQuestsCompletedShown, setAllQuestsCompletedShown] = useState(false);

  const [hasSave, setHasSave] = useState(false);

  // =======================
  //   EXP + LEVEL UP
  // =======================
  function awardExp(amount) {
    if (amount <= 0) return;

    setPlayerExp((prevExp) => {
      let total = prevExp + amount;

      const baseLevel = playerLevel;
      let newLevel = baseLevel;
      let newExpToNext = playerExpToNext;

      let hpUpTotal = 0;
      let atkUpTotal = 0;

      // permettiamo più level-up di fila se prendi tanta EXP
      while (total >= newExpToNext) {
        total -= newExpToNext;
        newLevel += 1;
        newExpToNext = getExpNeededForLevel(newLevel);
        hpUpTotal += 5; // +5 HP max per livello
        atkUpTotal += 1; // +1 ATT per livello
      }

      if (newLevel !== baseLevel) {
        // aggiorni stats
        setPlayerLevel(newLevel);
        setPlayerExpToNext(newExpToNext);
        setPlayerStats((prev) => ({
          ...prev,
          maxHp: prev.maxHp + hpUpTotal,
          hp: prev.maxHp + hpUpTotal, // cura full
          attack: prev.attack + atkUpTotal,
        }));

        // trigger grafico LEVEL UP
        setLevelUpInfo({ from: baseLevel, to: newLevel });
      }

      return total;
    });
  }

  // auto-hide overlay level up
  useEffect(() => {
    if (!levelUpInfo) return;
    const id = setTimeout(() => {
      setLevelUpInfo(null);
    }, 2000);
    return () => clearTimeout(id);
  }, [levelUpInfo]);

  // =======================
  //   SAVE / LOAD
  // =======================
  useEffect(() => {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      setHasSave(!!raw);
    } catch {
      setHasSave(false);
    }
  }, []);

  function saveGame() {
    try {
      const data = {
        playerName,
        scene,
        player,
        interiorPlayer,
        playerStats,
        inventory,
        equipment,
        coins,
        questStep,
        doorsVisited,
        doorRewards,
        minibossDefeated,
        finalBossDefeated,
        playerLevel,
        playerExp,
        playerExpToNext,
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
      setHasSave(true);
      alert("Partita salvata con successo! 💾");
    } catch (err) {
      console.error("Errore nel salvataggio:", err);
      alert("Errore nel salvataggio della partita.");
    }
  }

  function loadGame() {
    if (mode === "battle") {
      alert("Non puoi caricare durante una battaglia!");
      return;
    }
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) {
        alert("Nessun salvataggio trovato.");
        setHasSave(false);
        return;
      }
      const data = JSON.parse(raw);

      setPlayerName(data.playerName || "");
      setScene(data.scene || "world");
      setPlayer(
        data.player || {
          x: Math.floor(MAP_WIDTH / 2),
          y: MAP_HEIGHT - 3,
        }
      );
      setInteriorPlayer(data.interiorPlayer || null);
      setPlayerStats(data.playerStats || INITIAL_PLAYER_STATS);
      setInventory(data.inventory || INITIAL_INVENTORY);
      setEquipment(data.equipment || INITIAL_EQUIPMENT);
      setCoins(data.coins ?? 0);
      setQuestStep(data.questStep ?? 0);
      setDoorsVisited(data.doorsVisited || INITIAL_DOORS_VISITED);
      setDoorRewards(data.doorRewards || INITIAL_DOORS_VISITED);
      setMinibossDefeated(data.minibossDefeated || INITIAL_MINIBOSS_DEFEATED);
      setFinalBossDefeated(!!data.finalBossDefeated);

      const loadedLevel = data.playerLevel ?? 1;
      setPlayerLevel(loadedLevel);
      setPlayerExp(data.playerExp ?? 0);
      setPlayerExpToNext(
        data.playerExpToNext ?? getExpNeededForLevel(loadedLevel)
      );

      // stato pulito
      setMode("world");
      setCurrentDialog(null);
      setEnemyStats(null);
      setBattleStats({ damageDealt: 0, damageTaken: 0 });
      setBattleTurn(null);
      setParryQueued(false);
      setQuiz(null);
      setBattleContext({ type: null });
      setIsGameOver(false);
      setGameOverReason("death");
      setAllQuestsCompletedShown(false);

      alert("Salvataggio caricato! 🎮");
    } catch (err) {
      console.error("Errore nel caricamento:", err);
      alert("Errore nel caricamento del salvataggio.");
    }
  }

  // =======================
  // RESET GAME / GAME OVER
  // =======================
  function resetGame() {
    setIsGameOver(false);
    setGameOverReason("death");
    setAllQuestsCompletedShown(false);
    setPlayer({
      x: Math.floor(MAP_WIDTH / 2),
      y: MAP_HEIGHT - 3,
    });
    setMode("world");
    setScene("world");
    setCurrentDialog(null);
    setPlayerStats(INITIAL_PLAYER_STATS);
    setEnemyStats(null);
    setBattleStats({ damageDealt: 0, damageTaken: 0 });
    setBattleTurn(null);
    setPlayerTimer(0);
    setEnemyCountdown(0);
    setParryQueued(false);
    setInventory(INITIAL_INVENTORY);
    setEquipment(INITIAL_EQUIPMENT);
    setShowInventory(false);
    setShowEquipment(false);
    setShopOpen(false);
    setCoins(0);
    setQuestStep(0);
    setDoorsVisited(INITIAL_DOORS_VISITED);
    setDoorRewards(INITIAL_DOORS_VISITED);
    setQuiz(null);
    setMinibossDefeated(INITIAL_MINIBOSS_DEFEATED);
    setFinalBossDefeated(false);
    setBattleContext({ type: null });
    setInteriorPlayer(null);

    setPlayerLevel(1);
    setPlayerExp(0);
    setPlayerExpToNext(getExpNeededForLevel(1));
    setStoryStage(0);
  }

  function handleGameOver(reason = "death") {
    if (reason === "death") {
      playSound("gameover");
    }

    setMode("gameover");
    setScene("world");
    setEnemyStats(null);
    setBattleTurn(null);
    setParryQueued(false);
    setIsGameOver(true);
    setGameOverReason(reason);

    // azzero livello/exp al game over
    setPlayerLevel(1);
    setPlayerExp(0);
    setPlayerExpToNext(getExpNeededForLevel(1));
  }

  // =======================
  //   MOVIMENTO + TASTI
  // =======================
  const handleKeyDown = useCallback(
    (e) => {
      // schermata iniziale, intro o game over → nessun movimento
      if (
        mode === "intro" ||
        mode === "start" ||
        mode === "gameover" ||
        mode === "credits"
      ) {
        return;
      }

      // parata con S durante turno nemico
      if (mode === "battle" && battleTurn === "enemy") {
        if (e.key === "s" || e.key === "S") {
          e.preventDefault?.();
          if (equipment.shield === "shield") {
            setParryQueued(true);
          }
          return;
        }
      }

      // modalità bloccate
      if (
        mode === "quiz" ||
        mode === "dialog" ||
        mode === "battle" ||
        mode === "shop"
      ) {
        if (mode === "quiz" && e.key === "Escape") {
          e.preventDefault?.();
          setMode("world");
          setQuiz(null);
        }
        return;
      }

      // toggle inventario / equip (solo world map)
      if (mode === "world" && scene === "world") {
        if (e.key === "i" || e.key === "I") {
          e.preventDefault?.();
          setShowInventory((prev) => !prev);
          return;
        }
        if (e.key === "e" || e.key === "E") {
          e.preventDefault?.();
          setShowEquipment((prev) => !prev);
          return;
        }
      }

      // ESC/Invio negli interni per uscire
      if (scene !== "world" && (e.key === "Enter" || e.key === "Escape")) {
        e.preventDefault?.();
        if (mode === "world") {
          setScene("world");
          setInteriorPlayer(null);
        }
        return;
      }

      // Invio sul mondo per entrare negli interni
      if (scene === "world" && e.key === "Enter") {
        e.preventDefault?.();
        if (mode !== "world") return;

        const tileRaw = map[player.y][player.x];
        const tileType = tileRaw?.type || tileRaw;

        let newScene = null;
        if (tileType === TILE_TYPE.DUOMO) newScene = "duomo";
        else if (tileType === TILE_TYPE.CASTLE) newScene = "castle";
        else if (tileType === TILE_TYPE.VILLA) newScene = "villa";
        else if (tileType === TILE_TYPE.AMPHI) newScene = "amphi";

        if (newScene) {
          setScene(newScene);
          const startPos = getInteriorPlayerStart(newScene);
          setInteriorPlayer(startPos);
        }

        return;
      }

      // movimento (valido sia per world che per interni)
      let dx = 0;
      let dy = 0;

      switch (e.key) {
        case "ArrowUp":
        case "w":
        case "W":
          dy = -1;
          break;
        case "ArrowDown":
        case "s":
        case "S":
          dy = 1;
          break;
        case "ArrowLeft":
        case "a":
        case "A":
          dx = -1;
          break;
        case "ArrowRight":
        case "d":
        case "D":
          dx = 1;
          break;
        default:
          return;
      }

      e.preventDefault?.();

      // =======================
      // MOVIMENTO NEGLI INTERNI
      // =======================
      if (scene !== "world") {
        const interiorMap = getInteriorMapForScene(scene);
        if (!interiorMap || !interiorMap.length) return;

        const rows = interiorMap.length;
        const cols = interiorMap[0].length;

        let current = interiorPlayer;
        if (!current) {
          current = getInteriorPlayerStart(scene);
          setInteriorPlayer(current);
        }

        const newX = current.x + dx;
        const newY = current.y + dy;

        if (newY < 0 || newY >= rows || newX < 0 || newX >= cols) {
          return;
        }

        const tile = interiorMap[newY][newX];
        const tileType = tile?.type || tile;

        if (tileType === TILE_TYPE.WALL) return;

        // Bazar e miniboss nelle minimappe
        if (tileType === TILE_TYPE.NPC && tile?.id) {
          // BAZAR DUOMO
          if (tile.id === "npc_bazar_duomo") {
            setInteriorPlayer({ x: newX, y: newY });
            playSound("move");
            setShopOpen(true);
            setMode("shop");
            return;
          }

          // MINIBOSS scene
          if (scene === "duomo") {
            if (minibossDefeated.duomo) {
              alert("Hai già sconfitto il Mutante del Trending del Duomo!");
              return;
            }
            startBattle("miniboss_duomo", {
              name: "Mutante del Trending del Duomo",
              hp: 22,
              maxHp: 22,
              attack: 4,
            });
            return;
          }

          if (scene === "amphi") {
            if (minibossDefeated.amphi) {
              alert(
                "Hai già sconfitto il Mutante del Trending dell'Anfiteatro!"
              );
              return;
            }
            startBattle("miniboss_amphi", {
              name: "Mutante del Trending dell'Anfiteatro",
              hp: 26,
              maxHp: 26,
              attack: 5,
            });
            return;
          }

          if (scene === "villa") {
            if (minibossDefeated.villa) {
              alert("Hai già sconfitto il Mutante del Trending della Villa!");
              return;
            }
            startBattle("miniboss_villa", {
              name: "Mutante del Trending della Villa",
              hp: 30,
              maxHp: 30,
              attack: 6,
            });
            return;
          }
        }

        // BOSS FINALE nella mini-mappa del castello
        if (tileType === TILE_TYPE.ENEMY && tile?.id === "boss_castello") {
          setInteriorPlayer({ x: newX, y: newY });
          if (finalBossDefeated) {
            setMode("dialog");
            setCurrentDialog({
              text:
                "Hai già sconfitto il Dominatore dei Meme Perduti. Se vuoi ricominciare, premi 'Nuova partita' dal Game Over.",
            });
            return;
          }
          startBattle("final_boss", {
            name: "Dominatore dei Meme Perduti",
            hp: 45,
            maxHp: 45,
            attack: 7,
          });
          return;
        }

        // movimento semplice negli interni
        setInteriorPlayer({ x: newX, y: newY });
        return;
      }

      // =======================
      // MOVIMENTO SULLA MAPPA WORLD
      // =======================
      const newX = player.x + dx;
      const newY = player.y + dy;

      if (
        newY < 0 ||
        newY >= map.length ||
        newX < 0 ||
        newX >= map[0].length
      ) {
        return;
      }

      const tile = map[newY][newX];

      if (tile === TILE_TYPE.WALL) return;

      // NPC
      if (tile?.type === TILE_TYPE.NPC) {
        const npcId = tile.id;

        if (npcId.startsWith("npc_porta_")) {
          const doorKey = npcId.replace("npc_", "");
          setDoorsVisited((prev) => ({
            ...prev,
            [doorKey]: true,
          }));

          if (!doorRewards[doorKey]) {
            const doorQuiz = getDoorQuiz(doorKey);
            if (doorQuiz) {
              setPlayer({ x: newX, y: newY });
              setMode("quiz");
              setQuiz({ doorKey, ...doorQuiz });
              return;
            }
          }
        }

        const { text, newQuestStep, newStoryStage } =
          getNpcDialogAndQuestUpdate(npcId, questStep, storyStage);

        setPlayer({ x: newX, y: newY });
        setMode("dialog");
        setCurrentDialog({ text });
        setQuestStep(newQuestStep);
        setStoryStage(newStoryStage);
        return;
      }

      // random encounter fuori dalle strade
      const tileType = tile?.type || tile;
      if (isRandomEncounterTile(tileType)) {
        if (Math.random() < ENCOUNTER_CHANCE) {
          const enemy = getRandomEnemyForPosition(
            map,
            newX,
            newY,
            playerLevel
          );
          setPlayer({ x: newX, y: newY });
          startBattle("random", enemy);
          return;
        }
      }

      setPlayer({ x: newX, y: newY });
      playSound("move");
    },
    [
      mode,
      scene,
      map,
      player,
      interiorPlayer,
      equipment,
      battleTurn,
      questStep,
      storyStage,
      doorRewards,
      minibossDefeated,
      finalBossDefeated,
      playerLevel,
      playSound,
    ]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  // =======================
  // BATTAGLIA
  // =======================
  function startBattle(type = "random", enemyOverride) {
    setMode("battle");
    setBattleStats({ damageDealt: 0, damageTaken: 0 });
    setParryQueued(false);

    const enemy =
      enemyOverride || {
        name: "Spirito della pianura",
        hp: 15,
        maxHp: 15,
        attack: 3,
      };

    setEnemyStats(enemy);
    setBattleContext({ type });

    const playerStarts = Math.random() < 0.5;
    setBattleTurn(playerStarts ? "player" : "enemy");
  }

  // Timer turno giocatore (10s max)
  useEffect(() => {
    if (mode !== "battle" || battleTurn !== "player") return;

    setPlayerTimer(10);
    const id = setInterval(() => {
      setPlayerTimer((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          setBattleTurn("enemy");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(id);
  }, [mode, battleTurn]);

  // Conto alla rovescia attacco nemico
  useEffect(() => {
    if (mode !== "battle" || battleTurn !== "enemy" || !enemyStats) return;

    setEnemyCountdown(3);
    setParryQueued(false);

    const id = setInterval(() => {
      setEnemyCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          enemyAttack();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, battleTurn, enemyStats]);

  function enemyAttack() {
    if (!enemyStats) return;

    let damage;
    if (parryQueued && equipment.shield === "shield") {
      // parata perfetta
      damage = 0;
    } else {
      damage = Math.min(
        playerStats.hp,
        getDamageToPlayer(enemyStats.attack, equipment)
      );
    }

    if (damage > 0) {
      playSound("hit");
    }

    const newHp = playerStats.hp - damage;

    setBattleStats((prev) => ({
      ...prev,
      damageTaken: prev.damageTaken + damage,
    }));

    if (newHp <= 0) {
      setPlayerStats((prev) => ({ ...prev, hp: 0 }));
      handleGameOver();
    } else {
      setPlayerStats((prev) => ({ ...prev, hp: newHp }));
      setBattleTurn("player");
    }

    setParryQueued(false);
  }

  function finishBattleWithVictory() {
    playSound("victory");

    const type = battleContext.type || "random";

    if (type === "random") {
      // EXP in base al nemico
      let expGained = 0;
      if (enemyStats) {
        expGained = Math.max(5, Math.round(enemyStats.maxHp / 2));
        awardExp(expGained);
      }

      // 40% chance di moneta
      let extraMsg = "";
      if (Math.random() < 0.4) {
        setCoins((c) => c + 1);
        extraMsg += "\nHai trovato una moneta!";
      }

      const expLine = expGained ? `\nHai ottenuto ${expGained} EXP.` : "";

      alert(
        `Hai vinto la battaglia contro ${
          enemyStats?.name || "il nemico"
        }!\n` +
          `Hai inflitto ${battleStats.damageDealt} danni e hai subito ${battleStats.damageTaken} danni.` +
          expLine +
          extraMsg
      );
    } else if (
      type === "miniboss_duomo" ||
      type === "miniboss_villa" ||
      type === "miniboss_amphi"
    ) {
      // segna il miniboss come sconfitto
      if (type === "miniboss_duomo") {
        setMinibossDefeated((prev) => ({ ...prev, duomo: true }));
      } else if (type === "miniboss_villa") {
        setMinibossDefeated((prev) => ({ ...prev, villa: true }));
      } else if (type === "miniboss_amphi") {
        setMinibossDefeated((prev) => ({ ...prev, amphi: true }));
      }

      // niente EXP dai miniboss, ma 35% di loot
      let lootText = "";
      if (Math.random() < 0.35) {
        const lootType = Math.random() < 0.5 ? "potion" : "megapotion";
        setInventory((prev) => ({
          ...prev,
          [lootType]: prev[lootType] + 1,
        }));
        lootText =
          lootType === "potion"
            ? "\nIl Mutante del Trending ha lasciato cadere una Pozione!"
            : "\nIl Mutante del Trending ha lasciato cadere una Megapozione!";
      }

      let where = "";
      if (type === "miniboss_duomo") where = "del Duomo";
      else if (type === "miniboss_villa") where = "della Villa";
      else if (type === "miniboss_amphi") where = "dell'Anfiteatro";

      alert(
        `Hai sconfitto il Mutante del Trending ${where}!\n` +
          `Danni inflitti: ${battleStats.damageDealt}, danni subiti: ${battleStats.damageTaken}.` +
          lootText
      );
    } else if (type === "final_boss") {
      setFinalBossDefeated(true);
      alert(
        `Hai sconfitto il Dominatore dei Meme Perduti!\nDanni inflitti: ${battleStats.damageDealt}, danni subiti: ${battleStats.damageTaken}.`
      );
    }

    setMode("world");
    setEnemyStats(null);
    setBattleTurn(null);
    setParryQueued(false);
    setBattleContext({ type: null });
  }

  function handlePlayerAttack() {
    if (mode !== "battle" || battleTurn !== "player" || !enemyStats) return;
    playSound("attack");
    const effectiveAttack = getEffectiveAttack(playerStats, equipment);

    setEnemyStats((prevEnemy) => {
      if (!prevEnemy) return prevEnemy;

      const damageThisHit = Math.min(prevEnemy.hp, effectiveAttack);
      const newEnemyHp = prevEnemy.hp - damageThisHit;

      setBattleStats((prev) => ({
        ...prev,
        damageDealt: prev.damageDealt + damageThisHit,
      }));

      if (newEnemyHp <= 0) {
        finishBattleWithVictory();
        return null;
      }

      setBattleTurn("enemy");
      return { ...prevEnemy, hp: newEnemyHp };
    });
  }

  function handleBattleRun() {
    if (mode !== "battle") return;

    const fleeDamage = 5;
    const actualDamage = Math.min(playerStats.hp, fleeDamage);
    const newHp = playerStats.hp - actualDamage;

    if (actualDamage > 0) {
      playSound("flee");
    }

    alert(
      `Sei fuggito dalla battaglia ma hai subito ${actualDamage} danni durante la fuga.`
    );

    setPlayerStats((prev) => ({ ...prev, hp: newHp }));

    if (newHp <= 0) {
      handleGameOver();
    } else {
      setMode("world");
      setEnemyStats(null);
      setBattleTurn(null);
      setParryQueued(false);
      setBattleContext({ type: null });
    }
  }

  // =======================
  // USO OGGETTI
  // =======================
  function usePotion() {
    if (inventory.potion <= 0) {
      alert("Non hai pozioni da usare.");
      return;
    }
    if (playerStats.hp >= playerStats.maxHp) {
      alert("Hai già tutti gli HP, non serve usare una pozione.");
      return;
    }
    const heal = 10;
    playSound("potion");
    setPlayerStats((prev) => ({
      ...prev,
      hp: Math.min(prev.maxHp, prev.hp + heal),
    }));
    setInventory((prev) => ({ ...prev, potion: prev.potion - 1 }));
  }

  function useMegapotion() {
    if (inventory.megapotion <= 0) {
      alert("Non hai megapozioni da usare.");
      return;
    }
    if (playerStats.hp >= playerStats.maxHp) {
      alert("Hai già tutti gli HP, non serve usare una megapozione.");
      return;
    }
    playSound("megapotion");
    setPlayerStats((prev) => ({ ...prev, hp: prev.maxHp }));
    setInventory((prev) => ({ ...prev, megapotion: prev.megapotion - 1 }));
  }

  function toggleSword() {
    if (inventory.sword <= 0) {
      alert("Non hai una spada nell'inventario.");
      return;
    }
    setEquipment((prev) => ({
      ...prev,
      weapon: prev.weapon === "sword" ? null : "sword",
    }));
  }

  function toggleShield() {
    if (inventory.shield <= 0) {
      alert("Non hai uno scudo nell'inventario.");
      return;
    }
    setEquipment((prev) => ({
      ...prev,
      shield: prev.shield === "shield" ? null : "shield",
    }));
  }

  // =======================
  // SHOP (BAZAR)
  // =======================
  const POTION_PRICE = 3;
  const MEGAPOTION_PRICE = 5;

  function handleBuyPotion() {
    if (coins < POTION_PRICE) {
      alert("Non hai abbastanza monete per comprare una pozione.");
      return;
    }
    setCoins((c) => c - POTION_PRICE);
    setInventory((prev) => ({ ...prev, potion: prev.potion + 1 }));
  }

  function handleBuyMegapotion() {
    if (coins < MEGAPOTION_PRICE) {
      alert("Non hai abbastanza monete per comprare una megapozione.");
      return;
    }
    setCoins((c) => c - MEGAPOTION_PRICE);
    setInventory((prev) => ({ ...prev, megapotion: prev.megapotion + 1 }));
  }

  // =======================
  // QUIZ PORTE
  // =======================
  function handleQuizAnswer(index) {
    if (!quiz) return;
    const { doorKey, correctIndex, reward } = quiz;

    if (index === correctIndex) {
      alert(`Risposta corretta! Hai ottenuto: ${reward.label}.`);

      setDoorRewards((prev) => ({
        ...prev,
        [doorKey]: true,
      }));

      setInventory((prev) => {
        const next = { ...prev };
        if (reward.type === "potion") next.potion += 1;
        if (reward.type === "megapotion") next.megapotion += 1;
        if (reward.type === "sword") next.sword = Math.max(next.sword + 1, 1);
        if (reward.type === "shield")
          next.shield = Math.max(next.shield + 1, 1);
        return next;
      });
    } else {
      alert("Risposta sbagliata! Riprova a parlare con questa porta più tardi.");
    }

    setQuiz(null);
    setMode("world");
  }

  function handleCloseDialog() {
    setCurrentDialog(null);
    setMode("world");
  }

  // =========================
  //     CHECK COMPLETAMENTO
  // =========================
  useEffect(() => {
    if (!playerName) return;

    const mainQuestDone = questStep >= 3;
    const allDoorsVisited = Object.values(doorsVisited).every(Boolean);
    const allMiniboss = Object.values(minibossDefeated).every(Boolean);
    const finalBossDone = finalBossDefeated;

    const allCompleted =
      mainQuestDone && allDoorsVisited && allMiniboss && finalBossDone;

    // Se hai completato tutto → Game Over "completo"
    if (allCompleted && !allQuestsCompletedShown) {
      setAllQuestsCompletedShown(true);
      setMode("credits");
    }
  }, [
    playerName,
    questStep,
    doorsVisited,
    minibossDefeated,
    finalBossDefeated,
    allQuestsCompletedShown,
  ]);

  // =======================
  // RENDER
  // =======================
  const questText = getQuestObjective(questStep);
  const storyText = getStoryText(storyStage);
  const doorsCount = Object.values(doorsVisited).filter(Boolean).length;
  const doorsQuestText =
    doorsCount === 5
      ? "Quest 2: hai visitato tutte le porte di Lucera! 🎉"
      : `Quest 2: porte visitate ${doorsCount}/5`;

  const minibossCount = Object.values(minibossDefeated).filter(Boolean).length;
  const secondaryQuestText =
    minibossCount === 3 && finalBossDefeated
      ? "Quest 3: tutti i miniboss e il boss finale sono stati sconfitti! 🎉"
      : `Quest 3: miniboss sconfitti ${minibossCount}/3, boss finale ${
          finalBossDefeated ? "✔️" : "✖️"
        }`;

  const effectiveAttack = getEffectiveAttack(playerStats, equipment);

  let enterHint = "";
  if (scene === "world") {
    const tileRaw = map[player.y][player.x];
    const tileType = tileRaw?.type || tileRaw;
    if (
      tileType === TILE_TYPE.DUOMO ||
      tileType === TILE_TYPE.CASTLE ||
      tileType === TILE_TYPE.VILLA ||
      tileType === TILE_TYPE.AMPHI
    ) {
      enterHint = 'Premi "Invio" per accedere alla mini-mappa';
    }
  } else {
    enterHint =
      'Sei in una mini-mappa: muoviti con WASD/frecce, premi "Invio" o "Esc" per tornare alla città.';
  }

  let mainView = null;
  if (scene === "world") {
    mainView = (
      <WorldMap map={map} player={player} playerAvatar={playerAvatar} />
    );
  } else {
    mainView = (
      <InteriorMap
        scene={scene}
        interiorPlayer={interiorPlayer}
        minibossDefeated={minibossDefeated}
        playerAvatar={playerAvatar}
      />
    );
  }

  // SCHERMATA INTRO STILE STAR WARS
  if (mode === "intro") {
    return (
      <div className="game-root">
        <IntroScreen onFinish={() => setMode("start")} />
      </div>
    );
  }

  // SCHERMATA TITOLI DI CODA
  if (mode === "credits") {
    return (
      <div className="game-root">
        <CreditsScreen
          onFinish={() => {
            // dopo i titoli di coda torni alla schermata iniziale
            setIsGameOver(false);
            setGameOverReason("complete");
            // volendo puoi anche resettare lo stato di gioco
            resetGame();
            setMode("start");
          }}
        />
      </div>
    );
  }

  // SCHERMATA INIZIALE
  if (mode === "start") {
    return (
      <div className="game-root">
        <StartScreen
          playerName={playerName}
          setPlayerName={setPlayerName}
          playerAvatar={playerAvatar}
          setPlayerAvatar={setPlayerAvatar}
          onStart={() => setMode("world")}
        />
      </div>
    );
  }

  return (
    <div className="game-root">
      <h1 className="title">Lucera Chronicles: La minaccia del Cörsivœ Oscuro</h1>

      {/* HUD */}
      <div className="hud">
        <div className="hud-card">
          <div className="hud-header">
            <span className="hud-name">{playerName || "Avventuriero"}</span>
            <span className="hud-level">Lv {playerLevel}</span>
          </div>

          <div className="hud-row">
            <div className="hud-label">HP</div>
            <div className="hp-bar">
              <div
                className="hp-bar-fill"
                style={{
                  width: `${Math.max(
                    0,
                    Math.min(
                      100,
                      (playerStats.hp / playerStats.maxHp) * 100
                    )
                  )}%`,
                }}
              />
            </div>
            <div className="hp-bar-text">
              {playerStats.hp} / {playerStats.maxHp}
            </div>
          </div>

          <div className="hud-row hud-row-small">
            <div className="hud-pill">ATT {effectiveAttack}</div>
            <div className="hud-pill">
              EXP {playerExp} / {playerExpToNext}
            </div>
            <div className="hud-pill">💰 {coins}</div>
          </div>

          <div className="hud-row hud-actions">
            <button className="hud-btn" onClick={saveGame}>
              Salva 💾
            </button>
            {hasSave && (
              <button
                className="hud-btn hud-btn-secondary"
                onClick={loadGame}
              >
                Carica ⏱️
              </button>
            )}
          </div>

          <div className="hud-row hud-meta">
            <span>Modalità: {mode}</span>
            <span>Turno: {battleTurn || "-"}</span>
            <span>
              ({player.x}, {player.y})
            </span>
          </div>
        </div>
      </div>

      <div className="quest">
        <div>{questText}</div>
        <div>{doorsQuestText}</div>
        <div>{secondaryQuestText}</div>
        <div
          style={{
            marginTop: "0.3rem",
            fontStyle: "italic",
            opacity: 0.85,
          }}
        >
          {storyText}
        </div>
      </div>

      {enterHint && <div className="enter-hint">{enterHint}</div>}

      {/* Pannelli solo in world */}
      {mode === "world" && scene === "world" && showInventory && (
        <InventoryPanel
          inventory={inventory}
          onUsePotion={usePotion}
          onUseMegapotion={useMegapotion}
          onClose={() => setShowInventory(false)}
        />
      )}

      {mode === "world" && scene === "world" && showEquipment && (
        <EquipmentPanel
          inventory={inventory}
          equipment={equipment}
          onToggleSword={toggleSword}
          onToggleShield={toggleShield}
          onClose={() => setShowEquipment(false)}
        />
      )}

      {mode === "world" && (
        <div
          key={scene}
          className={`map-wrapper ${
            scene === "world" ? "map-wrapper--world" : "map-wrapper--interior"
          }`}
        >
          {mainView}
        </div>
      )}

      {mode === "dialog" && currentDialog && (
        <DialogBox text={currentDialog.text} onClose={handleCloseDialog} />
      )}

      {mode === "quiz" && quiz && (
        <QuizDialog quiz={quiz} onAnswer={handleQuizAnswer} />
      )}

      {mode === "shop" && shopOpen && (
        <ShopDialog
          coins={coins}
          potionPrice={POTION_PRICE}
          megapotionPrice={MEGAPOTION_PRICE}
          onBuyPotion={handleBuyPotion}
          onBuyMegapotion={handleBuyMegapotion}
          onClose={() => {
            setShopOpen(false);
            setMode("world");
          }}
        />
      )}

      {mode === "battle" && enemyStats && (
        <BattleScreen
          playerName={playerName}
          playerStats={playerStats}
          effectiveAttack={effectiveAttack}
          equipment={equipment}
          enemy={enemyStats}
          battleTurn={battleTurn}
          playerTimer={playerTimer}
          enemyCountdown={enemyCountdown}
          playerLevel={playerLevel}
          playerExp={playerExp}
          playerExpToNext={playerExpToNext}
          onAttack={handlePlayerAttack}
          onUsePotion={usePotion}
          onUseMegapotion={useMegapotion}
          onRun={handleBattleRun}
        />
      )}

      {isGameOver && (
        <GameOverScreen
          playerName={playerName}
          reason={gameOverReason}
          onRestart={resetGame}
          onQuit={() => {
            window.close();
          }}
        />
      )}

      {levelUpInfo && (
        <LevelUpOverlay from={levelUpInfo.from} to={levelUpInfo.to} />
      )}

      <ControlsHint />

      <MobileControls
        onVirtualKey={(key) =>
          handleKeyDown({
            key,
            // per compatibilità con il codice che chiama e.preventDefault()
            preventDefault: () => {},
          })
        }
      />
    </div>
  );
}

// =======================
//  OVERLAY LEVEL UP
// =======================
function LevelUpOverlay({ from, to }) {
  return (
    <div className="levelup-overlay">
      <div className="levelup-card">
        <div className="levelup-title">LEVEL UP!</div>
        <div className="levelup-body">
          <div className="levelup-line">
            Livello <span className="levelup-level">{from}</span> →{" "}
            <span className="levelup-level">{to}</span>
          </div>
          <div className="levelup-sub">
            HP massimi e ATT sono aumentati ✨
          </div>
        </div>
      </div>
    </div>
  );
}

// =======================
//  INTRO SCREEN STAR WARS
// =======================
function IntroScreen({ onFinish }) {
  const musicRef = useRef(null);
  const [started, setStarted] = useState("waiting");

  // Cleanup audio quando esco dall'intro
  useEffect(() => {
    return () => {
      const audio = musicRef.current;
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
    };
  }, []);

  // Avvia la musica intro automaticamente al caricamento
  useEffect(() => {
    const audio = musicRef.current;
    if (audio && started === "waiting") {
      const playAudio = async () => {
        try {
          audio.loop = true;
          audio.volume = 0.6;
          audio.currentTime = 0;
          await audio.play();
          setStarted(true);
        } catch (e) {
          console.warn("Autoplay bloccato dal browser, attendi il click dell'utente:", e);
        }
      };

      // Piccolo delay per assicurare che il ref sia pronto
      const id = setTimeout(playAudio, 100);
      return () => clearTimeout(id);
    }
  }, [started]);

  // Auto-triggera l'intro dopo 3 secondi se il click è bloccato
  useEffect(() => {
    if (started !== "waiting") return;

    const id = setTimeout(() => {
      setStarted(true);
    }, 3000);

    return () => clearTimeout(id);
  }, [started]);

  // Quando l'intro è partita, faccio partire il timer di 100s
  useEffect(() => {
    if (started !== true) return;

    const id = setTimeout(() => {
      onFinish();
    }, 100000);

    return () => clearTimeout(id);
  }, [started, onFinish]);

  const handleStart = () => {
    if (started === true) return; // evita doppi click se già partito
    setStarted(true);

    const audio = musicRef.current;
    if (audio) {
      audio.loop = true;
      audio.volume = 0.6;
      audio.currentTime = 0;

      audio
        .play()
        .catch((e) => {
          console.warn("Intro audio bloccato anche dopo click:", e);
        });
    }
  };

  const handleSkip = (e) => {
    e.stopPropagation(); // così il click sul bottone non triggera handleStart
    const audio = musicRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    onFinish();
  };

  return (
    // Non più clickable, la musica parte automaticamente
    <div className="intro-root" data-debug-state={started}>
      <audio ref={musicRef} src="/sounds/intro.mp3" preload="auto" />

      <div className="intro-skip">
        <button onClick={handleSkip}>Salta ➜</button>
      </div>

      {started === "waiting" && (
        <div className="intro-audio-hint" onClick={handleStart} style={{position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0, 0, 0, 0.7)', zIndex: 9999, cursor: 'pointer'}}>
          <p style={{fontSize: '2rem', color: '#ffe81f', margin: 0, textAlign: 'center'}}>🔊 Clicca per avviare</p>
        </div>
      )}

      <div className="intro-stars" />

      <div className="intro-perspective">
        <div className={`intro-crawl ${started === true ? "intro-crawl--visible" : ""}`}>
          <p>
            <strong>LUCERA, ANNO 2026.</strong>
          </p>
          <p>
            Un’oscura e alquanto imbarazzante trasformazione incombe sulla città.
          </p>
          <p>
            Dalle profondità del web è emersa una forza misteriosa, capace di
            corrompere parole, tradizioni e perfino i cervelli dei cittadini:
            <strong> il Neolinguaggio dei Tiktoker</strong>.
          </p>
          <p>
            La gente non parla più come una volta. Il <em>cörsivœ</em> ha
            contaminato ogni frase. “Bro”, “skills”, “petaloso” e altre parole
            non richieste rimbalzano tra i vicoli. E, cosa ancor più grave, gli
            antichi sapori lucerini vengono abbandonati per i fastfood:
            trucchiele e cecatill rischiano l’estinzione.
          </p>
          <p>
            La maledizione non si è fermata qui: ha evocato strane creature
            digitali che ora vagano per la città. Gli pseudo-maranza pattugliano
            la Villa, gli inglesofoni aziendali — quelli che dicono “call”,
            “deadline” e “touch base” anche al bar — infestano Piazza Duomo, i
            Tiktoker fanno balletti inquietanti all’Anfiteatro, gli Analfabeti
            Funzionali confondono ogni cartello stradale e, come se non
            bastasse, sono apparsi anche i
            <strong> Cafoni</strong>: individui incapaci di capire una singola
            parola di dialetto, nemmeno “uagliò”.
          </p>
          <p>
            Nei luoghi più sacri della città — Villa, Anfiteatro e Piazza Duomo
            — tre terrificanti <strong>Mutanti del Trending</strong> mettono
            alla prova chiunque osi passare. Ma il cuore dell’oscurità pulsa più
            in alto… tra le mura del Castello, dove si nasconde il temuto
            <strong> Dominatore dei Meme Perduti</strong>, maestro supremo del
            Neolinguaggio.
          </p>
          <p>
            Per spezzare questa follia linguistica, solo un eroe potrà compiere
            l’impresa. E tu sei chiamato a sceglierlo: uno dei cinque campioni
            lucerini, ciascuno con abilità discutibili ma utili.
          </p>
          <p>
            Il viaggio non sarà semplice. Le antiche Cinque Porte di Lucera —
            Porta Albana, Porta Troia, Porta Foggia, Porta San Severo e Porta
            San Giacomo — attendono il tuo passaggio. Ad ognuna troverai un
            Guardiano: saggi ma inflessibili, disposti ad aiutarti solo se
            dimostrerai di essere un vero lucerino, risolvendo i loro enigmi e
            ottenendo preziose pozioni.
          </p>
          <p>
            Solo chi saprà onorare la lingua, il dialetto, le tradizioni e il
            sacro cecatill potrà affrontare l’ascesa finale verso il Castello…
            e riportare Lucera alla sua antica gloria.
          </p>
          <p>
            La battaglia per la città sta per iniziare. Scegli il tuo eroe.
            Preparati all’avventura. Il destino di Lucera dipende da te.
          </p>
        </div>
      </div>
    </div>
  );
}

function CreditsScreen({ onFinish }) {
  const musicRef = useRef(null);

  useEffect(() => {
    const audio = musicRef.current;
    if (audio) {
      audio.loop = true;
      audio.volume = 0.6;
      audio.play().catch(() => {});
    }

    const id = setTimeout(() => {
      onFinish();
    }, 40000); // 40 secondi di titoli

    return () => {
      clearTimeout(id);
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
    };
  }, [onFinish]);

  return (
    <div className="credits-root">
      {/* Musica titoli di coda */}
      <audio ref={musicRef} src="/sounds/end.mp3" />

      <div className="credits-overlay" />

      <div className="credits-skip">
        <button onClick={onFinish}>Salta titoli di coda ➜</button>
      </div>

      <div className="credits-container">
        <div className="credits-scroll">
          <h1 className="credits-game-title">
            Lucera Chronicles: La minaccia del Cörsivœ Oscuro
          </h1>
          <h2 className="credits-subtitle">Titoli di coda</h2>

          <div className="credits-section">
            <h3>Game Director</h3>
            <p>Michele D&apos;Apollo</p>
          </div>

          <div className="credits-section">
            <h3>Creative Director</h3>
            <p>Michele D&apos;Apollo</p>
          </div>

          <div className="credits-section">
            <h3>Lead Programmer</h3>
            <p>Michele D&apos;Apollo</p>
          </div>

          <div className="credits-section">
            <h3>Gameplay Programmer</h3>
            <p>semb Michele D&apos;Apollo</p>
          </div>

          <div className="credits-section">
            <h3>UI / UX Designer</h3>
            <p>ancora Michele D&apos;Apollo</p>
          </div>

          <div className="credits-section">
            <h3>Pixel Art &amp; Map Design</h3>
            <p>Indovina? Michele D&apos;Apollo</p>
          </div>

          <div className="credits-section">
            <h3>Story &amp; Lore</h3>
            <p>Chi se non Michele D&apos;Apollo</p>
          </div>

          <div className="credits-section">
            <h3>Sound Design</h3>
            <p>potrebbe essere Michele D&apos;Apollo</p>
          </div>

          <div className="credits-section">
            <h3>Music Supervisor</h3>
            <p>n'ata vot Michele D&apos;Apollo</p>
          </div>

          <div className="credits-section">
            <h3>QA &amp; Playtesting</h3>
            <p>Secondo te? Michele D&apos;Apollo, no!?</p>
          </div>

          <div className="credits-section">
            <h3>Localization (IT)</h3>
            <p>always Michele D&apos;Apollo</p>
          </div>

          <div className="credits-section">
            <h3>Localization (LUCERINO)</h3>
            <p>il mitico Michele D&apos;Apollo</p>
          </div>

          <div className="credits-section">
            <h3>Production</h3>
            <p>con le forze di Michele D&apos;Apollo</p>
          </div>

          <div className="credits-section">
            <h3>Executive Producer</h3>
            <p>il grandissimo Michele D&apos;Apollo</p>
          </div>

          <div className="credits-section">
            <h3>Special Thanks</h3>
            <p>Michele D&apos;Apollo (per non aver mai mollato)</p>
            <p>mio figlio Francesco per avermi spronato</p>
            <p>
              mia miglie Marzia per avermi cazziato a dovere quando sbagliavo
              col codice
            </p>
            <p>Lucera, le sue porte e le sue storie</p>
          </div>

          <div className="credits-final">
            <p>Grazie per aver giocato 💛</p>
            <p>Alla prossima avventura a Lucera...</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function MobileControls({ onVirtualKey }) {
  return (
    <div className="mobile-controls">
      <div className="mobile-controls-row">
        <button onClick={() => onVirtualKey("ArrowUp")}>↑</button>
      </div>
      <div className="mobile-controls-row">
        <button onClick={() => onVirtualKey("ArrowLeft")}>←</button>
        <button onClick={() => onVirtualKey("ArrowDown")}>↓</button>
        <button onClick={() => onVirtualKey("ArrowRight")}>→</button>
      </div>
      <div className="mobile-controls-row">
        <button onClick={() => onVirtualKey("Enter")}>⏎</button>
        <button onClick={() => onVirtualKey("Escape")}>⎋</button>
        <button onClick={() => onVirtualKey("i")}>Inv</button>
        <button onClick={() => onVirtualKey("e")}>Eq</button>
      </div>
    </div>
  );
}
