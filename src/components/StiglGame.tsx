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
  Send,
  Share2,
  Shuffle,
  SkipForward,
  Sparkles,
  Timer,
  Volume2,
  VolumeX,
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

const BavariaRouteMap = dynamic(() => import("@/components/BavariaRouteMap"), {
  ssr: false,
  loading: () => (
    <div className="h-[260px] rounded-2xl border border-[#004B87]/15 bg-[#EFF6FC] flex items-center justify-center text-xs text-[#475569]">
      Karte von Südbayern wird geladen…
    </div>
  ),
});

const STAGE_SECONDS = 25;

type Phase = "landing" | "playing" | "stage_reveal" | "finished";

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
  const [shakeKey, setShakeKey] = useState(0);
  const [timeLeft, setTimeLeft] = useState(STAGE_SECONDS);
  const [lastResult, setLastResult] = useState<StageResult | null>(null);
  const [comboCount, setComboCount] = useState(0);
  const [hintsLeft, setHintsLeft] = useState(1);
  const [activeHintText, setActiveHintText] = useState<string | null>(null);
  const [newlyUnlockedIds, setNewlyUnlockedIds] = useState<AchievementId[]>([]);

  // Physics feedback state
  const [confettiKey, setConfettiKey] = useState(0);
  const [confettiIntensity, setConfettiIntensity] = useState<
    "subtle" | "medium" | "epic"
  >("medium");
  const [displayKm, setDisplayKm] = useState(0);

  // UI modals & feedback
  const [showStats, setShowStats] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showArchive, setShowArchive] = useState(false);
  const [copied, setCopied] = useState(false);
  const [expandedReviewId, setExpandedReviewId] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const stageStartMsRef = useRef<number>(Date.now());
  const displayKmRef = useRef<number>(0);

  // Hydrate persisted state from localStorage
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

  // Smooth rolling kilometre odometer animation
  useEffect(() => {
    const startVal = displayKmRef.current;
    const endVal = totalKm;
    if (startVal === endVal) return;

    const duration = 620;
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

  const updatePrefs = (patch: Partial<{ gemuetlichMode: boolean; locale: Locale; soundMuted: boolean }>) => {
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

  const lockStageResult = useCallback(
    (result: StageResult) => {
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
        if (result.tier >= 5) {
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
    [stageResults, puzzle, gemuetlichMode, soundMuted, triggerConfetti]
  );

  // 25-second stage timer with urgent last-5s gentle tick
  useEffect(() => {
    if (phase !== "playing" || gemuetlichMode) return;
    if (timeLeft <= 0) {
      lockStageResult({
        questionId: currentQuestion.id,
        category: currentQuestion.category,
        prompt: currentQuestion.prompt,
        promptEn: currentQuestion.promptEn,
        userInput: inputValue.trim(),
        matchedLabel: null,
        tier: 0,
        distanceKm: 0,
        timedOut: true,
        skipped: false,
        attempts,
      });
      return;
    }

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
  }, [
    phase,
    gemuetlichMode,
    timeLeft,
    currentQuestion,
    inputValue,
    attempts,
    lockStageResult,
    soundMuted,
  ]);

  // Auto-focus answer input when entering a stage
  useEffect(() => {
    if (phase === "playing") {
      stageStartMsRef.current = Date.now();
      window.setTimeout(() => inputRef.current?.focus(), 70);
    }
  }, [phase, stageIndex]);

  // Allow Enter key to advance during stage reveal
  useEffect(() => {
    if (phase !== "stage_reveal") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleAdvanceStage();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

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
      setShakeKey((k) => k + 1);
      setInputValue("");
      playWrongSound(soundMuted);
      inputRef.current?.focus();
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

  const timerRadius = 21;
  const timerCircumference = 2 * Math.PI * timerRadius;
  const timerDashOffset = timerCircumference * (1 - timeLeft / STAGE_SECONDS);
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

  return (
    <div className="min-h-screen flex flex-col rauten-surface">
      {/* Physics Confetti Overlay */}
      <ConfettiCanvas burstKey={confettiKey} intensity={confettiIntensity} />

      {/* Top Bavarian Weiß-Blau Header */}
      <header className="sticky top-0 z-40 bg-white/92 backdrop-blur-md border-b border-[#004B87]/12">
        <div className="max-w-3xl mx-auto px-3 sm:px-4 h-15 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              setCustomPuzzle(null);
              setPhase("landing");
            }}
            className="flex items-center gap-2.5 cursor-pointer group min-w-0"
          >
            <StiglLogo size={38} />
            <div className="text-left min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-display font-bold text-lg tracking-tight text-[#004B87] leading-none">
                  Stigl
                </span>
                <span className="font-mono-num text-[11px] font-semibold px-1.5 py-0.5 rounded-md bg-[#EFF6FC] text-[#008CD2]">
                  {puzzle.isRandomMix ? "🎲 Mix" : `#${puzzle.dayNumber}`}
                </span>
              </div>
              <div className="text-[11px] text-[#64748B] leading-tight hidden sm:block truncate">
                {ui.tagline}
              </div>
            </div>
          </button>

          {/* Right Action Cluster including DE | EN Toggle & Sound */}
          <div className="flex items-center gap-1.5 shrink-0">
            {hydrated && stats.currentStreak > 0 && (
              <div
                className="hidden xs:inline-flex sm:inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#FFF2F3] text-[#D94B5A] text-xs font-mono-num font-bold"
                title={ui.streakStat}
              >
                <Flame className="h-3.5 w-3.5" />
                {stats.currentStreak}
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowArchive(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#004B87]/15 bg-white hover:bg-[#EFF6FC] text-xs font-medium text-[#004B87] cursor-pointer transition-colors"
              title={ui.archive}
            >
              <Calendar className="h-3.5 w-3.5 text-[#008CD2]" />
              <span className="hidden md:inline">{ui.archive}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowStats(true)}
              className="h-8 w-8 rounded-lg border border-[#004B87]/15 bg-white hover:bg-[#EFF6FC] text-[#004B87] inline-flex items-center justify-center cursor-pointer transition-colors"
              aria-label={ui.stats}
              title={ui.stats}
            >
              <BarChart3 className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setShowHelp(true)}
              className="h-8 w-8 rounded-lg border border-[#004B87]/15 bg-white hover:bg-[#EFF6FC] text-[#004B87] inline-flex items-center justify-center cursor-pointer transition-colors"
              aria-label={ui.howToPlay}
              title={ui.howToPlay}
            >
              <HelpCircle className="h-4 w-4" />
            </button>

            {/* Sound Mute/Unmute Toggle */}
            <button
              type="button"
              onClick={() => updatePrefs({ soundMuted: !soundMuted })}
              className="h-8 w-8 rounded-lg border border-[#004B87]/15 bg-white hover:bg-[#EFF6FC] text-[#004B87] inline-flex items-center justify-center cursor-pointer transition-colors"
              aria-label={soundMuted ? ui.soundOff : ui.soundOn}
              title={soundMuted ? ui.soundOff : ui.soundOn}
            >
              {soundMuted ? (
                <VolumeX className="h-4 w-4 text-[#94A3B8]" />
              ) : (
                <Volume2 className="h-4 w-4 text-[#008CD2]" />
              )}
            </button>

            {/* Top-Right DE | EN Language Pill Toggle */}
            <div
              className="inline-flex rounded-lg border border-[#004B87]/20 bg-[#EFF6FC] p-0.5 text-[11px] font-bold"
              role="group"
              aria-label="Language"
            >
              <button
                type="button"
                onClick={() => updatePrefs({ locale: "de" })}
                className={`px-2 py-1 rounded-md transition-all cursor-pointer ${
                  locale === "de"
                    ? "bg-[#004B87] text-white shadow-xs"
                    : "text-[#004B87] hover:bg-white/60"
                }`}
              >
                DE
              </button>
              <button
                type="button"
                onClick={() => updatePrefs({ locale: "en" })}
                className={`px-2 py-1 rounded-md transition-all cursor-pointer ${
                  locale === "en"
                    ? "bg-[#004B87] text-white shadow-xs"
                    : "text-[#004B87] hover:bg-white/60"
                }`}
              >
                EN
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-4 py-5 sm:py-7 space-y-5">
        {/* ============================================================
            LANDING / DAILY BRIEFING
           ============================================================ */}
        {phase === "landing" && (
          <div className="space-y-5 animate-card-enter">
            {/* Storybook Alpenland Hero Card */}
            <section className="rounded-2xl overflow-hidden border border-[#004B87]/15 bg-white shadow-sm">
              <div className="relative aspect-[16/8.2] sm:aspect-[16/7.4] w-full overflow-hidden bg-[#004B87]">
                <img
                  src={assetPath("/art/hero-alpenland.jpg")}
                  alt="Bayerische Alpenlandschaft mit Frauenkirche, See, Bauernhof, Stigl und Zugspitze"
                  className="w-full h-full object-cover object-center transition-transform duration-700 hover:scale-[1.02]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#092742]/92 via-[#092742]/30 to-transparent" />

                <div className="absolute top-3.5 left-3.5 right-3.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-white/95 text-[#004B87] text-xs font-semibold shadow-xs">
                      Stigl #{puzzle.dayNumber}
                      {puzzle.dayNumber === todayDayNumber
                        ? ` · ${ui.today}`
                        : ""}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-[#004B87]/85 text-white text-xs font-medium backdrop-blur-xs">
                      {route.name} · {route.maxKm} km
                    </span>
                  </div>

                  {hydrated && (
                    <button
                      type="button"
                      onClick={() => setShowStats(true)}
                      className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#092742]/75 hover:bg-[#092742]/90 text-white text-xs font-medium backdrop-blur-xs border border-white/20 cursor-pointer transition-colors"
                    >
                      <span>{rank.currentEmoji}</span>
                      <span>{rank.currentTitle}</span>
                    </button>
                  )}
                </div>

                <div className="absolute bottom-4 left-4 right-4 text-white space-y-1">
                  <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                    {puzzleTitle}
                  </h1>
                  <p className="text-xs sm:text-sm text-[#DCEEFB] max-w-xl">
                    {ui.heroDesc}
                  </p>
                </div>
              </div>

              {/* Action Controls & Mode Switcher */}
              <div className="p-4 sm:p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      updatePrefs({ gemuetlichMode: !gemuetlichMode })
                    }
                    className={`inline-flex items-center justify-center sm:justify-start gap-2 px-3 py-2 rounded-xl border text-xs font-semibold btn-tactile cursor-pointer ${
                      gemuetlichMode
                        ? "border-[#2E8B57] bg-[#ECF8F1] text-[#1B5E3A]"
                        : "border-[#004B87]/15 bg-[#F7FAFD] text-[#0F2438] hover:border-[#008CD2]"
                    }`}
                  >
                    {gemuetlichMode ? (
                      <>
                        <Leaf className="h-4 w-4 text-[#2E8B57]" />
                        {ui.relaxedModeOn}
                      </>
                    ) : (
                      <>
                        <Timer className="h-4 w-4 text-[#008CD2]" />
                        {ui.timedModeOn}
                      </>
                    )}
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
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
                          className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#004B87] hover:bg-[#0063A8] text-white font-semibold text-sm btn-tactile cursor-pointer"
                        >
                          {ui.viewResult} ({savedRun.totalKm} km)
                          <ArrowRight className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={handleStartGame}
                          className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-[#004B87]/20 bg-white hover:bg-[#EFF6FC] text-[#004B87] font-semibold text-sm btn-tactile cursor-pointer"
                        >
                          <RotateCcw className="h-4 w-4" />
                          {ui.playAgain}
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={handleStartGame}
                        className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#004B87] hover:bg-[#0063A8] text-white font-display font-bold text-sm sm:text-base shadow-sm btn-tactile cursor-pointer"
                      >
                        <Play className="h-4 w-4 fill-current" />
                        {ui.startTour}
                      </button>
                    )}

                    {/* Endless Random Mix Button */}
                    <button
                      type="button"
                      onClick={handleStartRandomMix}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[#008CD2]/35 bg-[#EFF6FC] hover:bg-[#DCEEFB] text-[#004B87] font-semibold text-sm btn-tactile cursor-pointer"
                      title="7 zufällige Fragen aus allen 147 Fragen"
                    >
                      <Shuffle className="h-4 w-4 text-[#008CD2]" />
                      {ui.randomTour}
                    </button>
                  </div>
                </div>

                {/* Wildlife Distance Strip */}
                <div className="pt-3 border-t border-[#004B87]/10">
                  <div className="text-[11px] font-semibold text-[#64748B] mb-2">
                    {ui.rarityLadderTitle}
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {([1, 2, 3, 4, 5, 6] as const).map((tier) => {
                      const m = TIER_META[tier];
                      return (
                        <div
                          key={tier}
                          className="flex flex-col items-center rounded-xl p-2 border border-[#004B87]/8 hover:-translate-y-0.5 transition-transform duration-200"
                          style={{ backgroundColor: m.softBgHex }}
                        >
                          {m.badgeSrc && (
                            <img
                              src={m.badgeSrc}
                              alt={tierName(tier)}
                              className="w-11 h-11 object-contain"
                            />
                          )}
                          <span
                            className="text-[11px] font-bold mt-1 text-center leading-tight"
                            style={{ color: m.textHex }}
                          >
                            {tierName(tier)}
                          </span>
                          <span className="font-mono-num text-[11px] font-semibold text-[#475569]">
                            +{m.distanceKm} km
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>

            {/* Preview of Today's Real Illustrated Map */}
            <BavariaRouteMap
              route={route}
              currentKm={savedRun ? savedRun.totalKm : 0}
              locale={locale}
            />
          </div>
        )}

        {/* ============================================================
            ACTIVE GAMEPLAY & STAGE REVEAL
           ============================================================ */}
        {(phase === "playing" || phase === "stage_reveal") &&
          currentQuestion && (
            <div className="space-y-4">
              {/* Top 7-Stage Progress, Combo & Rolling Distance Odometer */}
              <div className="rounded-2xl bg-white border border-[#004B87]/12 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1.5">
                  {puzzle.questions.map((q, idx) => {
                    const res = stageResults[idx];
                    const isCurrent = idx === stageIndex;
                    const meta = res ? TIER_META[res.tier] : null;
                    return (
                      <div
                        key={q.id}
                        className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-mono-num font-bold transition-all duration-300 ${
                          res
                            ? "border border-[#004B87]/15 scale-100"
                            : isCurrent
                              ? "bg-[#004B87] text-white ring-4 ring-[#008CD2]/20 scale-105"
                              : "bg-[#EFF6FC] text-[#64748B]"
                        }`}
                        style={
                          meta
                            ? { backgroundColor: meta.softBgHex }
                            : undefined
                        }
                        title={
                          res
                            ? `${tierName(res.tier)} (+${res.distanceKm} km)`
                            : ui.stageOf(idx + 1, 7)
                        }
                      >
                        {res ? (
                          meta?.badgeSrc ? (
                            <img
                              src={meta.badgeSrc}
                              alt={tierName(res.tier)}
                              className="w-6 h-6 object-contain"
                            />
                          ) : (
                            <span>{meta?.emoji}</span>
                          )
                        ) : (
                          idx + 1
                        )}
                      </div>
                    );
                  })}

                  {comboCount >= 2 && (
                    <span className="ml-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FFF2F3] text-[#D94B5A] text-[11px] font-bold animate-badge-reveal">
                      <Flame className="h-3 w-3" />
                      {ui.comboLabel(comboCount)}
                    </span>
                  )}
                </div>

                <div className="text-right">
                  <div className="font-mono-num text-lg font-bold text-[#004B87] leading-none">
                    {displayKm}{" "}
                    <span className="text-xs font-medium text-[#64748B]">
                      / {route.maxKm} km
                    </span>
                  </div>
                  <div className="text-[11px] text-[#475569] mt-0.5">
                    {nextCheckpoint
                      ? ui.kmToNext(
                          Math.max(0, nextCheckpoint.km - totalKm),
                          nextCheckpoint.name
                        )
                      : ui.summitReached}
                  </div>
                </div>
              </div>

              {/* Question Card OR Stage Wildlife Reveal Card */}
              {phase === "playing" ? (
                <section
                  key={currentQuestion.id}
                  className="rounded-2xl bg-white border border-[#004B87]/15 p-5 sm:p-6 shadow-sm space-y-4 animate-card-enter"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="inline-flex items-center gap-2 flex-wrap">
                        <span className="px-2.5 py-1 rounded-full bg-[#EFF6FC] text-[#004B87] text-xs font-semibold">
                          {ui.stageOf(stageIndex + 1, 7)}
                        </span>
                        <span className="text-xs font-semibold text-[#008CD2]">
                          {getCategoryLabel(currentQuestion.category, locale)}
                        </span>
                      </div>
                      <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F2438] leading-snug">
                        {locale === "en"
                          ? currentQuestion.promptEn ?? currentQuestion.prompt
                          : currentQuestion.prompt}
                      </h2>
                    </div>

                    {/* Circular 25s Timer OR Gemütlich Pill */}
                    {gemuetlichMode ? (
                      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#ECF8F1] text-[#1B5E3A] text-xs font-semibold shrink-0">
                        <Leaf className="h-3.5 w-3.5" />
                        {ui.relaxedPill}
                      </div>
                    ) : (
                      <div
                        className={`relative h-14 w-14 shrink-0 flex items-center justify-center ${
                          isUrgent ? "animate-urgent" : ""
                        }`}
                      >
                        <svg
                          viewBox="0 0 52 52"
                          className="h-14 w-14 -rotate-90"
                        >
                          <circle
                            cx="26"
                            cy="26"
                            r={timerRadius}
                            fill="none"
                            stroke="#EFF6FC"
                            strokeWidth="4.5"
                          />
                          <circle
                            cx="26"
                            cy="26"
                            r={timerRadius}
                            fill="none"
                            stroke={isUrgent ? "#D94B5A" : "#008CD2"}
                            strokeWidth="4.5"
                            strokeLinecap="round"
                            strokeDasharray={timerCircumference}
                            strokeDashoffset={timerDashOffset}
                            className="transition-all duration-700 ease-linear"
                          />
                        </svg>
                        <span
                          className={`absolute font-mono-num text-base font-bold ${
                            isUrgent ? "text-[#D94B5A]" : "text-[#004B87]"
                          }`}
                        >
                          {timeLeft}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Compass Hint Callout (when triggered) */}
                  {activeHintText && (
                    <div className="rounded-xl bg-[#FFF8E6] border border-[#E2A528]/35 px-3.5 py-2 text-xs font-medium text-[#8C5B0A] flex items-center gap-2 animate-card-enter">
                      <Compass className="h-4 w-4 text-[#E2A528] shrink-0" />
                      <span>{activeHintText}</span>
                    </div>
                  )}

                  {/* Free-Text Answer Form */}
                  <form
                    key={shakeKey}
                    onSubmit={handleSubmitGuess}
                    className={`space-y-3 ${shakeKey > 0 ? "animate-shake" : ""}`}
                  >
                    <div className="flex gap-2">
                      <input
                        ref={inputRef}
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder={ui.inputPlaceholder}
                        autoComplete="off"
                        autoCorrect="off"
                        spellCheck={false}
                        className="flex-1 min-w-0 rounded-xl border-2 border-[#004B87]/20 bg-[#F7FAFD] px-4 py-3 text-base text-[#0F2438] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#008CD2] focus:outline-none transition-colors"
                      />
                      <button
                        type="submit"
                        className="px-5 py-3 rounded-xl bg-[#004B87] hover:bg-[#0063A8] text-white font-semibold text-sm inline-flex items-center gap-1.5 btn-tactile cursor-pointer shrink-0"
                      >
                        <Send className="h-4 w-4" />
                        <span className="hidden sm:inline">{ui.submit}</span>
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 min-h-[26px]">
                      {wrongMessage ? (
                        <span className="text-xs font-medium text-[#D94B5A]">
                          {wrongMessage}
                        </span>
                      ) : (
                        <span className="text-xs text-[#64748B]">
                          {ui.freeRetryHint}
                        </span>
                      )}

                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={handleUseHint}
                          disabled={hintsLeft <= 0 || Boolean(activeHintText)}
                          className={`inline-flex items-center gap-1 text-xs font-semibold transition-colors ${
                            hintsLeft > 0 && !activeHintText
                              ? "text-[#8C5B0A] hover:text-[#004B87] cursor-pointer"
                              : "text-[#CBD5E1] cursor-not-allowed"
                          }`}
                        >
                          <Compass className="h-3.5 w-3.5" />
                          {ui.hintBtn(hintsLeft)}
                        </button>

                        <button
                          type="button"
                          onClick={handleSkipStage}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B] hover:text-[#004B87] cursor-pointer"
                        >
                          <SkipForward className="h-3.5 w-3.5" />
                          {ui.skip}
                        </button>
                      </div>
                    </div>
                  </form>
                </section>
              ) : (
                lastResult && (
                  <section
                    className="rounded-2xl border-2 p-5 sm:p-6 shadow-sm space-y-4 bg-white animate-card-enter"
                    style={{
                      borderColor: `${TIER_META[lastResult.tier].accentHex}66`,
                    }}
                  >
                    <div className="flex flex-col sm:flex-row items-center gap-4">
                      {/* Animated Illustrated Wildlife Badge */}
                      <div
                        className="h-24 w-24 rounded-2xl flex items-center justify-center shrink-0 animate-badge-reveal"
                        style={{
                          backgroundColor: TIER_META[lastResult.tier].softBgHex,
                        }}
                      >
                        {TIER_META[lastResult.tier].badgeSrc ? (
                          <img
                            src={TIER_META[lastResult.tier].badgeSrc!}
                            alt={tierName(lastResult.tier)}
                            className="w-20 h-20 object-contain"
                          />
                        ) : (
                          <span className="text-4xl">
                            {TIER_META[lastResult.tier].emoji}
                          </span>
                        )}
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
                          {lastResult.answerTimeMs !== undefined &&
                            lastResult.tier > 0 &&
                            lastResult.answerTimeMs < 4000 && (
                              <span className="px-2 py-0.5 rounded-full bg-[#FFF8E6] text-[#8C5B0A] text-[11px] font-bold">
                                ⚡ {(lastResult.answerTimeMs / 1000).toFixed(1)}s
                              </span>
                            )}
                        </div>

                        <div className="flex items-baseline gap-2.5 justify-center sm:justify-start flex-wrap">
                          <span className="font-display text-2xl font-bold text-[#0F2438]">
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

                        <p className="text-xs sm:text-sm text-[#475569] pt-1">
                          <strong className="text-[#004B87]">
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
                    <div className="rounded-xl bg-[#FFF8E6] border border-[#E2A528]/25 px-3.5 py-2.5 flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-semibold text-[#8C5B0A] inline-flex items-center gap-1">
                        <Sparkles className="h-3.5 w-3.5" />
                        {ui.rareEaglesTitle}
                      </span>
                      {rarestSamples.map((a) => (
                        <span
                          key={a.label}
                          className="px-2 py-0.5 rounded-full bg-white text-[#6B4A10] border border-[#E2A528]/30 font-medium"
                        >
                          {a.label}
                        </span>
                      ))}
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={handleAdvanceStage}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#004B87] hover:bg-[#0063A8] text-white font-semibold text-sm btn-tactile cursor-pointer"
                      >
                        {stageIndex + 1 < puzzle.questions.length
                          ? ui.nextStage(stageIndex + 2)
                          : ui.viewSummary}
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </section>
                )
              )}

              {/* Live Smooth Road-Gliding Illustrated Bavaria Map */}
              <BavariaRouteMap
                route={route}
                currentKm={totalKm}
                locale={locale}
              />
            </div>
          )}

        {/* ============================================================
            FINISHED SUMMARY & SOCIAL SHARING
           ============================================================ */}
        {phase === "finished" && (
          <div className="space-y-5 animate-card-enter">
            {/* Hero Result Card */}
            <section className="rounded-2xl bg-[#004B87] text-white p-5 sm:p-6 space-y-5 shadow-sm relative overflow-hidden">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#BEE3F8]">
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
                    <span className="font-mono-num text-4xl sm:text-5xl font-bold text-[#FFD65A]">
                      {displayKm} km
                    </span>
                    <span className="text-sm text-[#BEE3F8] font-mono-num">
                      / {route.maxKm} km
                    </span>
                  </div>
                  <p className="text-sm text-white/90">
                    {ui.checkpointReached}{" "}
                    <strong>{reachedCheckpoint.name}</strong> (
                    {reachedCheckpoint.region})
                  </p>
                </div>

                {/* Wolpertinger Special Trophy if unlocked */}
                {earnedWolpertinger && (
                  <div className="flex items-center gap-2.5 rounded-xl bg-white/12 border border-[#FFD65A]/45 px-3.5 py-2.5 animate-badge-reveal">
                    <img
                      src={WOLPERTINGER_META.badgeSrc}
                      alt="Wolpertinger"
                      className="w-12 h-12 object-contain animate-float"
                    />
                    <div>
                      <div className="text-xs font-bold text-[#FFD65A]">
                        {ui.wolpertingerUnlocked}
                      </div>
                      <div className="text-[11px] text-[#DCEEFB]">
                        {ui.wolpertingerSub}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Newly Unlocked Achievements Strip */}
              {newlyUnlockedIds.length > 0 && (
                <div className="rounded-xl bg-white/12 border border-[#FFD65A]/35 px-3.5 py-2.5 flex flex-wrap items-center gap-2 text-xs animate-card-enter">
                  <Award className="h-4 w-4 text-[#FFD65A] shrink-0" />
                  <span className="font-semibold text-[#FFD65A]">
                    {ui.newAchievement}
                  </span>
                  {newlyUnlockedIds.map((id) => {
                    const def = ACHIEVEMENTS.find((a) => a.id === id);
                    if (!def) return null;
                    return (
                      <span
                        key={id}
                        className="px-2 py-0.5 rounded-full bg-[#FFD65A] text-[#092742] font-bold"
                      >
                        {def.emoji}{" "}
                        {locale === "en" ? def.titleEn : def.titleDe}
                      </span>
                    );
                  })}
                </div>
              )}

              {/* Visual Row of 7 Earned Wildlife Badges */}
              <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5 pt-1">
                {activeResults.map((res, idx) => {
                  const m = TIER_META[res.tier as RarityTier];
                  return (
                    <div
                      key={res.questionId}
                      className="rounded-xl bg-white/10 border border-white/15 p-1.5 sm:p-2 flex flex-col items-center text-center hover:bg-white/15 transition-colors"
                    >
                      {m.badgeSrc ? (
                        <img
                          src={m.badgeSrc}
                          alt={tierName(res.tier)}
                          className="w-9 h-9 sm:w-11 sm:h-11 object-contain"
                        />
                      ) : (
                        <div className="w-9 h-9 sm:w-11 sm:h-11 flex items-center justify-center text-xl">
                          {m.emoji}
                        </div>
                      )}
                      <span className="font-mono-num text-[11px] font-bold text-[#FFD65A] mt-1">
                        +{res.distanceKm}
                      </span>
                      <span className="text-[10px] text-[#BEE3F8] hidden sm:block truncate max-w-full">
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
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#FFD65A] hover:bg-[#F5C53A] text-[#092742] font-bold text-sm btn-tactile cursor-pointer"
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
                  href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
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
            </section>

            {/* Full Completed Route Map */}
            <BavariaRouteMap
              route={route}
              currentKm={totalKm}
              locale={locale}
              expandedDefault={true}
            />

            {/* Detailed 7-Stage Breakdown */}
            <section className="rounded-2xl bg-white border border-[#004B87]/15 p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-base text-[#004B87]">
                  {ui.reviewTitle}
                </h2>
                <span className="text-xs text-[#64748B]">{ui.reviewHint}</span>
              </div>

              <div className="divide-y divide-[#004B87]/10">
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
                          className="h-11 w-11 rounded-xl flex items-center justify-center shrink-0"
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
                          <div className="text-[11px] font-semibold text-[#008CD2]">
                            {ui.stageOf(idx + 1, 7)} ·{" "}
                            {getCategoryLabel(res.category, locale)}
                          </div>
                          <div className="text-sm font-semibold text-[#0F2438] truncate group-hover:text-[#004B87]">
                            {locale === "en"
                              ? res.promptEn ?? res.prompt
                              : res.prompt}
                          </div>
                          <div className="text-xs text-[#475569]">
                            {ui.yourPick}{" "}
                            <strong className="text-[#0F2438]">
                              {res.matchedLabel ?? ui.noMatch}
                            </strong>{" "}
                            · {tierName(res.tier)}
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
                        <div className="mt-2.5 ml-14 rounded-xl bg-[#F7FAFD] border border-[#004B87]/10 p-3 space-y-2 text-xs animate-card-enter">
                          <p className="text-[#475569]">
                            <strong className="text-[#004B87]">
                              {ui.didYouKnow}
                            </strong>{" "}
                            {locale === "en"
                              ? q.funFactEn ?? q.funFact
                              : q.funFact}
                          </p>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-semibold text-[#8C5B0A]">
                              🦅 {ui.rareEaglesTitle}
                            </span>
                            {eagles.map((e) => (
                              <span
                                key={e.label}
                                className="px-2 py-0.5 rounded-full bg-[#FFF8E6] text-[#6B4A10] border border-[#E2A528]/30 font-medium"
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
