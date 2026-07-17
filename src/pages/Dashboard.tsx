import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import GoalService, { Goal } from "@/services/GoalService";
import SessionService, { Session } from "@/services/SessionService";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  Play, 
  CheckCircle2, 
  Calendar, 
  Clock, 
  TrendingUp, 
  BookOpen, 
  ArrowRight,
  Sparkles
} from "lucide-react";

const Dashboard = () => {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    setGoals(GoalService.getGoals());
    setSessions(SessionService.getSessions());
  }, []);

  // Get today's date string in YYYY-MM-DD format
  const getTodayString = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const todayStr = getTodayString();

  // Find today's planned session
  const todaySession = sessions.find(
    (s) => s.scheduledDate === todayStr && s.status === "planned"
  );

  // Find associated goal for today's session
  const todayGoal = todaySession 
    ? goals.find((g) => g.id === todaySession.goalId) 
    : null;

  // Calculate overall progress
  const totalSessions = goals.reduce((acc, g) => acc + g.sessionsTotal, 0);
  const completedSessions = goals.reduce((acc, g) => acc + g.sessionsCompleted, 0);
  const overallPercentage = totalSessions > 0 
    ? Math.round((completedSessions / totalSessions) * 100) 
    : 0;

  // Get next 3 upcoming sessions (excluding today's active session if displayed, or just upcoming in general)
  const upcomingSessions = sessions
    .filter((s) => {
      if (s.status !== "planned") return false;
      // If there is a today session being featured, exclude it from the upcoming list
      if (todaySession && s.id === todaySession.id) return false;
      return s.scheduledDate >= todayStr;
    })
    .sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate))
    .slice(0, 3);

  const handleStartSprint = () => {
    if (todaySession) {
      navigate("/sessions", { state: { sessionId: todaySession.id } });
    } else {
      navigate("/sessions");
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-transparent p-6 rounded-2xl border border-indigo-500/10">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            Welcome Back! <Sparkles className="h-6 w-6 text-indigo-500 animate-pulse" />
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1">
            Here is an overview of your learning journey and planned study sessions.
          </p>
        </div>
        <Link to="/goals">
          <Button className="bg-indigo-600 hover:bg-indigo-700 text-white gap-2 shadow-md">
            Manage Goals
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left/Middle Column: Today's Session & Progress */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Today's Session Card */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                <Calendar className="h-5 w-5 text-indigo-500" />
                Today's Session
              </h2>
              <span className="text-xs font-medium bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 px-2.5 py-1 rounded-full">
                {todayStr}
              </span>
            </div>

            {todaySession && todayGoal ? (
              <div className="bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-100 dark:border-zinc-800 rounded-xl p-5 space-y-4">
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                    Active Goal
                  </span>
                  <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
                    {todayGoal.title}
                  </h3>
                  {todayGoal.description && (
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 line-clamp-2">
                      {todayGoal.description}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-4 text-sm text-zinc-600 dark:text-zinc-300">
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-zinc-400" />
                    <span>{todaySession.focusMinutes} Minutes</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-zinc-400" />
                    <span>Status: Planned</span>
                  </div>
                </div>

                <Button 
                  onClick={handleStartSprint}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white gap-2 py-5 text-base font-semibold shadow-md"
                >
                  <Play className="h-5 w-5 fill-current" />
                  Start Sprint
                </Button>
              </div>
            ) : (
              <div className="text-center py-10 bg-zinc-50/50 dark:bg-zinc-800/20 rounded-xl border border-dashed border-zinc-200 dark:border-zinc-800">
                <BookOpen className="h-10 w-10 text-zinc-400 mx-auto mb-3" />
                <p className="text-zinc-600 dark:text-zinc-300 font-medium">No sessions planned for today</p>
                <p className="text-xs text-zinc-400 mt-1 max-w-xs mx-auto">
                  Create a new goal with planned sessions or take a well-deserved break!
                </p>
              </div>
            )}
          </div>

          {/* Overall Progress Card */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm space-y-6">
            <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-indigo-500" />
              Overall Progress
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-zinc-50 dark:bg-zinc-800/50 p-4 rounded-xl border border-zinc-100 dark:border-zinc-800 text-center">
                <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Completed Sessions</span>
                <p className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-50 mt-1">{completedSessions}</p>
              </div>
              <div className="bg-zinc-50 dark:bg-zinc-800/50 p-4 rounded-xl border border-zinc-100 dark:border-zinc-800 text-center">
                <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Total Sessions</span>
                <p className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-50 mt-1">{totalSessions}</p>
              </div>
              <div className="bg-zinc-50 dark:bg-zinc-800/50 p-4 rounded-xl border border-zinc-100 dark:border-zinc-800 text-center">
                <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Completion Rate</span>
                <p className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">{overallPercentage}%</p>
              </div>
            </div>

            {totalSessions > 0 && (
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-zinc-500">Overall Completion Progress</span>
                  <span className="text-indigo-600 dark:text-indigo-400">{overallPercentage}%</span>
                </div>
                <Progress value={overallPercentage} className="h-2.5 bg-zinc-100 dark:bg-zinc-800" />
              </div>
            )}
          </div>

        </div>

        {/* Right Column: Upcoming Sessions */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm h-full flex flex-col justify-between">
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                <Clock className="h-5 w-5 text-indigo-500" />
                Upcoming Sessions
              </h2>

              {upcomingSessions.length > 0 ? (
                <div className="space-y-4">
                  {upcomingSessions.map((session) => {
                    const goal = goals.find((g) => g.id === session.goalId);
                    return (
                      <div 
                        key={session.id} 
                        className="p-4 rounded-xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-800/30 space-y-2 hover:border-indigo-500/20 transition-colors"
                      >
                        <div className="flex justify-between items-start gap-2">
                          <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-50 line-clamp-1">
                            {goal ? goal.title : "Unknown Goal"}
                          </h4>
                          <span className="text-[10px] font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 px-2 py-0.5 rounded-full shrink-0">
                            {session.focusMinutes}m
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                          <Calendar className="h-3.5 w-3.5 text-zinc-400" />
                          <span>{session.scheduledDate}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12 text-zinc-500 dark:text-zinc-400">
                  <p className="text-sm font-medium">No upcoming sessions</p>
                  <p className="text-xs text-zinc-400 mt-1">
                    All caught up or no goals created yet.
                  </p>
                </div>
              )}
            </div>

            <div className="pt-6 border-t border-zinc-100 dark:border-zinc-800 mt-6">
              <Link to="/goals" className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 justify-center">
                View all goals and schedules
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;