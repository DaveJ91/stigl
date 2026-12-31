"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Award,
  BarChart3,
  Calendar,
  Check,
  Compass,
  Copy,
  Flame,
  HelpCircle,
  Leaf,
  Play,
  RotateCcw,
  Share2,
  Shuffle,
  SkipForward,
  Sparkles,
  Timer,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import {
  createRandomMixPuzzle,
  DAILY_PUZZLES,
  getPuzzleByDayNumber,
} from "@/data/puzzles";
import {
  getNextCheckpoint,
  getReachedCheckpoint,
  getRouteById,
} from "@/data/routes";
import { assetPath } from "@/lib/assets";
import { ACHIEVEMENTS, getRankProgress } from "@/lib/gamification";
import { getCategoryLabel, getUi, TIER_EN } from "@/lib/i18n";
import { matchAnswer } from "@/lib/matcher";
import {
  playCowbellSound,
  playFinishFanfare,
  playHintSound,
  playMatchSound,
  playTickSound,
  playWrongSound,
} from "@/lib/sound";
import {
  buildShareText,
  getBerlinDateKey,
  getTodayDayNumber,
  loadPrefs,
  loadRuns,
  loadStats,
  recordDiscoveredPoi,
  saveCompletedRun,
  savePrefs,
} from "@/lib/storage";
import {
  checkWolpertinger,
  MAX_DAILY_KM,
  TIER_META,
  WOLPERTINGER_META,
} from "@/lib/tiers";
import type {
  AchievementId,
  CompletedRun,
  DailyPuzzle,
  Locale,
  PlayerStats,
  RarityTier,
  StageResult,
} from "@/types/game";
import StatsModal from "@/components/StatsModal";
import HowToPlayModal from "@/components/HowToPlayModal";
import ArchiveModal from "@/components/ArchiveModal";
import ConfettiCanvas from "@/components/ConfettiCanvas";
import StiglLogo from "@/components/StiglLogo";
import MountainProgressBar from "@/components/MountainProgressBar";
import BavarianHeimatCard, {
  CountrysideVignette,
  CowbellTimer,
  LueftlCorner,
  LueftlInputBar,
} from "@/components/BavarianHeimatCard";
import { assignTourScenes, BAVARIAN_CARD_SCENES } from "@/lib/card-scenes";

const BavariaRouteMap = dynamic(() => import("@/components/BavariaRouteMap"), {
  ssr: false,
  loading: () => (
    <div className="h-[340px] rounded-2xl border-2 border-[#C8B99D] bg-[#F2EBD9] flex items-center justify-center text-xs text-[#4E5F6E]">
      Heinrich-Berann-Panoramakarte wird geladen…
    </div>
  ),
});

const STAGE_SECONDS = 25;

type Phase = "landing" | "playing" | "stage_reveal" | "finished";

interface FloatingScore {
  id: number;
  text: string;
  accent: string;
}

export default function StiglGame() {
  const todayDayNumber = useMemo(
    () => getTodayDayNumber(DAILY_PUZZLES.length),
    []
  );

  const [activeDayNumber, setActiveDayNumber] = useState<number>(todayDayNumber);
  const [customPuzzle, setCustomPuzzle] = useState<DailyPuzzle | null>(null);
  const [runs, setRuns] = useState<Record<number, CompletedRun>>({});
  const [stats, setStats] = useState<PlayerStats>(() => loadStats());
  const [gemuetlichMode, setGemuetlichMode] = useState<boolean>(false);
  const [locale, setLocale] = useState<Locale>("de");
  const [soundMuted, setSoundMuted] = useState<boolean>(false);
  const [hydrated, setHydrated] = useState(false);

  // Active gameplay state
  const [phase, setPhase] = useState<Phase>("landing");
  const [stageIndex, setStageIndex] = useState(0);
  const [stageResults, setStageResults] = useState<StageResult[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [wrongMessage, setWrongMessage] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState(false);
  const [timeLeft, setTimeLeft] = useState(STAGE_SECONDS);
  const [lastResult, setLastResult] = useState<StageResult | null>(null);
  const [comboCount, setComboCount] = useState(0);
  const [hintsLeft, setHintsLeft] = useState(1);
  const [activeHintText, setActiveHintText] = useState<string | null>(null);
  const [boostsLeft, setBoostsLeft] = useState(1);
  const [boostArmed, setBoostArmed] = useState(false);
  const [newlyUnlockedIds, setNewlyUnlockedIds] = useState<AchievementId[]>([]);

  // Physics & playful feedback state
  const [confettiKey, setConfettiKey] = useState(0);
  const [confettiIntensity, setConfettiIntensity] = useState<
    "subtle" | "medium" | "epic"
  >("medium");
  const [displayKm, setDisplayKm] = useState(0);
  const [floatingScore, setFloatingScore] = useState<FloatingScore | null>(null);
  const [bouncedTier, setBouncedTier] = useState<number | null>(null);
  const [isBellRinging, setIsBellRinging] = useState(false);
  const [toastBanner, setToastBanner] = useState<string | null>(null);

  // UI modals & feedback
  const [showStats, setShowStats] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showArchive, setShowArchive] = useState(false);
  const [copied, setCopied] = useState(false);
  const [expandedReviewId, setExpandedReviewId] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const stageStartMsRef = useRef<number>(Date.now());
  const displayKmRef = useRef<number>(0);
  const inputValueRef = useRef<string>("");
  const attemptsRef = useRef<number>(0);
  inputValueRef.current = inputValue;
  attemptsRef.current = attempts;

  // Hydrate persisted state & silently preload all 7 countryside scenes for zero stage-transition pop-in
  useEffect(() => {
    const loadedRuns = loadRuns();
    const loadedStats = loadStats();
    const prefs = loadPrefs();
    setRuns(loadedRuns);
    setStats(loadedStats);
    setGemuetlichMode(prefs.gemuetlichMode);
    setLocale(prefs.locale);
    setSoundMuted(prefs.soundMuted);
    setHydrated(true);

    for (const s of BAVARIAN_CARD_SCENES) {
      const preload = new window.Image();
      preload.decoding = "async";
      preload.src = assetPath(s.src);
    }
  }, []);

  const ui = useMemo(() => getUi(locale), [locale]);
  const rank = useMemo(
    () => getRankProgress(stats.totalKm, locale),
    [stats.totalKm, locale]
  );

  const puzzle = useMemo(
    () => customPuzzle ?? getPuzzleByDayNumber(activeDayNumber),
    [customPuzzle, activeDayNumber]
  );
  const route = useMemo(() => getRouteById(puzzle.routeId), [puzzle.routeId]);
  const tourScenes = useMemo(
    () => assignTourScenes(puzzle.questions, puzzle.dayNumber || 1),
    [puzzle.questions, puzzle.dayNumber]
  );
  const currentScene = tourScenes[stageIndex] ?? tourScenes[0];
  const currentQuestion = puzzle.questions[stageIndex];
  const savedRun = !puzzle.isRandomMix ? (runs[activeDayNumber] ?? null) : null;

  const activeResults =
    phase === "finished" && savedRun && stageResults.length === 0
      ? savedRun.stages
      : stageResults;

  const totalKm = useMemo(
    () => activeResults.reduce((sum, s) => sum + s.distanceKm, 0),
    [activeResults]
  );

  // Daily Quest evaluated live during the tour
  const dailyQuest = useMemo(() => {
    const variant = (puzzle.dayNumber || 1) % 3;
    if (variant === 1) {
      const hitRare = activeResults.some((r) => r.tier >= 5);
      return {
        text:
          locale === "en"
            ? "Quest: Spot a Chamois or Eagle"
            : "Mission: Gams oder Steinadler finden",
        done: hitRare,
      };
    }
    if (variant === 2) {
      const hits = activeResults.filter((r) => r.tier > 0).length;
      return {
        text:
          locale === "en"
            ? `Quest: 5 stages without fog (${hits}/5)`
            : `Mission: 5 Treffer ohne Nebel (${hits}/5)`,
        done: hits >= 5,
      };
    }
    return {
      text:
        locale === "en"
          ? `Quest: Reach 140 km (${Math.min(140, totalKm)}/140)`
          : `Mission: 140 km erreichen (${Math.min(140, totalKm)}/140)`,
      done: totalKm >= 140,
    };
  }, [puzzle.dayNumber, activeResults, totalKm, locale]);

  // Smooth rolling kilometre odometer animation
  useEffect(() => {
    const startVal = displayKmRef.current;
    const endVal = totalKm;
    if (startVal === endVal) return;

    const duration = 640;
    const t0 = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = Math.round(startVal + (endVal - startVal) * eased);
      displayKmRef.current = val;
      setDisplayKm(val);
      if (p < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        displayKmRef.current = endVal;
        setDisplayKm(endVal);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [totalKm]);

  const reachedCheckpoint = useMemo(
    () => getReachedCheckpoint(route, totalKm),
    [route, totalKm]
  );
  const nextCheckpoint = useMemo(
    () => getNextCheckpoint(route, totalKm),
    [route, totalKm]
  );

  const updatePrefs = (
    patch: Partial<{
      gemuetlichMode: boolean;
      locale: Locale;
      soundMuted: boolean;
    }>
  ) => {
    const next = {
      gemuetlichMode: patch.gemuetlichMode ?? gemuetlichMode,
      locale: patch.locale ?? locale,
      soundMuted: patch.soundMuted ?? soundMuted,
    };
    setGemuetlichMode(next.gemuetlichMode);
    setLocale(next.locale);
    setSoundMuted(next.soundMuted);
    savePrefs(next);
  };

  const triggerConfetti = useCallback(
    (intensity: "subtle" | "medium" | "epic") => {
      setConfettiIntensity(intensity);
      setConfettiKey((k) => k + 1);
    },
    []
  );

  const showToast = useCallback((msg: string) => {
    setToastBanner(msg);
    window.setTimeout(() => {
      setToastBanner((curr) => (curr === msg ? null : curr));
    }, 3000);
  }, []);

  const handlePoiDiscovered = useCallback(
    (poiId: string) => {
      const { stats: nextStats, isNew, unlockedExplorer } =
        recordDiscoveredPoi(poiId);
      setStats(nextStats);
      if (isNew) {
        playHintSound(soundMuted);
        if (unlockedExplorer) {
          triggerConfetti("epic");
          showToast(
            locale === "en"
              ? "🗺️ Trophy unlocked: Bavaria Explorer (5 map stamps)!"
              : "🗺️ Trophäe freigeschaltet: Bayern-Entdecker (5 Karten-Stempel)!"
          );
        }
      }
    },
    [soundMuted, triggerConfetti, showToast, locale]
  );

  const lockStageResult = useCallback(
    (rawResult: StageResult) => {
      let result = rawResult;

      // Apply Gipfel-Boost if armed on this stage!
      if (boostArmed) {
        setBoostArmed(false);
        setBoostsLeft((b) => Math.max(0, b - 1));
        if (result.tier >= 4) {
          const bonus = Math.round(result.distanceKm * 0.5);
          result = {
            ...result,
            distanceKm: result.distanceKm + bonus,
            boostedBonusKm: bonus,
          };
        }
      }

      const nextResults = [...stageResults, result];
      setStageResults(nextResults);
      setLastResult(result);
      setWrongMessage(null);
      setActiveHintText(null);
      setInputValue("");
      setPhase("stage_reveal");

      if (result.tier > 0) {
        setComboCount((c) => c + 1);
        playMatchSound(result.tier, soundMuted);
        const tierMeta = TIER_META[result.tier];
        const scoreId = Date.now();
        setFloatingScore({
          id: scoreId,
          text: result.boostedBonusKm
            ? `⚡ +${result.distanceKm} km GIPFEL-BOOST!`
            : `${tierMeta.emoji} +${result.distanceKm} km`,
          accent: result.boostedBonusKm ? "#D4962A" : tierMeta.accentHex,
        });
        window.setTimeout(() => {
          setFloatingScore((curr) => (curr?.id === scoreId ? null : curr));
        }, 1400);

        if (result.tier >= 5 || result.boostedBonusKm) {
          triggerConfetti("epic");
        } else if (result.tier >= 3) {
          triggerConfetti("medium");
        } else {
          triggerConfetti("subtle");
        }
      } else {
        setComboCount(0);
        playMatchSound(0, soundMuted);
      }

      if (nextResults.length === puzzle.questions.length) {
        const finalKm = nextResults.reduce((sum, r) => sum + r.distanceKm, 0);
        const earnedWolpertinger = checkWolpertinger(
          finalKm,
          nextResults.map((r) => r.tier)
        );
        const completed: CompletedRun = {
          dayNumber: puzzle.dayNumber,
          dateKey: getBerlinDateKey(),
          routeId: puzzle.routeId,
          totalKm: finalKm,
          maxPossibleKm: MAX_DAILY_KM,
          stages: nextResults,
          earnedWolpertinger,
          gemuetlichMode,
          completedAt: new Date().toISOString(),
          isRandomMix: puzzle.isRandomMix,
        };
        const { stats: updatedStats, newlyUnlocked } =
          saveCompletedRun(completed);
        setStats(updatedStats);
        setNewlyUnlockedIds(newlyUnlocked);
        if (!puzzle.isRandomMix) {
          setRuns((prev) => ({ ...prev, [puzzle.dayNumber]: completed }));
        }
      }
    },
    [stageResults, puzzle, gemuetlichMode, soundMuted, triggerConfetti, boostArmed]
  );

  const lockStageResultRef = useRef(lockStageResult);
  lockStageResultRef.current = lockStageResult;

  // Steady 1Hz countdown interval (never torn down on keystrokes!)
  useEffect(() => {
    if (phase !== "playing" || gemuetlichMode) return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        const next = Math.max(0, prev - 1);
        if (next > 0 && next <= 5) {
          playTickSound(soundMuted);
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, gemuetlichMode, stageIndex, soundMuted]);

  // Trigger clean stage timeout exactly once when countdown hits 0
  useEffect(() => {
    if (phase !== "playing" || gemuetlichMode || timeLeft > 0 || !currentQuestion) {
      return;
    }
    lockStageResultRef.current({
      questionId: currentQuestion.id,
      category: currentQuestion.category,
      prompt: currentQuestion.prompt,
      promptEn: currentQuestion.promptEn,
      userInput: inputValueRef.current.trim(),
      matchedLabel: null,
      tier: 0,
      distanceKm: 0,
      timedOut: true,
      skipped: false,
      attempts: attemptsRef.current,
    });
  }, [phase, gemuetlichMode, timeLeft, currentQuestion]);

  // Auto-focus answer input without layout jump
  useEffect(() => {
    if (phase === "playing") {
      stageStartMsRef.current = Date.now();
      const id = window.setTimeout(
        () => inputRef.current?.focus({ preventScroll: true }),
        40
      );
      return () => window.clearTimeout(id);
    }
  }, [phase, stageIndex]);

  const resetPlayState = () => {
    setStageIndex(0);
    setStageResults([]);
    setLastResult(null);
    setInputValue("");
    setAttempts(0);
    setWrongMessage(null);
    setTimeLeft(STAGE_SECONDS);
    setComboCount(0);
    setHintsLeft(1);
    setActiveHintText(null);
    setBoostsLeft(1);
    setBoostArmed(false);
    setFloatingScore(null);
    setNewlyUnlockedIds([]);
    setExpandedReviewId(null);
    displayKmRef.current = 0;
    setDisplayKm(0);
  };

  const handleStartGame = () => {
    resetPlayState();
    setPhase("playing");
  };

  const handleStartRandomMix = () => {
    const mix = createRandomMixPuzzle();
    setCustomPuzzle(mix);
    resetPlayState();
    setPhase("playing");
  };

  const handleSelectDay = (dayNumber: number) => {
    setCustomPuzzle(null);
    setActiveDayNumber(dayNumber);
    resetPlayState();
    setPhase("landing");
  };

  const handleUseHint = () => {
    if (phase !== "playing" || hintsLeft <= 0 || activeHintText) return;
    const midPool = currentQuestion.answers.filter(
      (a) => a.tier === 3 || a.tier === 4
    );
    const pool = midPool.length > 0 ? midPool : currentQuestion.answers;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    const cleanLen = chosen.label.replace(/\s+/g, "").length;
    setActiveHintText(ui.hintReveal(chosen.label[0].toUpperCase(), cleanLen));
    setHintsLeft((h) => Math.max(0, h - 1));
    playHintSound(soundMuted);
    inputRef.current?.focus();
  };

  const handleToggleBoost = () => {
    if (phase !== "playing" || boostsLeft <= 0) return;
    setBoostArmed((prev) => {
      const next = !prev;
      if (next) playHintSound(soundMuted);
      return next;
    });
    inputRef.current?.focus();
  };

  const handleSubmitGuess = (e: React.FormEvent) => {
    e.preventDefault();
    if (phase !== "playing") return;
    const trimmed = inputValue.trim();
    if (!trimmed) return;

    const match = matchAnswer(
      trimmed,
      currentQuestion.answers,
      currentQuestion.stripPrefixes ?? true
    );

    if (match) {
      lockStageResult({
        questionId: currentQuestion.id,
        category: currentQuestion.category,
        prompt: currentQuestion.prompt,
        promptEn: currentQuestion.promptEn,
        userInput: trimmed,
        matchedLabel: match.entry.label,
        tier: match.entry.tier,
        distanceKm: match.distanceKm,
        timedOut: false,
        skipped: false,
        attempts: attempts + 1,
        answerTimeMs: Date.now() - stageStartMsRef.current,
        usedHint: Boolean(activeHintText),
      });
    } else {
      setAttempts((a) => a + 1);
      setWrongMessage(ui.wrongGuess(trimmed));
      setIsShaking(false);
      window.requestAnimationFrame(() => setIsShaking(true));
      setInputValue("");
      playWrongSound(soundMuted);
      inputRef.current?.focus({ preventScroll: true });
    }
  };

  const handleSkipStage = () => {
    if (phase !== "playing") return;
    lockStageResult({
      questionId: currentQuestion.id,
      category: currentQuestion.category,
      prompt: currentQuestion.prompt,
      promptEn: currentQuestion.promptEn,
      userInput: "",
      matchedLabel: null,
      tier: 0,
      distanceKm: 0,
      timedOut: false,
      skipped: true,
      attempts,
    });
  };

  const handleAdvanceStage = () => {
    if (stageIndex + 1 < puzzle.questions.length) {
      setStageIndex((i) => i + 1);
      setLastResult(null);
      setInputValue("");
      setAttempts(0);
      setWrongMessage(null);
      setActiveHintText(null);
      setBoostArmed(false);
      setTimeLeft(STAGE_SECONDS);
      setPhase("playing");
    } else {
      setPhase("finished");
      const wolp = checkWolpertinger(
        totalKm,
        stageResults.map((r) => r.tier)
      );
      playFinishFanfare(wolp, soundMuted);
      if (wolp || totalKm >= 180) {
        triggerConfetti("epic");
      } else {
        triggerConfetti("medium");
      }
    }
  };

  const handleAdvanceStageRef = useRef(handleAdvanceStage);
  handleAdvanceStageRef.current = handleAdvanceStage;

  // Cleanly bound Enter-to-advance listener during reveal (only bound once per reveal!)
  useEffect(() => {
    if (phase !== "stage_reveal") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleAdvanceStageRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase]);

  const shareText = useMemo(() => {
    if (activeResults.length === 0) return "";
    const runObj: CompletedRun = savedRun ?? {
      dayNumber: puzzle.dayNumber,
      dateKey: getBerlinDateKey(),
      routeId: puzzle.routeId,
      totalKm,
      maxPossibleKm: MAX_DAILY_KM,
      stages: activeResults,
      earnedWolpertinger: checkWolpertinger(
        totalKm,
        activeResults.map((r) => r.tier)
      ),
      gemuetlichMode,
      completedAt: new Date().toISOString(),
      isRandomMix: puzzle.isRandomMix,
    };
    return buildShareText(
      runObj,
      reachedCheckpoint.name,
      stats.currentStreak,
      locale
    );
  }, [
    activeResults,
    savedRun,
    puzzle,
    totalKm,
    gemuetlichMode,
    reachedCheckpoint.name,
    stats.currentStreak,
    locale,
  ]);

  const handleCopyShare = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = shareText;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    }
  };

  const isUrgent = !gemuetlichMode && timeLeft <= 5;

  const rarestSamples = useMemo(() => {
    if (!currentQuestion) return [];
    return currentQuestion.answers.filter((a) => a.tier === 6).slice(0, 4);
  }, [currentQuestion]);

  const earnedWolpertinger = checkWolpertinger(
    totalKm,
    activeResults.map((r) => r.tier)
  );

  const puzzleTitle =
    locale === "en" ? puzzle.titleEn ?? puzzle.title : puzzle.title;

  const tierName = (t: RarityTier) =>
    locale === "en" ? TIER_EN[t].name : TIER_META[t].name;
  const tierSubtitle = (t: RarityTier) =>
    locale === "en" ? TIER_EN[t].subtitle : TIER_META[t].subtitle;

  const nextCheckpointText = nextCheckpoint
    ? ui.kmToNext(
        Math.max(0, nextCheckpoint.km - totalKm),
        nextCheckpoint.name
      )
    : ui.summitReached;

  const handleBellClick = () => {
    setIsBellRinging(false);
    window.requestAnimationFrame(() => setIsBellRinging(true));
    playCowbellSound(soundMuted, false);
    showToast(
      locale === "en"
        ? "🔔 Kling-Klang! Greetings from the Alm!"
        : "🔔 Kling-Klang! Grüße von der Alm!"
    );
  };

  return (
    <div className="min-h-screen flex flex-col rauten-surface relative overflow-x-clip">
      {/* Subtle Full-Bleed Heinrich Berann Alpine Horizon Backdrop (Sunlit Alps Atmosphere) */}
      <div
        className="pointer-events-none fixed inset-x-0 top-16 h-[480px] z-0 overflow-hidden opacity-32"
        aria-hidden="true"
      >
        <img
          src={assetPath("/art/hero-berann-panorama.jpg")}
          alt=""
          className="w-full h-full object-cover object-center scale-[1.02]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#F5F0E6]/10 via-[#F5F0E6]/58 to-[#F5F0E6]" />
      </div>

      {/* Physics Confetti Overlay */}
      <ConfettiCanvas burstKey={confettiKey} intensity={confettiIntensity} />

      {/* Celebratory Floating Toast */}
      {toastBanner && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[1400] px-4 py-2.5 rounded-full bg-[#153B5E] text-[#FFFDF8] text-xs font-bold shadow-lg border border-[#FFD86B]/70 animate-card-enter">
          {toastBanner}
        </div>
      )}

      {/* Top Heinrich Berann Parchment & Alpine Navy Header */}
      <header className="sticky top-0 z-40 bg-[#FFFDF8]/95 backdrop-blur-md border-b border-[#D8CCB6]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-[68px] sm:h-[74px] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              setCustomPuzzle(null);
              setPhase("landing");
            }}
            className="flex items-center gap-2.5 cursor-pointer group min-w-0 py-1"
            aria-label="Stigl Home"
          >
            <StiglLogo className="h-[44px] sm:h-[62px]" />
            <div className="text-left min-w-0 flex flex-col justify-center gap-0.5">
              <div className="flex items-center gap-1.5">
                <span className="font-mono-num text-[11px] font-bold px-1.5 sm:px-2 py-0.5 rounded-md bg-[#F2EBD9] text-[#9A562E] border border-[#C8B99D]">
                  {puzzle.isRandomMix ? "🎲 Mix" : `#${puzzle.dayNumber}`}
                </span>
              </div>
              <div className="text-[11px] font-serif-display text-[#5D6B78] leading-tight hidden sm:block truncate">
                {ui.tagline}
              </div>
            </div>
          </button>

          {/* Right Action Cluster including DE | EN Toggle & Sound */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {hydrated && stats.currentStreak > 0 && (
              <div
                className="hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#FDF0EE] text-[#B83B3B] border border-[#B83B3B]/20 text-xs font-mono-num font-bold"
                title={ui.streakStat}
              >
                <Flame className="h-3.5 w-3.5" />
                {stats.currentStreak}
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowArchive(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#D8CCB6] bg-[#FFFDF8] hover:bg-[#F2EBD9] text-xs font-medium text-[#153B5E] cursor-pointer transition-colors"
              title={ui.archive}
            >
              <Calendar className="h-3.5 w-3.5 text-[#2C6B43]" />
              <span className="hidden md:inline">{ui.archive}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowStats(true)}
              className="h-8 w-8 rounded-lg border border-[#D8CCB6] bg-[#FFFDF8] hover:bg-[#F2EBD9] text-[#153B5E] inline-flex items-center justify-center cursor-pointer transition-colors"
              aria-label={ui.stats}
              title={ui.stats}
            >
              <BarChart3 className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setShowHelp(true)}
              className="h-8 w-8 rounded-lg border border-[#D8CCB6] bg-[#FFFDF8] hover:bg-[#F2EBD9] text-[#153B5E] inline-flex items-center justify-center cursor-pointer transition-colors"
              aria-label={ui.howToPlay}
              title={ui.howToPlay}
            >
              <HelpCircle className="h-4 w-4" />
            </button>

            {/* Sound Mute/Unmute Toggle */}
            <button
              type="button"
              onClick={() => updatePrefs({ soundMuted: !soundMuted })}
              className="h-8 w-8 rounded-lg border border-[#D8CCB6] bg-[#FFFDF8] hover:bg-[#F2EBD9] text-[#153B5E] inline-flex items-center justify-center cursor-pointer transition-colors"
              aria-label={soundMuted ? ui.soundOff : ui.soundOn}
              title={soundMuted ? ui.soundOff : ui.soundOn}
            >
              {soundMuted ? (
                <VolumeX className="h-4 w-4 text-[#9A9488]" />
              ) : (
                <Volume2 className="h-4 w-4 text-[#2C6B43]" />
              )}
            </button>

            {/* Top-Right DE | EN Language Pill Toggle */}
            <div
              className="inline-flex rounded-lg border border-[#C8B99D] bg-[#F2EBD9] p-0.5 text-[11px] font-bold"
              role="group"
              aria-label="Language"
            >
              <button
                type="button"
                onClick={() => updatePrefs({ locale: "de" })}
                className={`px-2 py-1 rounded-md transition-all cursor-pointer ${
                  locale === "de"
                    ? "bg-[#153B5E] text-white shadow-xs"
                    : "text-[#153B5E] hover:bg-[#FFFDF8]/70"
                }`}
              >
                DE
              </button>
              <button
                type="button"
                onClick={() => updatePrefs({ locale: "en" })}
                className={`px-2 py-1 rounded-md transition-all cursor-pointer ${
                  locale === "en"
                    ? "bg-[#153B5E] text-white shadow-xs"
                    : "text-[#153B5E] hover:bg-[#FFFDF8]/70"
                }`}
              >
                EN
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Container — Generous Wide Desktop Alpine Proportions */}
      <main className="relative z-10 flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6 sm:space-y-7">
        {/* ============================================================
            LANDING / DAILY BRIEFING
           ============================================================ */}
        {phase === "landing" && (
          <div className="space-y-6 sm:space-y-7 animate-card-enter">
            {/* Heinrich Berann Alpine Panorama Hero Card with Blooming Bavarian Geraniums */}
            <section className="rounded-2xl overflow-visible border-2 border-[#C8B99D] heimat-paper shadow-[0_12px_34px_rgba(21,59,94,0.1)] relative">
              <div className="relative min-h-[275px] sm:min-h-0 sm:aspect-[16/7.4] w-full overflow-hidden rounded-t-[14px] bg-[#153B5E] flex flex-col justify-between p-4 pb-10 sm:p-5 sm:pb-6 gap-5">
                <img
                  src={assetPath("/art/hero-berann-panorama.jpg")}
                  alt={
                    locale === "en"
                      ? "Heinrich Berann-style hand-painted Oberbayern panorama with grazing cows, timber barns, turquoise lakes, spruce forests, and sunlit Alps"
                      : "Handgemaltes Heinrich-Berann-Alpenpanorama von Oberbayern mit grasenden Kühen, Bauernhöfen, Seen, Bergwäldern und sonnigen Alpengipfeln"
                  }
                  className="absolute inset-0 w-full h-full object-cover object-center animate-panorama-breathe"
                />
                {/* Gentle animated drifting alpine clouds & soaring golden eagle across Berann sky */}
                <svg
                  viewBox="0 0 800 180"
                  className="pointer-events-none absolute top-0 left-0 right-0 w-full h-32"
                  aria-hidden="true"
                >
                  <g className="map-cloud-a" fill="#FFFDF8" fillOpacity="0.38">
                    <path d="M120 34 C120 26 132 22 141 27 C148 16 168 17 175 27 C185 26 193 33 190 40 L120 40 Z" />
                  </g>
                  <g className="map-cloud-b" fill="#FFFDF8" fillOpacity="0.32">
                    <path d="M600 28 C600 21 610 18 618 22 C624 14 640 14 646 22 C654 21 660 27 658 33 L600 33 Z" />
                  </g>
                  <g className="map-eagle" fill="#2A1A10" fillOpacity="0.72">
                    <path d="M510 52 Q518 44 526 51 Q534 44 542 52 Q534 49 526 54 Q518 49 510 52 Z" />
                  </g>
                </svg>

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#10283E]/88 via-[#10283E]/25 to-[#10283E]/15" />

                <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-[#FFFDF8]/95 text-[#153B5E] border border-[#D8CCB6] text-[11px] sm:text-xs font-bold shadow-xs">
                      Stigl #{puzzle.dayNumber}
                      {puzzle.dayNumber === todayDayNumber
                        ? ` · ${ui.today}`
                        : ""}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-[#153B5E]/88 text-[#FFFDF8] text-[11px] sm:text-xs font-medium backdrop-blur-xs border border-white/15">
                      {route.name} · {route.maxKm} km
                    </span>
                  </div>

                  {hydrated && (
                    <button
                      type="button"
                      onClick={() => setShowStats(true)}
                      className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#10283E]/78 hover:bg-[#10283E]/92 text-[#FFFDF8] text-xs font-medium backdrop-blur-xs border border-[#FFD86B]/35 cursor-pointer transition-colors"
                    >
                      <span>{rank.currentEmoji}</span>
                      <span>{rank.currentTitle}</span>
                    </button>
                  )}
                </div>

                <div className="relative z-10 sm:pr-44 text-[#FFFDF8] space-y-1.5">
                  <h1 className="font-serif-display text-2xl sm:text-3xl font-bold tracking-tight leading-tight drop-shadow-xs">
                    {puzzleTitle}
                  </h1>
                  <p className="text-xs sm:text-sm text-[#EFE8D8] max-w-xl leading-relaxed drop-shadow-xs">
                    {ui.heroDesc}
                  </p>
                </div>

                {/* Lush Bavarian Geraniums, Edelweiss & Gentian Flower Swag grounded on hero edge */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none select-none absolute -bottom-2 sm:-bottom-3 right-2 sm:right-5 w-24 sm:w-44 z-20"
                >
                  <img
                    src={assetPath("/art/ui/flowers-cluster.webp")}
                    alt=""
                    className="w-full h-auto drop-shadow-md"
                  />
                </div>
              </div>

              {/* Action Controls & Mode Switcher */}
              <div className="relative p-4 sm:p-6 space-y-5 overflow-hidden rounded-b-[14px]">
                {/* Subtle Lüftlmalerei bottom corner accents matching Question Cards */}
                <div className="hidden sm:block pointer-events-none absolute bottom-0 left-0 opacity-60">
                  <LueftlCorner size="sm" flipY />
                </div>
                <div className="hidden sm:block pointer-events-none absolute bottom-0 right-0 opacity-60">
                  <LueftlCorner size="sm" flipX flipY />
                </div>
                <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      updatePrefs({ gemuetlichMode: !gemuetlichMode })
                    }
                    className={`w-full sm:w-auto inline-flex items-center justify-center sm:justify-start gap-2 px-3 py-2 rounded-xl border text-xs font-semibold btn-tactile cursor-pointer ${
                      gemuetlichMode
                        ? "border-[#2C6B43] bg-[#EBF5ED] text-[#1D5432]"
                        : "border-[#D8CCB6] bg-[#F6F1E4] text-[#162C42] hover:border-[#2B74A8]"
                    }`}
                  >
                    {gemuetlichMode ? (
                      <>
                        <Leaf className="h-4 w-4 text-[#2C6B43]" />
                        {ui.relaxedModeOn}
                      </>
                    ) : (
                      <>
                        <Timer className="h-4 w-4 text-[#2B74A8]" />
                        {ui.timedModeOn}
                      </>
                    )}
                  </button>

                  <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2">
                    {hydrated && savedRun ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setStageResults(savedRun.stages);
                            displayKmRef.current = savedRun.totalKm;
                            setDisplayKm(savedRun.totalKm);
                            setPhase("finished");
                          }}
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#153B5E] hover:bg-[#1E507D] text-white font-semibold text-sm btn-tactile cursor-pointer whitespace-nowrap"
                        >
                          {ui.viewResult} ({savedRun.totalKm} km)
                          <ArrowRight className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={handleStartGame}
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-[#C8B99D] bg-[#FFFDF8] hover:bg-[#F2EBD9] text-[#153B5E] font-semibold text-sm btn-tactile cursor-pointer whitespace-nowrap"
                        >
                          <RotateCcw className="h-4 w-4" />
                          {ui.playAgain}
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={handleStartGame}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#2C6B43] hover:bg-[#235736] text-white font-display font-bold text-sm sm:text-base shadow-sm btn-tactile cursor-pointer whitespace-nowrap"
                      >
                        <Play className="h-4 w-4 fill-current shrink-0" />
                        {ui.startTour}
                      </button>
                    )}

                    {/* Endless Random Mix Button */}
                    <button
                      type="button"
                      onClick={handleStartRandomMix}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[#C8B99D] bg-[#F2EBD9] hover:bg-[#E8DEC5] text-[#153B5E] font-semibold text-sm btn-tactile cursor-pointer whitespace-nowrap"
                    >
                      <Shuffle className="h-4 w-4 text-[#9A562E] shrink-0" />
                      {ui.randomTour}
                    </button>
                  </div>
                </div>

                {/* Interactive Musical Wildlife Distance Strip */}
                <div className="relative z-10 pt-4 border-t border-[#E6DEC8]">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#5D6B78] mb-3">
                    <span>{ui.rarityLadderTitle}</span>
                    <span className="text-[#9A562E] font-medium">
                      {locale === "en"
                        ? "Tap a badge to preview!"
                        : "Tippe ein Tier an!"}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                    {([1, 2, 3, 4, 5, 6] as const).map((tier) => {
                      const m = TIER_META[tier];
                      const isBouncing = bouncedTier === tier;
                      return (
                        <button
                          key={tier}
                          type="button"
                          onClick={() => {
                            setBouncedTier(null);
                            window.requestAnimationFrame(() =>
                              setBouncedTier(tier)
                            );
                            playMatchSound(tier, soundMuted);
                            if (tier === 6) triggerConfetti("subtle");
                          }}
                          className={`flex flex-col items-center rounded-xl p-2.5 sm:p-3 border border-[#D8CCB6]/85 hover:-translate-y-1.5 hover:shadow-sm transition-all duration-200 cursor-pointer ${
                            isBouncing ? "animate-badge-reveal" : ""
                          }`}
                          style={{ backgroundColor: m.softBgHex }}
                        >
                          {m.badgeSrc && (
                            <img
                              src={m.badgeSrc}
                              alt={tierName(tier)}
                              className="w-12 h-12 sm:w-13 sm:h-13 object-contain drop-shadow-xs animate-wildlife-idle"
                              style={{ animationDelay: `${tier * 0.45}s` }}
                            />
                          )}
                          <span
                            className="font-serif-display text-[11px] font-bold mt-1 text-center leading-tight"
                            style={{ color: m.textHex }}
                          >
                            {tierName(tier)}
                          </span>
                          <span className="font-mono-num text-[11px] font-semibold text-[#4E5F6E]">
                            +{m.distanceKm} km
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>

            {/* Preview of Today's Berann Panorama Map */}
            <BavariaRouteMap
              route={route}
              currentKm={savedRun ? savedRun.totalKm : 0}
              locale={locale}
              onPoiDiscovered={handlePoiDiscovered}
              discoveredPoiIds={stats.discoveredPois ?? []}
            />
          </div>
        )}

        {/* ============================================================
            ACTIVE GAMEPLAY & STAGE REVEAL
           ============================================================ */}
        {(phase === "playing" || phase === "stage_reveal") &&
          currentQuestion && (
            <div className="space-y-6 relative">
              {/* Floating Physics Score Burst — anchored high near header so it never overlaps Reveal copy */}
              {floatingScore && (
                <div
                  key={floatingScore.id}
                  className="pointer-events-none fixed left-1/2 top-20 sm:top-24 z-[1300] px-4 py-1.5 rounded-full heimat-paper shadow-lg border-2 font-serif-display font-bold text-base sm:text-lg animate-float-score"
                  style={{
                    borderColor: floatingScore.accent,
                    color: floatingScore.accent,
                  }}
                >
                  {floatingScore.text}
                </div>
              )}

              {/* Cartoon Alpine Ridge 7-Stage Progress & Daily Quest */}
              <MountainProgressBar
                puzzle={puzzle}
                stageIndex={stageIndex}
                stageResults={stageResults}
                displayKm={displayKm}
                maxKm={route.maxKm}
                nextCheckpointText={nextCheckpointText}
                comboCount={comboCount}
                questText={dailyQuest.text}
                questDone={dailyQuest.done}
                locale={locale}
              />

              {/* Persistent Bavarian Heimat Card — never unmounts on answer submit, so corners & watercolor stay rock-solid! */}
              <div className="pb-5">
                <BavarianHeimatCard
                  boostArmed={phase === "playing" && boostArmed}
                  showFlowers={true}
                  showMeadow={true}
                  meadowSrc={currentScene?.src}
                  meadowAlt={
                    currentScene
                      ? locale === "en"
                        ? currentScene.labelEn
                        : currentScene.labelDe
                      : ""
                  }
                  meadowCaption={
                    currentScene
                      ? locale === "en"
                        ? currentScene.labelEn
                        : currentScene.labelDe
                      : undefined
                  }
                  accentBorderColor={
                    phase === "stage_reveal" && lastResult
                      ? `${TIER_META[lastResult.tier].accentHex}90`
                      : undefined
                  }
                >
                  {phase === "playing" ? (
                    <div
                      key={`${currentQuestion.id}-playing`}
                      className="space-y-5 sm:space-y-6 animate-stage-swap"
                    >
                      {/* Header Row: Stage/Category Pills + Swinging Brass Cowbell Timer, with Full-Width Question Title Below */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2.5 sm:gap-4">
                          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap min-w-0">
                            <span className="px-2.5 sm:px-3 py-1 rounded-full bg-[#153B5E] text-[#FFFDF8] text-[11px] sm:text-xs font-bold shadow-xs whitespace-nowrap">
                              {ui.stageOf(stageIndex + 1, 7)}
                            </span>
                            <span className="px-2.5 sm:px-3 py-0.5 rounded-full bg-[#F2EBD9] border border-[#C8B99D] text-[11px] sm:text-xs font-semibold text-[#2C6B43]">
                              {getCategoryLabel(currentQuestion.category, locale)}
                            </span>
                            {boostArmed && (
                              <span className="px-2.5 py-0.5 rounded-full bg-[#FFF8E6] border border-[#D4962A]/60 text-[#7C500A] text-[11px] font-bold animate-badge-reveal">
                                ⚡{" "}
                                {locale === "en"
                                  ? "+50% Boost Armed (Tier 4+)"
                                  : "+50% Gipfel-Boost aktiv (ab Mankei)"}
                              </span>
                            )}
                          </div>

                          {/* Interactive Hanging Swinging Brass Cowbell Timer */}
                          <CowbellTimer
                            timeLeft={timeLeft}
                            isUrgent={isUrgent}
                            relaxed={gemuetlichMode}
                            relaxedLabel={ui.relaxedPill}
                            onBellClick={handleBellClick}
                            isRinging={isBellRinging}
                            onRingEnd={() => setIsBellRinging(false)}
                          />
                        </div>

                        <h2 className="font-serif-display text-xl sm:text-[27px] font-bold text-[#153B5E] leading-snug tracking-tight">
                          {locale === "en"
                            ? currentQuestion.promptEn ?? currentQuestion.prompt
                            : currentQuestion.prompt}
                        </h2>
                      </div>

                      {/* Compass Hint Callout */}
                      {activeHintText && (
                        <div className="rounded-xl bg-[#FFF8E6] border border-[#D4962A]/45 px-4 py-2.5 text-xs font-medium text-[#7C500A] flex items-center gap-2 animate-stage-swap">
                          <Compass className="h-4 w-4 text-[#D4962A] shrink-0" />
                          <span>{activeHintText}</span>
                        </div>
                      )}

                      {/* Concept 01: Bad Tölz Lüftlmalerei Painted Cartouche Input & Royal Bavarian Navy Ceramic Submit Pill */}
                      <form
                        onSubmit={handleSubmitGuess}
                        onAnimationEnd={() => setIsShaking(false)}
                        className={`space-y-3.5 ${isShaking ? "animate-shake" : ""}`}
                      >
                        <LueftlInputBar
                          inputRef={inputRef}
                          value={inputValue}
                          onChange={setInputValue}
                          placeholder={ui.inputPlaceholder}
                          submitLabel={ui.submit}
                        />

                        <div className="flex flex-wrap items-center justify-between gap-2 px-1 sm:px-3 min-h-[28px]">
                          {wrongMessage ? (
                            <span className="text-xs font-semibold text-[#B83B3B] bg-[#FDF0EE] px-2.5 py-0.5 rounded-full border border-[#B83B3B]/20 animate-stage-swap">
                              {wrongMessage}
                            </span>
                          ) : (
                            <span className="text-xs text-[#5D6B78]">
                              {ui.freeRetryHint}
                            </span>
                          )}

                          <div className="flex flex-wrap items-center gap-x-2 sm:gap-x-3 gap-y-1.5">
                            {/* Gipfel-Boost Powerup (1x per tour) */}
                            <button
                              type="button"
                              onClick={handleToggleBoost}
                              disabled={boostsLeft <= 0}
                              className={`inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-bold transition-colors whitespace-nowrap ${
                                boostArmed
                                  ? "bg-[#D4962A] text-white shadow-xs cursor-pointer"
                                  : boostsLeft > 0
                                    ? "bg-[#FFF8E6] text-[#7C500A] border border-[#D4962A]/45 hover:bg-[#FDEFC6] cursor-pointer"
                                    : "bg-[#EFEAE0] text-[#B8B0A0] cursor-not-allowed"
                              }`}
                              title={
                                locale === "en"
                                  ? "Risk/Reward: +50% km if you hit Alpine Marmot, Chamois or Golden Eagle!"
                                  : "Risiko-Bonus: +50 % km bei Mankei, Gams oder Steinadler!"
                              }
                            >
                              <Zap className="h-3.5 w-3.5 shrink-0" />
                              {locale === "en"
                                ? `Boost (${boostsLeft})`
                                : `Boost (${boostsLeft})`}
                            </button>

                            {/* Compass Hint Lifeline (1x per tour) */}
                            <button
                              type="button"
                              onClick={handleUseHint}
                              disabled={hintsLeft <= 0 || Boolean(activeHintText)}
                              className={`inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap ${
                                hintsLeft > 0 && !activeHintText
                                  ? "text-[#153B5E] hover:text-[#2C6B43] cursor-pointer"
                                  : "text-[#B8B0A0] cursor-not-allowed"
                              }`}
                            >
                              <Compass className="h-3.5 w-3.5 shrink-0" />
                              <span className="sm:hidden">
                                {locale === "en"
                                  ? `Hint (${hintsLeft})`
                                  : `Tipp (${hintsLeft})`}
                              </span>
                              <span className="hidden sm:inline">
                                {ui.hintBtn(hintsLeft)}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={handleSkipStage}
                              className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-medium text-[#6C665A] hover:text-[#153B5E] cursor-pointer whitespace-nowrap"
                            >
                              <SkipForward className="h-3.5 w-3.5 shrink-0" />
                              {ui.skip}
                            </button>
                          </div>
                        </div>
                      </form>
                    </div>
                  ) : (
                    lastResult && (
                      <div
                        key={`${currentQuestion.id}-reveal`}
                        className="space-y-4 animate-stage-swap"
                      >
                        <div className="flex flex-col sm:flex-row items-center gap-4">
                          {/* Animated Illustrated Wildlife Badge + Rotating Golden Sunburst for Rare Tiers! */}
                          <div
                            className="relative h-26 w-26 rounded-2xl flex items-center justify-center shrink-0 overflow-hidden"
                            style={{
                              backgroundColor: TIER_META[lastResult.tier].softBgHex,
                            }}
                          >
                            {lastResult.tier >= 5 && (
                              <svg
                                viewBox="0 0 120 120"
                                className="absolute inset-0 w-full h-full animate-sunburst opacity-35"
                                aria-hidden="true"
                              >
                                {Array.from({ length: 12 }).map((_, i) => (
                                  <polygon
                                    key={i}
                                    points="60,60 54,4 66,4"
                                    fill={
                                      lastResult.tier === 6 ? "#D4962A" : "#2B74A8"
                                    }
                                    transform={`rotate(${i * 30} 60 60)`}
                                  />
                                ))}
                              </svg>
                            )}
                            <div className="relative z-10 animate-badge-reveal">
                              {TIER_META[lastResult.tier].badgeSrc ? (
                                <img
                                  src={TIER_META[lastResult.tier].badgeSrc!}
                                  alt={tierName(lastResult.tier)}
                                  className="w-21 h-21 object-contain animate-wildlife-idle"
                                />
                              ) : (
                                <span className="text-4xl">
                                  {TIER_META[lastResult.tier].emoji}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex-1 text-center sm:text-left space-y-1">
                            <div className="inline-flex items-center gap-2 flex-wrap justify-center sm:justify-start">
                              <span
                                className="px-2.5 py-0.5 rounded-full text-xs font-bold"
                                style={{
                                  backgroundColor:
                                    TIER_META[lastResult.tier].softBgHex,
                                  color: TIER_META[lastResult.tier].textHex,
                                }}
                              >
                                {tierName(lastResult.tier)} ·{" "}
                                {tierSubtitle(lastResult.tier)}
                              </span>
                              {lastResult.boostedBonusKm && (
                                <span className="px-2 py-0.5 rounded-full bg-[#D4962A] text-white text-[11px] font-bold">
                                  ⚡ +{lastResult.boostedBonusKm} km Boost!
                                </span>
                              )}
                              {lastResult.answerTimeMs !== undefined &&
                                lastResult.tier > 0 &&
                                lastResult.answerTimeMs < 4000 && (
                                  <span className="px-2 py-0.5 rounded-full bg-[#FFF7E2] text-[#7C500A] text-[11px] font-bold">
                                    ⚡ {(lastResult.answerTimeMs / 1000).toFixed(1)}s
                                  </span>
                                )}
                            </div>

                            <div className="flex items-baseline gap-2.5 justify-center sm:justify-start flex-wrap">
                              <span className="font-serif-display text-2xl sm:text-3xl font-bold text-[#162C42]">
                                {lastResult.matchedLabel ??
                                  (lastResult.timedOut
                                    ? ui.timedOutTitle
                                    : ui.skippedTitle)}
                              </span>
                              <span
                                className="font-mono-num text-xl font-bold"
                                style={{
                                  color: TIER_META[lastResult.tier].accentHex,
                                }}
                              >
                                +{lastResult.distanceKm} km
                              </span>
                            </div>

                            <p className="text-xs sm:text-sm text-[#4E5F6E] pt-1">
                              <strong className="text-[#153B5E]">
                                {ui.didYouKnow}
                              </strong>{" "}
                              {locale === "en"
                                ? currentQuestion.funFactEn ??
                                  currentQuestion.funFact
                                : currentQuestion.funFact}
                            </p>
                          </div>
                        </div>

                        {/* Peek at ultra-rare Steinadler answers */}
                        <div className="rounded-xl bg-[#FFF7E2] border border-[#D4962A]/30 px-3.5 py-2.5 flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-semibold text-[#7C500A] inline-flex items-center gap-1">
                            <Sparkles className="h-3.5 w-3.5" />
                            {ui.rareEaglesTitle}
                          </span>
                          {rarestSamples.map((a) => (
                            <span
                              key={a.label}
                              className="px-2.5 py-0.5 rounded-full bg-[#FFFDF8] text-[#6B4A10] border border-[#D4962A]/40 font-serif-display font-semibold"
                            >
                              {a.label}
                            </span>
                          ))}
                        </div>

                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={handleAdvanceStage}
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#2C6B43] hover:bg-[#235736] text-white font-semibold text-sm btn-tactile cursor-pointer shadow-xs"
                          >
                            {stageIndex + 1 < puzzle.questions.length
                              ? ui.nextStage(stageIndex + 2)
                              : ui.viewSummary}
                            <ArrowRight className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    )
                  )}
                </BavarianHeimatCard>
              </div>

              {/* Live Smooth Road-Gliding Cartoony Illustrated Map */}
              <BavariaRouteMap
                route={route}
                currentKm={Math.min(route.maxKm, totalKm)}
                locale={locale}
                onPoiDiscovered={handlePoiDiscovered}
                discoveredPoiIds={stats.discoveredPois ?? []}
              />
            </div>
          )}

        {/* ============================================================
            FINISHED SUMMARY & SOCIAL SHARING
           ============================================================ */}
        {phase === "finished" && (
          <div className="space-y-5 animate-card-enter">
            {/* Hero Result Card with Berann Panorama Backdrop & Blooming Flowers */}
            <section className="rounded-2xl bg-[#153B5E] text-[#FFFDF8] p-4 pb-12 sm:p-7 space-y-5 shadow-md relative overflow-visible border-2 border-[#C8B99D]">
              <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[14px]">
                <img
                  src={assetPath("/art/hero-berann-panorama.jpg")}
                  alt=""
                  aria-hidden="true"
                  className="w-full h-full object-cover opacity-22 mix-blend-luminosity"
                />
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none select-none absolute -bottom-3 sm:-bottom-5 right-3 sm:right-4 z-30 w-24 sm:w-44"
              >
                <img
                  src={assetPath("/art/ui/flowers-cluster.webp")}
                  alt=""
                  className="w-full h-auto drop-shadow-md"
                />
              </div>
              <div className="relative z-10 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#EFE8D8]">
                    <span>
                      {puzzle.isRandomMix
                        ? `Stigl ${ui.randomMixTitle}`
                        : `Stigl #${puzzle.dayNumber}`}{" "}
                      {ui.tourCompleted}
                    </span>
                    <span>·</span>
                    <span>{route.name}</span>
                  </div>
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono-num text-4xl sm:text-5xl font-bold text-[#FFD86B]">
                      {displayKm} km
                    </span>
                    <span className="text-sm text-[#EFE8D8] font-mono-num">
                      / {route.maxKm} km
                    </span>
                  </div>
                  <p className="text-sm text-[#FFFDF8]/92">
                    {ui.checkpointReached}{" "}
                    <strong className="font-serif-display">{reachedCheckpoint.name}</strong> (
                    {reachedCheckpoint.region})
                  </p>
                </div>

                {/* Wolpertinger Special Trophy */}
                {earnedWolpertinger && (
                  <div className="flex items-center gap-2.5 rounded-xl bg-white/12 border border-[#FFD86B]/50 px-3.5 py-2.5 animate-badge-reveal">
                    <img
                      src={WOLPERTINGER_META.badgeSrc}
                      alt="Wolpertinger"
                      className="w-12 h-12 object-contain animate-float"
                    />
                    <div>
                      <div className="font-serif-display text-xs font-bold text-[#FFD86B]">
                        {ui.wolpertingerUnlocked}
                      </div>
                      <div className="text-[11px] text-[#EFE8D8]">
                        {ui.wolpertingerSub}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Newly Unlocked Achievements Strip */}
              {newlyUnlockedIds.length > 0 && (
                <div className="rounded-xl bg-white/12 border border-[#FFD86B]/40 px-3.5 py-2.5 flex flex-wrap items-center gap-2 text-xs animate-card-enter">
                  <Award className="h-4 w-4 text-[#FFD86B] shrink-0" />
                  <span className="font-semibold text-[#FFD86B]">
                    {ui.newAchievement}
                  </span>
                  {newlyUnlockedIds.map((id) => {
                    const def = ACHIEVEMENTS.find((a) => a.id === id);
                    if (!def) return null;
                    return (
                      <span
                        key={id}
                        className="px-2 py-0.5 rounded-full bg-[#FFD86B] text-[#153B5E] font-bold"
                      >
                        {def.emoji}{" "}
                        {locale === "en" ? def.titleEn : def.titleDe}
                      </span>
                    );
                  })}
                </div>
              )}

              {/* Visual Row of 7 Earned Wildlife Badges */}
              <div className="grid grid-cols-7 gap-1 sm:gap-2.5 pt-1">
                {activeResults.map((res, idx) => {
                  const m = TIER_META[res.tier as RarityTier];
                  return (
                    <div
                      key={res.questionId}
                      className="rounded-xl bg-white/10 border border-white/15 p-1 sm:p-2 flex flex-col items-center text-center hover:bg-white/15 transition-colors"
                    >
                      {m.badgeSrc ? (
                        <img
                          src={m.badgeSrc}
                          alt={tierName(res.tier)}
                          className="w-7 h-7 sm:w-11 sm:h-11 object-contain"
                        />
                      ) : (
                        <div className="w-7 h-7 sm:w-11 sm:h-11 flex items-center justify-center text-lg sm:text-xl">
                          {m.emoji}
                        </div>
                      )}
                      <span className="font-mono-num text-[10px] sm:text-[11px] font-bold text-[#FFD86B] mt-1">
                        +{res.distanceKm}
                      </span>
                      <span className="text-[10px] text-[#EFE8D8] hidden sm:block truncate max-w-full">
                        #{idx + 1}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Share & Replay Actions */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleCopyShare}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#FFD86B] hover:bg-[#F5C53A] text-[#153B5E] font-serif-display font-bold text-sm btn-tactile cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4" />
                      {ui.copiedToast}
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      {ui.copyResult}
                    </>
                  )}
                </button>

                <a
                  href={`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#1FB859] text-white font-semibold text-sm btn-tactile"
                >
                  <Share2 className="h-4 w-4" />
                  WhatsApp
                </a>

                <button
                  type="button"
                  onClick={handleStartRandomMix}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-sm btn-tactile cursor-pointer"
                >
                  <Shuffle className="h-4 w-4 text-[#FFD65A]" />
                  {ui.randomTour}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const nextDay =
                      puzzle.dayNumber > 0 &&
                      puzzle.dayNumber < DAILY_PUZZLES.length
                        ? puzzle.dayNumber + 1
                        : 1;
                    handleSelectDay(nextDay);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm btn-tactile cursor-pointer"
                >
                  {ui.nextTour}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
              </div>
            </section>

            {/* Full Completed Route Map */}
            <BavariaRouteMap
              route={route}
              currentKm={Math.min(route.maxKm, totalKm)}
              locale={locale}
              expandedDefault={true}
              onPoiDiscovered={handlePoiDiscovered}
              discoveredPoiIds={stats.discoveredPois ?? []}
            />

            {/* Detailed 7-Stage Breakdown in Heimat Parchment Frame */}
            <section className="relative rounded-2xl heimat-paper border-2 border-[#C8B99D] shadow-[0_10px_30px_rgba(21,59,94,0.08)] overflow-hidden">
              <div className="pointer-events-none absolute top-0 left-0 opacity-65">
                <LueftlCorner size="sm" />
              </div>
              <div className="pointer-events-none absolute top-0 right-0 opacity-65">
                <LueftlCorner size="sm" flipX />
              </div>
              <div className="relative z-10 p-4 sm:p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <h2 className="font-serif-display font-bold text-lg text-[#153B5E]">
                  {ui.reviewTitle}
                </h2>
                <span className="text-xs text-[#6C665A]">{ui.reviewHint}</span>
              </div>

              <div className="divide-y divide-[#E6DEC8]">
                {activeResults.map((res, idx) => {
                  const q = puzzle.questions[idx];
                  const m = TIER_META[res.tier as RarityTier];
                  const isOpen = expandedReviewId === res.questionId;
                  const eagles = q
                    ? q.answers.filter((a) => a.tier === 6).slice(0, 6)
                    : [];

                  return (
                    <div
                      key={res.questionId}
                      className="py-3 first:pt-1 last:pb-1"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedReviewId(isOpen ? null : res.questionId)
                        }
                        className="w-full text-left flex items-center gap-3 cursor-pointer group"
                      >
                        <div
                          className="h-11 w-11 rounded-xl flex items-center justify-center shrink-0 border border-[#D8CCB6]/60"
                          style={{ backgroundColor: m.softBgHex }}
                        >
                          {m.badgeSrc ? (
                            <img
                              src={m.badgeSrc}
                              alt={tierName(res.tier)}
                              className="w-9 h-9 object-contain"
                            />
                          ) : (
                            <span className="text-lg">{m.emoji}</span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-[11px] font-semibold text-[#2C6B43]">
                            {ui.stageOf(idx + 1, 7)} ·{" "}
                            {getCategoryLabel(res.category, locale)}
                          </div>
                          <div className="text-sm font-serif-display font-bold text-[#162C42] truncate group-hover:text-[#153B5E]">
                            {locale === "en"
                              ? res.promptEn ?? res.prompt
                              : res.prompt}
                          </div>
                          <div className="text-xs text-[#4E5F6E]">
                            {ui.yourPick}{" "}
                            <strong className="font-serif-display text-[#162C42]">
                              {res.matchedLabel ?? ui.noMatch}
                            </strong>{" "}
                            · {tierName(res.tier)}
                            {res.boostedBonusKm ? " ⚡" : ""}
                          </div>
                        </div>
                        <div
                          className="font-mono-num text-sm font-bold shrink-0"
                          style={{ color: m.accentHex }}
                        >
                          +{res.distanceKm} km
                        </div>
                      </button>

                      {isOpen && q && (
                        <div className="mt-2.5 sm:ml-14 rounded-xl bg-[#F6F1E4] border border-[#D8CCB6] p-3 space-y-2 text-xs animate-card-enter">
                          <p className="text-[#4E5F6E]">
                            <strong className="text-[#153B5E]">
                              {ui.didYouKnow}
                            </strong>{" "}
                            {locale === "en"
                              ? q.funFactEn ?? q.funFact
                              : q.funFact}
                          </p>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-semibold text-[#7C500A]">
                              🦅 {ui.rareEaglesTitle}
                            </span>
                            {eagles.map((e) => (
                              <span
                                key={e.label}
                                className="px-2.5 py-0.5 rounded-full bg-[#FFF8E6] text-[#6B4A10] border border-[#D4962A]/40 font-serif-display font-semibold"
                              >
                                {e.label}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              </div>
              {/* Painted Allgäu Farmhouse & Cows Countryside Vignette Footer */}
              <CountrysideVignette
                src="/art/ui/scene-allgaeu-farm.webp"
                className="-mt-2 pb-4"
                maxHeightClass="max-h-[160px]"
              />
            </section>
          </div>
        )}
      </main>

      {/* Modals */}
      {showStats && (
        <StatsModal
          stats={stats}
          locale={locale}
          onClose={() => setShowStats(false)}
        />
      )}
      {showHelp && (
        <HowToPlayModal locale={locale} onClose={() => setShowHelp(false)} />
      )}
      {showArchive && (
        <ArchiveModal
          puzzles={DAILY_PUZZLES}
          activeDayNumber={activeDayNumber}
          todayDayNumber={todayDayNumber}
          runs={runs}
          locale={locale}
          onSelectDay={handleSelectDay}
          onStartRandomMix={handleStartRandomMix}
          onClose={() => setShowArchive(false)}
        />
      )}
    </div>
  );
}
