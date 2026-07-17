import React, { useState, useEffect } from "react";
import GoalService, { Goal } from "@/services/GoalService";
import SessionService, { Session } from "@/services/SessionService";
import { Button } from "@/components/ui/button";
import { 
  Calendar, 
  Clock, 
  CheckCircle2, 
  Filter, 
  History as HistoryIcon, 
  BookOpen,
  ChevronRight
} from "lucide-react";

type FilterType = "today" | "week" | "all";

const History = () => {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [completedSessions, setCompletedSessions] = useState<Session[]>([]);
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");

  useEffect(() => {
    const allGoals = GoalService.getGoals();
    const allSessions = SessionService.getSessions();
    
    setGoals(allGoals);
    // Filter only completed sessions
    const completed = allSessions.filter(s => s.status === "completed");
    setCompletedSessions(completed);
  }, []);

  // Helper to get date strings
  const getTodayString = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const getSevenDaysAgoString = () => {
    const date = new Date();
    date.setDate(date.getDate() - 7);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const todayStr = getTodayString();
  const sevenDaysAgoStr = getSevenDaysAgoString();

  // Filter sessions based on active filter
  const filteredSessions = completedSessions.filter((session) => {
    if (activeFilter === "today") {
      return session.scheduledDate === todayStr;
    }
    if (activeFilter === "week") {
      return session.scheduledDate >= sevenDaysAgoStr && session.scheduledDate <= todayStr;
    }
    return true; // "all"
  });

  // Group sessions by date (sorted descending)
  const groupedSessions: { [date: string]: Session[] } = {};
  filteredSessions.forEach((session) => {
    if (!groupedSessions[session.scheduledDate]) {
      groupedSessions[session.scheduledDate] = [];
    }
    groupedSessions[session.scheduledDate].push(session);
  });

  // Sort dates descending
  const sortedDates = Object.keys(groupedSessions).sort((a, b) => b.localeCompare(a));

  // Calculate total focus time for filtered sessions
  const totalFocusMinutes = filteredSessions.reduce((acc, s) => acc + s.focusMinutes, 0);

  // Format date helper
  const formatDateLabel = (dateStr: string) => {
    if (dateStr === todayStr) return "Today";
    
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
    if (dateStr === yesterdayStr) return "Yesterday";

    const date = new Date(dateStr);
    return date.toLocaleDateString(undefined, { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <HistoryIcon className="h-8 w-8 text-indigo-600" />
            Session History
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1">
            Review your completed study sprints and track your consistency.
          </p>
        </div>

        {/* Filter Buttons */}
        <div className="flex items-center gap-1.5 bg-zinc-100 dark:bg-zinc-900 p-1 rounded-xl border border-zinc-200/50 dark:border-zinc-800/50 self-start sm:self-auto">
          <Button
            variant={activeFilter === "today" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setActiveFilter("today")}
            className={`rounded-lg text-xs font-semibold px-3 py-1.5 ${
              activeFilter === "today" ? "bg-white dark:bg-zinc-800 shadow-sm text-zinc-900 dark:text-zinc-50" : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
            }`}
          >
            Today
          </Button>
          <Button
            variant={activeFilter === "week" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setActiveFilter("week")}
            className={`rounded-lg text-xs font-semibold px-3 py-1.5 ${
              activeFilter === "week" ? "bg-white dark:bg-zinc-800 shadow-sm text-zinc-900 dark:text-zinc-50" : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
            }`}
          >
            This Week
          </Button>
          <Button
            variant={activeFilter === "all" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setActiveFilter("all")}
            className={`rounded-lg text-xs font-semibold px-3 py-1.5 ${
              activeFilter === "all" ? "bg-white dark:bg-zinc-800 shadow-sm text-zinc-900 dark:text-zinc-50" : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
            }`}
          >
            All Time
          </Button>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 flex items-center justify-center shrink-0">
            <CheckCircle2 className="h-6 w-6 text-indigo-600" />
          </div>
          <div>
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Sprints Completed</span>
            <p className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-50 mt-0.5">
              {filteredSessions.length}
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 flex items-center justify-center shrink-0">
            <Clock className="h-6 w-6 text-emerald-600" />
          </div>
          <div>
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Total Focus Time</span>
            <p className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-50 mt-0.5">
              {totalFocusMinutes} <span className="text-sm font-normal text-zinc-500">mins</span>
            </p>
          </div>
        </div>
      </div>

      {/* History List */}
      {sortedDates.length === 0 ? (
        <div className="text-center py-16 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl bg-zinc-50/50 dark:bg-zinc-900/20">
          <BookOpen className="h-12 w-12 text-zinc-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-zinc-800 dark:text-zinc-200">No completed sessions found</h3>
          <p className="text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto mt-1">
            {activeFilter === "all" 
              ? "Start a focus session from the Dashboard to see your history here."
              : "No sessions completed during this time period."}
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {sortedDates.map((date) => (
            <div key={date} className="space-y-3">
              {/* Date Header */}
              <h3 className="text-sm font-bold text-zinc-500 dark:text-zinc-400 flex items-center gap-2 px-1">
                <Calendar className="h-4 w-4 text-zinc-400" />
                {formatDateLabel(date)}
              </h3>

              {/* Sessions on this date */}
              <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-sm divide-y divide-zinc-100 dark:divide-zinc-800">
                {groupedSessions[date].map((session) => {
                  const goal = goals.find((g) => g.id === session.goalId);
                  return (
                    <div 
                      key={session.id} 
                      className="p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-zinc-50/50 dark:hover:bg-zinc-800/20 transition-colors"
                    >
                      <div className="space-y-1 min-w-0">
                        <h4 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-50 truncate">
                          {goal ? goal.title : "Unknown Goal"}
                        </h4>
                        <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-zinc-400" />
                            {session.focusMinutes} mins focus
                          </span>
                          <span>•</span>
                          <span className="text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Completed
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 px-2.5 py-1 rounded-full">
                          Sprint
                        </span>
                        <ChevronRight className="h-4 w-4 text-zinc-400 hidden sm:block" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default History;