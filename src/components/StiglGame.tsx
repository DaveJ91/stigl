"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  Calendar,
  Check,
  Copy,
  Flame,
  HelpCircle,
  Leaf,
  Play,
  RotateCcw,
  Send,
  Share2,
  SkipForward,
  Sparkles,
  Timer,
} from "lucide-react";
import { DAILY_PUZZLES, getPuzzleByDayNumber } from "@/data/puzzles";
import {
  getNextCheckpoint,
  getReachedCheckpoint,
  getRouteById,
} from "@/data/routes";
import { matchAnswer } from "@/lib/matcher";
import { assetPath } from "@/lib/assets";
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
  CompletedRun,
  PlayerStats,
  RarityTier,
  StageResult,
} from "@/types/game";
import StatsModal from "@/components/StatsModal";
import HowToPlayModal from "@/components/HowToPlayModal";
import ArchiveModal from "@/components/ArchiveModal";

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
  const [runs, setRuns] = useState<Record<number, CompletedRun>>({});
  const [stats, setStats] = useState<PlayerStats>(() => loadStats());
  const [gemuetlichMode, setGemuetlichMode] = useState<boolean>(false);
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

  // UI modals & feedback
  const [showStats, setShowStats] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showArchive, setShowArchive] = useState(false);
  const [copied, setCopied] = useState(false);
  const [expandedReviewId, setExpandedReviewId] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);

  // Hydrate persisted state from localStorage
  useEffect(() => {
    const loadedRuns = loadRuns();
    const loadedStats = loadStats();
    const prefs = loadPrefs();
    setRuns(loadedRuns);
    setStats(loadedStats);
    setGemuetlichMode(prefs.gemuetlichMode);
    setHydrated(true);
  }, []);

  const puzzle = useMemo(
    () => getPuzzleByDayNumber(activeDayNumber),
    [activeDayNumber]
  );
  const route = useMemo(() => getRouteById(puzzle.routeId), [puzzle.routeId]);
  const currentQuestion = puzzle.questions[stageIndex];
  const savedRun = runs[activeDayNumber] ?? null;

  const activeResults =
    phase === "finished" && savedRun && stageResults.length === 0
      ? savedRun.stages
      : stageResults;

  const totalKm = useMemo(
    () => activeResults.reduce((sum, s) => sum + s.distanceKm, 0),
    [activeResults]
  );

  const reachedCheckpoint = useMemo(
    () => getReachedCheckpoint(route, totalKm),
    [route, totalKm]
  );
  const nextCheckpoint = useMemo(
    () => getNextCheckpoint(route, totalKm),
    [route, totalKm]
  );

  const toggleGemuetlich = () => {
    const next = !gemuetlichMode;
    setGemuetlichMode(next);
    savePrefs({ gemuetlichMode: next });
  };

  const lockStageResult = useCallback(
    (result: StageResult) => {
      const nextResults = [...stageResults, result];
      setStageResults(nextResults);
      setLastResult(result);
      setWrongMessage(null);
      setInputValue("");
      setPhase("stage_reveal");

      // If final stage, persist completed run right away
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
        };
        const updatedStats = saveCompletedRun(completed);
        setStats(updatedStats);
        setRuns((prev) => ({ ...prev, [puzzle.dayNumber]: completed }));
      }
    },
    [stageResults, puzzle, gemuetlichMode]
  );

  // 25-second stage timer
  useEffect(() => {
    if (phase !== "playing" || gemuetlichMode) return;
    if (timeLeft <= 0) {
      lockStageResult({
        questionId: currentQuestion.id,
        category: currentQuestion.category,
        prompt: currentQuestion.prompt,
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
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, gemuetlichMode, timeLeft, currentQuestion, inputValue, attempts, lockStageResult]);

  // Auto-focus answer input when entering a stage
  useEffect(() => {
    if (phase === "playing") {
      window.setTimeout(() => inputRef.current?.focus(), 60);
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

  const handleStartGame = () => {
    setStageIndex(0);
    setStageResults([]);
    setLastResult(null);
    setInputValue("");
    setAttempts(0);
    setWrongMessage(null);
    setTimeLeft(STAGE_SECONDS);
    setPhase("playing");
  };

  const handleSelectDay = (dayNumber: number) => {
    setActiveDayNumber(dayNumber);
    setStageIndex(0);
    setStageResults([]);
    setLastResult(null);
    setInputValue("");
    setAttempts(0);
    setWrongMessage(null);
    setTimeLeft(STAGE_SECONDS);
    setExpandedReviewId(null);
    setPhase("landing");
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
        userInput: trimmed,
        matchedLabel: match.entry.label,
        tier: match.entry.tier,
        distanceKm: match.distanceKm,
        timedOut: false,
        skipped: false,
        attempts: attempts + 1,
      });
    } else {
      setAttempts((a) => a + 1);
      setWrongMessage(
        `„${trimmed}“ zählt leider nicht — kostet nix, probier weiter!`
      );
      setShakeKey((k) => k + 1);
      setInputValue("");
      inputRef.current?.focus();
    }
  };

  const handleSkipStage = () => {
    if (phase !== "playing") return;
    lockStageResult({
      questionId: currentQuestion.id,
      category: currentQuestion.category,
      prompt: currentQuestion.prompt,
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
      setTimeLeft(STAGE_SECONDS);
      setPhase("playing");
    } else {
      setPhase("finished");
    }
  };

  const handleCopyShare = async () => {
    const runToShare: CompletedRun = savedRun ?? {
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
    };

    const text = buildShareText(
      runToShare,
      reachedCheckpoint.name,
      stats.currentStreak
    );

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      // Fallback copy
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    }
  };

  const shareTextForWhatsapp = useMemo(() => {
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
    };
    return buildShareText(runObj, reachedCheckpoint.name, stats.currentStreak);
  }, [activeResults, savedRun, puzzle, totalKm, gemuetlichMode, reachedCheckpoint.name, stats.currentStreak]);

  // Circular timer ring calculation
  const timerRadius = 21;
  const timerCircumference = 2 * Math.PI * timerRadius;
  const timerDashOffset =
    timerCircumference * (1 - timeLeft / STAGE_SECONDS);
  const isUrgent = !gemuetlichMode && timeLeft <= 5;

  const rarestSamples = useMemo(() => {
    if (!currentQuestion) return [];
    return currentQuestion.answers
      .filter((a) => a.tier === 6)
      .slice(0, 4);
  }, [currentQuestion]);

  const earnedWolpertinger = checkWolpertinger(
    totalKm,
    activeResults.map((r) => r.tier)
  );

  return (
    <div className="min-h-screen flex flex-col rauten-surface">
      {/* Top Bavarian Weiß-Blau Header */}
      <header className="sticky top-0 z-40 bg-white/92 backdrop-blur-md border-b border-[#004B87]/12">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setPhase("landing")}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="h-9 w-9 rounded-xl bg-[#004B87] text-white flex items-center justify-center shadow-xs group-hover:bg-[#008CD2] transition-colors">
              {/* Crisp Wooden Stigl Mark */}
              <svg viewBox="0 0 28 28" className="w-5 h-5" fill="none">
                <path
                  d="M4 17H24M4 22H24M9 24L13 6M19 24L15 6M10.5 14H17.5M11.8 10H16.2"
                  stroke="#FFFFFF"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                />
                <polygon points="14,1.5 16.5,4 14,6.5 11.5,4" fill="#FFD65A" />
              </svg>
            </div>
            <div className="text-left">
              <div className="flex items-center gap-1.5">
                <span className="font-display font-bold text-lg tracking-tight text-[#004B87] leading-none">
                  Stigl
                </span>
                <span className="font-mono-num text-[11px] font-semibold px-1.5 py-0.5 rounded-md bg-[#EFF6FC] text-[#008CD2]">
                  #{puzzle.dayNumber}
                </span>
              </div>
              <div className="text-[11px] text-[#64748B] leading-tight hidden sm:block">
                Südbayern &amp; Alpen-Quiz
              </div>
            </div>
          </button>

          <div className="flex items-center gap-1.5">
            {hydrated && stats.currentStreak > 0 && (
              <div
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFF2F3] text-[#D94B5A] text-xs font-mono-num font-bold"
                title="Aktuelle Serie"
              >
                <Flame className="h-3.5 w-3.5" />
                {stats.currentStreak}
              </div>
            )}
            <button
              type="button"
              onClick={() => setShowArchive(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#004B87]/15 bg-white hover:bg-[#EFF6FC] text-xs font-medium text-[#004B87] cursor-pointer transition-colors"
              title="Archiv (14 Tage)"
            >
              <Calendar className="h-3.5 w-3.5 text-[#008CD2]" />
              <span className="hidden sm:inline">Archiv</span>
            </button>
            <button
              type="button"
              onClick={() => setShowStats(true)}
              className="h-8 w-8 rounded-lg border border-[#004B87]/15 bg-white hover:bg-[#EFF6FC] text-[#004B87] inline-flex items-center justify-center cursor-pointer transition-colors"
              aria-label="Statistik"
              title="Gipfelbuch & Statistik"
            >
              <BarChart3 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setShowHelp(true)}
              className="h-8 w-8 rounded-lg border border-[#004B87]/15 bg-white hover:bg-[#EFF6FC] text-[#004B87] inline-flex items-center justify-center cursor-pointer transition-colors"
              aria-label="Anleitung"
              title="So funktioniert Stigl"
            >
              <HelpCircle className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-4 py-5 sm:py-7 space-y-5">
        {/* ============================================================
            LANDING / DAILY BRIEFING
           ============================================================ */}
        {phase === "landing" && (
          <div className="space-y-5">
            {/* Storybook Alpenland Hero Card */}
            <section className="rounded-2xl overflow-hidden border border-[#004B87]/15 bg-white shadow-sm">
              <div className="relative aspect-[16/8.2] sm:aspect-[16/7.4] w-full overflow-hidden bg-[#004B87]">
                <img
                  src={assetPath("/art/hero-alpenland.jpg")}
                  alt="Bayerische Alpenlandschaft mit Frauenkirche, See, Bauernhof, Stigl und Zugspitze"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#092742]/90 via-[#092742]/30 to-transparent" />

                <div className="absolute top-3.5 left-3.5 flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-white/92 text-[#004B87] text-xs font-semibold shadow-xs">
                    Stigl #{puzzle.dayNumber}
                    {puzzle.dayNumber === todayDayNumber ? " · Heute" : ""}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-[#004B87]/85 text-white text-xs font-medium backdrop-blur-xs">
                    {route.name} · {route.maxKm} km
                  </span>
                </div>

                <div className="absolute bottom-4 left-4 right-4 text-white space-y-1">
                  <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                    {puzzle.title}
                  </h1>
                  <p className="text-xs sm:text-sm text-[#DCEEFB] max-w-xl">
                    7 Etappen durch München, Oberbayern, Allgäu &amp; die Alpen.
                    Finde die <strong>seltenste richtige Antwort</strong> — je
                    rarer, desto weiter wanderst du auf der echten Karte!
                  </p>
                </div>
              </div>

              {/* Action Controls & Gemütlich Toggle */}
              <div className="p-4 sm:p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={toggleGemuetlich}
                      className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                        gemuetlichMode
                          ? "border-[#2E8B57] bg-[#ECF8F1] text-[#1B5E3A]"
                          : "border-[#004B87]/15 bg-[#F7FAFD] text-[#0F2438] hover:border-[#008CD2]"
                      }`}
                    >
                      {gemuetlichMode ? (
                        <>
                          <Leaf className="h-4 w-4 text-[#2E8B57]" />
                          Gemütlich-Modus (ohne Timer)
                        </>
                      ) : (
                        <>
                          <Timer className="h-4 w-4 text-[#008CD2]" />
                          25-Sekunden-Modus aktiv
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    {hydrated && savedRun ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setStageResults(savedRun.stages);
                            setPhase("finished");
                          }}
                          className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#004B87] hover:bg-[#0063A8] text-white font-semibold text-sm transition-colors cursor-pointer"
                        >
                          Ergebnis ({savedRun.totalKm} km)
                          <ArrowRight className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={handleStartGame}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[#004B87]/20 bg-white hover:bg-[#EFF6FC] text-[#004B87] font-semibold text-sm cursor-pointer transition-colors"
                          title="Nochmal üben"
                        >
                          <RotateCcw className="h-4 w-4" />
                          Nochmal
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={handleStartGame}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#004B87] hover:bg-[#0063A8] text-white font-display font-bold text-sm sm:text-base shadow-sm transition-colors cursor-pointer"
                      >
                        <Play className="h-4 w-4 fill-current" />
                        Tour starten (7 Etappen)
                      </button>
                    )}
                  </div>
                </div>

                {/* Wildlife Distance Strip */}
                <div className="pt-3 border-t border-[#004B87]/10">
                  <div className="text-[11px] font-semibold text-[#64748B] mb-2">
                    Seltenheitsstufen pro Etappe
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {([1, 2, 3, 4, 5, 6] as const).map((tier) => {
                      const m = TIER_META[tier];
                      return (
                        <div
                          key={tier}
                          className="flex flex-col items-center rounded-xl p-2 border border-[#004B87]/8"
                          style={{ backgroundColor: m.softBgHex }}
                        >
                          {m.badgeSrc && (
                            <img
                              src={m.badgeSrc}
                              alt={m.name}
                              className="w-11 h-11 object-contain"
                            />
                          )}
                          <span
                            className="text-[11px] font-bold mt-1"
                            style={{ color: m.textHex }}
                          >
                            {m.name}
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

            {/* Preview of Today's Real To-Scale Map */}
            <BavariaRouteMap
              route={route}
              currentKm={savedRun ? savedRun.totalKm : 0}
            />
          </div>
        )}

        {/* ============================================================
            ACTIVE GAMEPLAY & STAGE REVEAL
           ============================================================ */}
        {(phase === "playing" || phase === "stage_reveal") && currentQuestion && (
          <div className="space-y-4">
            {/* Top 7-Stage Progress & Distance Bar */}
            <div className="rounded-2xl bg-white border border-[#004B87]/12 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5">
                {puzzle.questions.map((q, idx) => {
                  const res = stageResults[idx];
                  const isCurrent = idx === stageIndex;
                  const meta = res ? TIER_META[res.tier] : null;
                  return (
                    <div
                      key={q.id}
                      className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-mono-num font-bold transition-all ${
                        res
                          ? "border border-[#004B87]/15"
                          : isCurrent
                            ? "bg-[#004B87] text-white ring-4 ring-[#008CD2]/20"
                            : "bg-[#EFF6FC] text-[#64748B]"
                      }`}
                      style={
                        meta ? { backgroundColor: meta.softBgHex } : undefined
                      }
                      title={
                        res
                          ? `${meta?.name} (+${res.distanceKm} km)`
                          : `Etappe ${idx + 1}`
                      }
                    >
                      {res ? (
                        meta?.badgeSrc ? (
                          <img
                            src={meta.badgeSrc}
                            alt={meta.name}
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
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="font-mono-num text-base font-bold text-[#004B87] leading-none">
                    {totalKm}{" "}
                    <span className="text-xs font-medium text-[#64748B]">
                      / {route.maxKm} km
                    </span>
                  </div>
                  <div className="text-[11px] text-[#475569] mt-0.5">
                    {nextCheckpoint
                      ? `Noch ${Math.max(0, nextCheckpoint.km - totalKm)} km bis ${nextCheckpoint.name}`
                      : "Gipfelziel erreicht!"}
                  </div>
                </div>
              </div>
            </div>

            {/* Question Card OR Stage Wildlife Reveal Card */}
            {phase === "playing" ? (
              <section className="rounded-2xl bg-white border border-[#004B87]/15 p-5 sm:p-6 shadow-sm space-y-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-[#EFF6FC] text-[#004B87] text-xs font-semibold">
                        Etappe {stageIndex + 1} / 7
                      </span>
                      <span className="text-xs font-semibold text-[#008CD2]">
                        {currentQuestion.category}
                      </span>
                    </div>
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F2438] leading-snug">
                      {currentQuestion.prompt}
                    </h2>
                  </div>

                  {/* Circular 25s Timer OR Gemütlich Pill */}
                  {gemuetlichMode ? (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#ECF8F1] text-[#1B5E3A] text-xs font-semibold shrink-0">
                      <Leaf className="h-3.5 w-3.5" />
                      Gemütlich
                    </div>
                  ) : (
                    <div className="relative h-14 w-14 shrink-0 flex items-center justify-center">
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
                      placeholder="Seltene Antwort eintippen…"
                      autoComplete="off"
                      autoCorrect="off"
                      spellCheck={false}
                      className="flex-1 min-w-0 rounded-xl border-2 border-[#004B87]/20 bg-[#F7FAFD] px-4 py-3 text-base text-[#0F2438] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#008CD2] focus:outline-none transition-colors"
                    />
                    <button
                      type="submit"
                      className="px-5 py-3 rounded-xl bg-[#004B87] hover:bg-[#0063A8] text-white font-semibold text-sm inline-flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
                    >
                      <Send className="h-4 w-4" />
                      <span className="hidden sm:inline">Prüfen</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 min-h-[24px]">
                    {wrongMessage ? (
                      <span className="text-xs font-medium text-[#D94B5A]">
                        {wrongMessage}
                      </span>
                    ) : (
                      <span className="text-xs text-[#64748B]">
                        Erster Treffer loggt ein · Fehlversuche kosten nix!
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={handleSkipStage}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B] hover:text-[#004B87] cursor-pointer"
                    >
                      <SkipForward className="h-3.5 w-3.5" />
                      Überspringen
                    </button>
                  </div>
                </form>
              </section>
            ) : (
              lastResult && (
                <section
                  className="rounded-2xl border-2 p-5 sm:p-6 shadow-sm space-y-4 bg-white"
                  style={{
                    borderColor: `${TIER_META[lastResult.tier].accentHex}55`,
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
                          alt={TIER_META[lastResult.tier].name}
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
                          {TIER_META[lastResult.tier].name} ·{" "}
                          {TIER_META[lastResult.tier].subtitle}
                        </span>
                      </div>

                      <div className="flex items-baseline gap-2.5 justify-center sm:justify-start flex-wrap">
                        <span className="font-display text-2xl font-bold text-[#0F2438]">
                          {lastResult.matchedLabel ??
                            (lastResult.timedOut
                              ? "Zeit abgelaufen"
                              : "Übersprungen")}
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
                        <strong className="text-[#004B87]">Wusstest du?</strong>{" "}
                        {currentQuestion.funFact}
                      </p>
                    </div>
                  </div>

                  {/* Peek at ultra-rare Steinadler answers */}
                  <div className="rounded-xl bg-[#FFF8E6] border border-[#E2A528]/25 px-3.5 py-2.5 flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-[#8C5B0A] inline-flex items-center gap-1">
                      <Sparkles className="h-3.5 w-3.5" />
                      Steinadler-Raritäten (+50 km):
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
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#004B87] hover:bg-[#0063A8] text-white font-semibold text-sm cursor-pointer transition-colors"
                    >
                      {stageIndex + 1 < puzzle.questions.length
                        ? `Weiter zu Etappe ${stageIndex + 2}`
                        : "Tour-Auswertung ansehen"}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </section>
              )
            )}

            {/* Live True-to-Scale Southern Bavaria Map */}
            <BavariaRouteMap route={route} currentKm={totalKm} />
          </div>
        )}

        {/* ============================================================
            FINISHED SUMMARY & SOCIAL SHARING
           ============================================================ */}
        {phase === "finished" && (
          <div className="space-y-5">
            {/* Hero Result Card */}
            <section className="rounded-2xl bg-[#004B87] text-white p-5 sm:p-6 space-y-5 shadow-sm relative overflow-hidden">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#BEE3F8]">
                    <span>Stigl #{puzzle.dayNumber} abgeschlossen</span>
                    <span>·</span>
                    <span>{route.name}</span>
                  </div>
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono-num text-4xl sm:text-5xl font-bold text-[#FFD65A]">
                      {totalKm} km
                    </span>
                    <span className="text-sm text-[#BEE3F8] font-mono-num">
                      / {route.maxKm} km
                    </span>
                  </div>
                  <p className="text-sm text-white/90">
                    Etappenziel erreicht:{" "}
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
                      className="w-12 h-12 object-contain"
                    />
                    <div>
                      <div className="text-xs font-bold text-[#FFD65A]">
                        Wolpertinger gesichtet!
                      </div>
                      <div className="text-[11px] text-[#DCEEFB]">
                        Sondertrophäe freigeschaltet
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Visual Row of 7 Earned Wildlife Badges */}
              <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5 pt-1">
                {activeResults.map((res, idx) => {
                  const m = TIER_META[res.tier as RarityTier];
                  return (
                    <div
                      key={res.questionId}
                      className="rounded-xl bg-white/10 border border-white/15 p-1.5 sm:p-2 flex flex-col items-center text-center"
                    >
                      {m.badgeSrc ? (
                        <img
                          src={m.badgeSrc}
                          alt={m.name}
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

              {/* Share Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleCopyShare}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#FFD65A] hover:bg-[#F5C53A] text-[#092742] font-bold text-sm cursor-pointer transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4" />
                      Kopiert! Ab in die Gruppe
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      Ergebnis kopieren
                    </>
                  )}
                </button>

                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    shareTextForWhatsapp
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#1FB859] text-white font-semibold text-sm transition-colors"
                >
                  <Share2 className="h-4 w-4" />
                  WhatsApp
                </a>

                <button
                  type="button"
                  onClick={() => {
                    const nextDay =
                      puzzle.dayNumber < DAILY_PUZZLES.length
                        ? puzzle.dayNumber + 1
                        : 1;
                    handleSelectDay(nextDay);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/12 hover:bg-white/20 text-white font-semibold text-sm cursor-pointer transition-colors"
                >
                  Nächste Tour
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </section>

            {/* Full Completed Route Map */}
            <BavariaRouteMap
              route={route}
              currentKm={totalKm}
              expandedDefault={true}
            />

            {/* Detailed 7-Stage Breakdown with Steinadler Deep Cuts */}
            <section className="rounded-2xl bg-white border border-[#004B87]/15 p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-base text-[#004B87]">
                  Deine 7 Etappen im Rückblick
                </h2>
                <span className="text-xs text-[#64748B]">
                  Klick für Steinadler-Tipps
                </span>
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
                    <div key={res.questionId} className="py-3 first:pt-1 last:pb-1">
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
                              alt={m.name}
                              className="w-9 h-9 object-contain"
                            />
                          ) : (
                            <span className="text-lg">{m.emoji}</span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-[11px] font-semibold text-[#008CD2]">
                            Etappe {idx + 1} · {res.category}
                          </div>
                          <div className="text-sm font-semibold text-[#0F2438] truncate group-hover:text-[#004B87]">
                            {res.prompt}
                          </div>
                          <div className="text-xs text-[#475569]">
                            Dein Tipp:{" "}
                            <strong className="text-[#0F2438]">
                              {res.matchedLabel ?? "Kein Treffer"}
                            </strong>{" "}
                            · {m.name}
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
                        <div className="mt-2.5 ml-14 rounded-xl bg-[#F7FAFD] border border-[#004B87]/10 p-3 space-y-2 text-xs">
                          <p className="text-[#475569]">
                            <strong className="text-[#004B87]">
                              Wusstest du?
                            </strong>{" "}
                            {q.funFact}
                          </p>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-semibold text-[#8C5B0A]">
                              🦅 Steinadler (+50 km):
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
        <StatsModal stats={stats} onClose={() => setShowStats(false)} />
      )}
      {showHelp && <HowToPlayModal onClose={() => setShowHelp(false)} />}
      {showArchive && (
        <ArchiveModal
          puzzles={DAILY_PUZZLES}
          activeDayNumber={activeDayNumber}
          todayDayNumber={todayDayNumber}
          runs={runs}
          onSelectDay={handleSelectDay}
          onClose={() => setShowArchive(false)}
        />
      )}
    </div>
  );
}
