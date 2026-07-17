import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import GoalService, { Goal } from "@/services/GoalService";
import SessionService, { Session } from "@/services/SessionService";
import { showSuccess, showError } from "@/utils/toast";
import { Plus, Calendar, Target, Trash2, Edit3, CheckCircle2, Minus, Clock } from "lucide-react";

const Goals = () => {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  
  // Create Goal Form State
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newTargetDate, setNewTargetDate] = useState("");
  const [newSessionsTotal, setNewSessionsTotal] = useState<number>(0);

  // Edit Goal Form State
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editTargetDate, setEditTargetDate] = useState("");
  const [editSessionsTotal, setEditSessionsTotal] = useState<number>(0);

  const loadData = () => {
    setGoals(GoalService.getGoals());
    setSessions(SessionService.getSessions());
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      showError("Goal title is required");
      return;
    }
    const newGoal = GoalService.createGoal(
      newTitle,
      newDescription,
      newTargetDate || undefined,
      newSessionsTotal
    );
    
    loadData();
    
    // Reset form
    setNewTitle("");
    setNewDescription("");
    setNewTargetDate("");
    setNewSessionsTotal(0);
    setIsCreateOpen(false);
    
    if (newSessionsTotal > 0) {
      showSuccess(`Goal created! Automatically planned ${newSessionsTotal} study sessions.`);
    } else {
      showSuccess("Goal created successfully!");
    }
  };

  const startEditing = (goal: Goal) => {
    setEditingGoal(goal);
    setEditTitle(goal.title);
    setEditDescription(goal.description || "");
    setEditTargetDate(goal.targetDate || "");
    setEditSessionsTotal(goal.sessionsTotal);
    setIsEditOpen(true);
  };

  const handleUpdateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGoal) return;
    if (!editTitle.trim()) {
      showError("Goal title is required");
      return;
    }

    const updated = GoalService.updateGoal(editingGoal.id, {
      title: editTitle,
      description: editDescription,
      targetDate: editTargetDate || undefined,
      sessionsTotal: editSessionsTotal,
      sessionsCompleted: Math.min(editingGoal.sessionsCompleted, editSessionsTotal)
    });

    if (updated) {
      loadData();
      setIsEditOpen(false);
      setEditingGoal(null);
      showSuccess("Goal updated successfully!");
    } else {
      showError("Failed to update goal");
    }
  };

  const handleDeleteGoal = (id: string) => {
    if (window.confirm("Are you sure you want to delete this goal? All planned sessions for this goal will also be deleted.")) {
      if (GoalService.deleteGoal(id)) {
        loadData();
        showSuccess("Goal and its planned sessions deleted successfully!");
      } else {
        showError("Failed to delete goal");
      }
    }
  };

  const handleIncrementSession = (goal: Goal) => {
    if (goal.sessionsCompleted >= goal.sessionsTotal) {
      showSuccess("Goal sessions already completed!");
      return;
    }
    const updated = GoalService.updateGoal(goal.id, {
      sessionsCompleted: goal.sessionsCompleted + 1
    });
    if (updated) {
      loadData();
      if (updated.sessionsCompleted === updated.sessionsTotal) {
        showSuccess(`🎉 Congratulations! You completed all sessions for "${goal.title}"!`);
      }
    }
  };

  const handleDecrementSession = (goal: Goal) => {
    if (goal.sessionsCompleted <= 0) return;
    const updated = GoalService.updateGoal(goal.id, {
      sessionsCompleted: goal.sessionsCompleted - 1
    });
    if (updated) {
      loadData();
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Goal Tracker</h1>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1">Set, track, and achieve your milestones with automatic session planning.</p>
        </div>

        {/* Create Goal Dialog */}
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="bg-indigo-600 hover:bg-indigo-700 text-white gap-2 shadow-md">
              <Plus className="h-4 w-4" />
              New Goal
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[480px] bg-white dark:bg-zinc-900">
            <form onSubmit={handleCreateGoal} className="space-y-4">
              <DialogHeader>
                <DialogTitle className="text-xl font-bold">Create a New Goal</DialogTitle>
                <DialogDescription>
                  Define your objective, target date, and total sessions. We will automatically plan and distribute your study sessions.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-2">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Goal Title *</label>
                  <Input
                    placeholder="e.g., Complete React Advanced Course"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Description</label>
                  <Textarea
                    placeholder="Describe your goal or add notes..."
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    className="min-h-[80px]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Target Date</label>
                    <Input
                      type="date"
                      value={newTargetDate}
                      onChange={(e) => setNewTargetDate(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Total Sessions</label>
                    <Input
                      type="number"
                      min="0"
                      value={newSessionsTotal || ""}
                      onChange={(e) => setNewSessionsTotal(parseInt(e.target.value) || 0)}
                      placeholder="e.g., 10"
                    />
                  </div>
                </div>
              </div>
              <DialogFooter className="pt-4 border-t border-zinc-100 dark:border-zinc-800">
                <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white">
                  Create Goal
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Goals Grid */}
      {goals.length === 0 ? (
        <div className="text-center py-16 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl bg-zinc-50/50 dark:bg-zinc-900/20">
          <Target className="h-12 w-12 text-zinc-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-zinc-800 dark:text-zinc-200">No goals set yet</h3>
          <p className="text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto mt-1 mb-6">
            Start tracking your progress by creating your first goal today.
          </p>
          <Button onClick={() => setIsCreateOpen(true)} className="bg-indigo-600 hover:bg-indigo-700 text-white">
            Add Your First Goal
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {goals.map((goal) => {
            const progressPercent = goal.sessionsTotal > 0 
              ? Math.round((goal.sessionsCompleted / goal.sessionsTotal) * 100) 
              : 0;
            const isCompleted = goal.sessionsTotal > 0 && goal.sessionsCompleted >= goal.sessionsTotal;
            const goalSessions = sessions.filter(s => s.goalId === goal.id);

            return (
              <div 
                key={goal.id} 
                className={`bg-white dark:bg-zinc-900 border rounded-2xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between relative overflow-hidden ${
                  isCompleted ? "border-emerald-500/30 dark:border-emerald-500/20 bg-emerald-50/10 dark:bg-emerald-950/5" : "border-zinc-200 dark:border-zinc-800"
                }`}
              >
                {isCompleted && (
                  <div className="absolute top-0 right-0 bg-emerald-500 text-white text-xs font-bold px-3 py-1 rounded-bl-lg flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Completed
                  </div>
                )}

                <div className="space-y-4">
                  <div className="flex justify-between items-start gap-4">
                    <div className="space-y-1 pr-12">
                      <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 line-clamp-1">
                        {goal.title}
                      </h3>
                      {goal.description && (
                        <p className="text-sm text-zinc-500 dark:text-zinc-400 line-clamp-2 whitespace-pre-wrap">
                          {goal.description}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Target Date & Sessions Info */}
                  <div className="flex flex-wrap gap-4 text-xs text-zinc-500 dark:text-zinc-400">
                    {goal.targetDate && (
                      <div className="flex items-center gap-1.5 bg-zinc-100 dark:bg-zinc-800 px-2.5 py-1 rounded-full">
                        <Calendar className="h-3.5 w-3.5 text-zinc-400" />
                        <span>Target: {new Date(goal.targetDate).toLocaleDateString()}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-1.5 bg-zinc-100 dark:bg-zinc-800 px-2.5 py-1 rounded-full">
                      <Target className="h-3.5 w-3.5 text-zinc-400" />
                      <span>
                        Sessions: {goal.sessionsCompleted} / {goal.sessionsTotal}
                      </span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  {goal.sessionsTotal > 0 && (
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs font-medium">
                        <span className="text-zinc-500">Progress</span>
                        <span className={isCompleted ? "text-emerald-600 dark:text-emerald-400" : "text-indigo-600 dark:text-indigo-400"}>
                          {progressPercent}%
                        </span>
                      </div>
                      <Progress 
                        value={progressPercent} 
                        className={`h-2 ${isCompleted ? "bg-emerald-100 dark:bg-emerald-950" : "bg-zinc-100 dark:bg-zinc-800"}`}
                      />
                    </div>
                  )}

                  {/* Planned Sessions Preview */}
                  {goalSessions.length > 0 && (
                    <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 space-y-2">
                      <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        Planned Sessions Schedule:
                      </span>
                      <div className="max-h-24 overflow-y-auto space-y-1 pr-1">
                        {goalSessions.map((session, idx) => (
                          <div key={session.id} className="flex items-center justify-between text-xs bg-zinc-50 dark:bg-zinc-800/50 px-2 py-1 rounded border border-zinc-100 dark:border-zinc-800">
                            <span className="text-zinc-600 dark:text-zinc-300">Session #{idx + 1}</span>
                            <span className="font-medium text-zinc-500">{session.scheduledDate} ({session.focusMinutes}m)</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-between border-t border-zinc-100 dark:border-zinc-800 mt-6 pt-4">
                  {/* Session Counter Controls */}
                  <div className="flex items-center gap-2">
                    <Button 
                      variant="outline" 
                      size="icon" 
                      className="h-8 w-8 rounded-full"
                      onClick={() => handleDecrementSession(goal)}
                      disabled={goal.sessionsCompleted <= 0}
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </Button>
                    <span className="text-sm font-semibold w-8 text-center">
                      {goal.sessionsCompleted}
                    </span>
                    <Button 
                      variant="outline" 
                      size="icon" 
                      className="h-8 w-8 rounded-full"
                      onClick={() => handleIncrementSession(goal)}
                      disabled={goal.sessionsCompleted >= goal.sessionsTotal}
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </Button>
                  </div>

                  {/* Edit & Delete */}
                  <div className="flex items-center gap-2">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
                      onClick={() => startEditing(goal)}
                    >
                      <Edit3 className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-zinc-500 hover:text-red-600 dark:hover:text-red-400"
                      onClick={() => handleDeleteGoal(goal.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Edit Goal Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="sm:max-w-[480px] bg-white dark:bg-zinc-900">
          <form onSubmit={handleUpdateGoal} className="space-y-4">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold">Edit Goal</DialogTitle>
              <DialogDescription>
                Update your goal details, target date, or total sessions.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Goal Title *</label>
                <Input
                  placeholder="e.g., Complete React Advanced Course"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Description</label>
                <Textarea
                  placeholder="Describe your goal or add notes..."
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="min-h-[80px]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Target Date</label>
                  <Input
                    type="date"
                    value={editTargetDate}
                    onChange={(e) => setEditTargetDate(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Total Sessions</label>
                  <Input
                    type="number"
                    min="0"
                    value={editSessionsTotal || ""}
                    onChange={(e) => setEditSessionsTotal(parseInt(e.target.value) || 0)}
                    placeholder="e.g., 10"
                  />
                </div>
              </div>
            </div>
            <DialogFooter className="pt-4 border-t border-zinc-100 dark:border-zinc-800">
              <Button type="button" variant="outline" onClick={() => setIsEditOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white">
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Goals;