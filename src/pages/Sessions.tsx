import React, { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import GoalService, { Goal } from "@/services/GoalService";
import SessionService, { Session } from "@/services/SessionService";
import SettingsService from "@/services/SettingsService";
import { Button } from "@/components/ui/button";
import { showSuccess, showError } from "@/utils/toast";
import { 
  Play, 
  Pause, 
  RotateCcw, 
  SkipForward, 
  CheckCircle2, 
  Clock, 
  Target, 
  Calendar,
  ArrowLeft,
  Sparkles
} from "lucide-react";

const Sessions = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Load settings
  const userSettings = SettingsService.getSettings();
  const defaultFocusSeconds = userSettings.focusDuration * 60;

  // Load data
  const [goals, setGoals] = useState<Goal[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [activeSession, setActiveSession] = useState<Session | null>(null);
  const [activeGoal, setActiveGoal] = useState<Goal | null>(null);

  // Timer states
  const [timeLeft, setTimeLeft] = useState<number>(defaultFocusSeconds);
  const [totalDuration, setTotalDuration] = useState<number>(defaultFocusSeconds);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [hasStarted, setHasStarted] = useState<boolean>(false);

  // Load initial data and find active session
  const loadData = () => {
    const allGoals = GoalService.getGoals();
    const allSessions = SessionService.getSessions();
    const currentSettings = SettingsService.getSettings();
    setGoals(allGoals);
    setSessions(allSessions);

    // Determine which session to load
    let selectedSession: Session | null = null;
    const stateSessionId = location.state?.sessionId;

    if (stateSessionId) {
      selectedSession = allSessions.find(s => s.id === stateSessionId && s.status === "planned") || null;
    }

    // Fallback 1: Today's planned session
    if (!selectedSession) {
      const todayStr = new Date().toISOString().split('T')[0];
      selectedSession = allSessions.find(s => s.scheduledDate === todayStr && s.status === "planned") || null;
    }

    // Fallback 2: Earliest planned session
    if (!selectedSession) {
      const planned = allSessions.filter(s => s.status === "planned");
      if (planned.length > 0) {
        // Sort by date ascending
        planned.sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate));
        selectedSession = planned[0];
      }
    }

    if (selectedSession) {
      setActiveSession(selectedSession);
      const goal = allGoals.find(g => g.id === selectedSession?.goalId) || null;
      setActiveGoal(goal);
      
      // Set timer duration using configured focus duration or session focusMinutes
      const focusMinutes = selectedSession.focusMinutes || currentSettings.focusDuration;
      const durationSeconds = focusMinutes * 60;
      setTimeLeft(durationSeconds);
      setTotalDuration(durationSeconds);
    } else {
      setActiveSession(null);
      setActiveGoal(null);
      const durationSeconds = currentSettings.focusDuration * 60;
      setTimeLeft(durationSeconds);
      setTotalDuration(durationSeconds);
    }
  };

  useEffect(() => {
    loadData();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [location.state]);

  // Timer countdown effect
  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            if (timerRef.current) clearInterval(timerRef.current);
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning]);

  const handleTimerComplete = () => {
    showSuccess("🎉 Great job! You completed your focus session. Click 'Finish' to save your progress!");
  };

  const handleStart = () => {
    setIsRunning(true);
    setHasStarted(true);
    setIsPaused(false);
  };

  const handlePause = () => {
    setIsRunning(false);
    setIsPaused(true);
  };

  const handleResume = () => {
    setIsRunning(true);
    setIsPaused(false);
  };

  const handleReset = () => {
    setIsRunning(false);
    setIsPaused(false);
    setHasStarted(false);
    setTimeLeft(totalDuration);
  };

  const handleFinish = () => {
    if (!activeSession || !activeGoal) return;

    // 1. Update session status to completed
    const allSessions = SessionService.getSessions();
    const updatedSessions = allSessions.map(s => {
      if (s.id === activeSession.id) {
        return { ...s, status: "completed" as const };
      }
      return s;
    });
    SessionService.saveSessions(updatedSessions);

    // 2. Update goal completed sessions count
    const updatedGoal = GoalService.updateGoal(activeGoal.id, {
      sessionsCompleted: Math.min(activeGoal.sessionsCompleted + 1, activeGoal.sessionsTotal)
    });

    showSuccess(`Sprint completed! Saved progress for "${activeGoal.title}".`);

    // Reset timer state
    setIsRunning(false);
    setIsPaused(false);
    setHasStarted(false);

    // Reload data to find next session
    loadData();
  };

  const handleSkip = () => {
    if (!activeSession) return;

    if (window.confirm("Are you sure you want to skip this session? It will be marked as skipped.")) {
      const allSessions = SessionService.getSessions();
      const updatedSessions = allSessions.map(s => {
        if (s.id === activeSession.id) {
          return { ...s, status: "skipped" as const };
        }
        return s;
      });
      SessionService.saveSessions(updatedSessions);

      showSuccess("Session skipped.");

      // Reset timer state
      setIsRunning(false);
      setIsPaused(false);
      setHasStarted(false);

      // Reload data to find next session
      loadData();
    }
  };

  // Format time helper
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  // Progress percentage for visual ring/bar
  const progressPercent = totalDuration > 0 
    ? ((totalDuration - timeLeft) / totalDuration) * 100 
    : 0;

  // Find session index for display (e.g., "Session 2 of 5")
  const getSessionIndexInfo = () => {
    if (!activeSession || !activeGoal) return "";
    const goalSessions = sessions.filter(s => s.goalId === activeGoal.id);
    const index = goalSessions.findIndex(s => s.id === activeSession.id);
    return `Session ${index !== -1 ? index + 1 : 1} of ${goalSessions.length}`;
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-8">
      {/* Back to Dashboard */}
      <div className="flex items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>
        {activeSession && (
          <span className="text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 px-3 py-1 rounded-full flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" />
            {activeSession.scheduledDate}
          </span>
        )}
      </div>

      {activeSession && activeGoal ? (
        <div className="flex flex-col items-center text-center space-y-8">
          
          {/* Goal & Session Info */}
          <div className="space-y-2 max-w-xl">
            <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider flex items-center justify-center gap-1.5">
              <Target className="h-4 w-4" />
              {getSessionIndexInfo()}
            </span>
            <h1 className="text-3xl font-extrabold text-zinc-900 dark:text-zinc-50 tracking-tight">
              {activeGoal.title}
            </h1>
            {activeGoal.description && (
              <p className="text-zinc-500 dark:text-zinc-400 text-sm line-clamp-2">
                {activeGoal.description}
              </p>
            )}
          </div>

          {/* Distraction-Free Timer Display */}
          <div className="relative flex items-center justify-center w-72 h-72 sm:w-80 sm:h-80 rounded-full bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 shadow-xl">
            {/* Circular Progress Ring */}
            <svg className="absolute w-full h-full transform -rotate-90">
              <circle
                cx="50%"
                cy="50%"
                r="46%"
                className="stroke-zinc-100 dark:stroke-zinc-800 fill-none"
                strokeWidth="8"
              />
              <circle
                cx="50%"
                cy="50%"
                r="46%"
                className="stroke-indigo-600 dark:stroke-indigo-500 fill-none transition-all duration-1000 ease-linear"
                strokeWidth="8"
                strokeDasharray="289%"
                strokeDashoffset={`${289 - (289 * progressPercent) / 100}%`}
                strokeLinecap="round"
              />
            </svg>

            {/* Time Text */}
            <div className="flex flex-col items-center justify-center space-y-1 z-10">
              <span className="text-5xl sm:text-6xl font-black tracking-tighter text-zinc-900 dark:text-zinc-50 font-mono">
                {formatTime(timeLeft)}
              </span>
              <span className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">
                {isRunning ? "Focusing" : isPaused ? "Paused" : "Ready"}
              </span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-col sm:flex-row items-center gap-4 w-full max-w-md pt-4">
            {!hasStarted ? (
              <Button 
                onClick={handleStart}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-6 text-lg font-bold rounded-xl shadow-lg gap-2"
              >
                <Play className="h-5 w-5 fill-current" />
                Start Focus Session
              </Button>
            ) : (
              <div className="grid grid-cols-3 gap-3 w-full">
                {/* Pause / Resume */}
                {isRunning ? (
                  <Button 
                    onClick={handlePause}
                    variant="outline"
                    className="py-6 text-sm font-semibold rounded-xl border-zinc-200 dark:border-zinc-800 gap-1.5"
                  >
                    <Pause className="h-4 w-4" />
                    Pause
                  </Button>
                ) : (
                  <Button 
                    onClick={handleResume}
                    className="py-6 text-sm font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white gap-1.5"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    Resume
                  </Button>
                )}

                {/* Skip */}
                <Button 
                  onClick={handleSkip}
                  variant="ghost"
                  className="py-6 text-sm font-semibold rounded-xl text-zinc-500 hover:text-red-600 dark:hover:text-red-400 gap-1.5"
                >
                  <SkipForward className="h-4 w-4" />
                  Skip
                </Button>

                {/* Finish */}
                <Button 
                  onClick={handleFinish}
                  className="py-6 text-sm font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5 shadow-md"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Finish
                </Button>
              </div>
            )}
          </div>

          {/* Reset Control (Only visible when started) */}
          {hasStarted && (
            <Button 
              onClick={handleReset}
              variant="link"
              className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 text-xs gap-1"
            >
              <RotateCcw className="h-3 w-3" />
              Reset Timer
            </Button>
          )}

        </div>
      ) : (
        <div className="text-center py-16 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl bg-zinc-50/50 dark:bg-zinc-900/20 max-w-md mx-auto space-y-6">
          <div className="h-12 w-12 rounded-full bg-indigo-50 dark:bg-indigo-950/50 flex items-center justify-center mx-auto">
            <Sparkles className="h-6 w-6 text-indigo-500" />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-bold text-zinc-800 dark:text-zinc-200">All caught up!</h3>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-xs mx-auto">
              You don't have any planned study sessions remaining. Create a new goal to plan more sessions!
            </p>
          </div>
          <Link to="/goals">
            <Button className="bg-indigo-600 hover:bg-indigo-700 text-white">
              Create a Goal
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
};

export default Sessions;