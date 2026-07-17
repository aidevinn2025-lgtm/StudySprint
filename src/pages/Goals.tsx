import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import GoalService, { Goal } from "@/services/GoalService";
import { showSuccess, showError } from "@/utils/toast";

const Goals = () => {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");

  useEffect(() => {
    const storedGoals = GoalService.getGoals();
    setGoals(storedGoals);
  }, []);

  const handleCreateGoal = () => {
    if (!newTitle.trim()) {
      showError("Goal title is required");
      return;
    }
    const newGoal = GoalService.createGoal(newTitle, newDescription);
    setGoals([...goals, newGoal]);
    setNewTitle("");
    setNewDescription("");
    showSuccess("Goal created successfully!");
  };

  const startEditing = (goal: Goal) => {
    setEditingId(goal.id);
    setEditTitle(goal.title);
    setEditDescription(goal.description || "");
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditTitle("");
    setEditDescription("");
  };

  const handleUpdateGoal = (id: string) => {
    if (!editTitle.trim()) {
      showError("Goal title is required");
      return;
    }
    const updated = GoalService.updateGoal(id, editTitle, editDescription);
    if (updated) {
      setGoals(goals.map(g => g.id === id ? updated : g));
      setEditingId(null);
      showSuccess("Goal updated successfully!");
    } else {
      showError("Failed to update goal");
    }
  };

  const handleDeleteGoal = (id: string) => {
    if (GoalService.deleteGoal(id)) {
      setGoals(goals.filter(goal => goal.id !== id));
      showSuccess("Goal deleted successfully!");
    } else {
      showError("Failed to delete goal");
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-zinc-900 dark:text-zinc-50">My Goals</h1>
      
      <div className="bg-card border rounded-xl p-6 mb-8 shadow-sm space-y-4">
        <h2 className="text-lg font-semibold text-zinc-800 dark:text-zinc-200">Create a New Goal</h2>
        <div className="space-y-3">
          <Input
            placeholder="What do you want to achieve?"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="w-full"
          />
          <Textarea
            placeholder="Add some details or description (optional)"
            value={newDescription}
            onChange={(e) => setNewDescription(e.target.value)}
            className="w-full min-h-[80px]"
          />
          <Button onClick={handleCreateGoal} className="w-full sm:w-auto">
            Add Goal
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-zinc-800 dark:text-zinc-200">Active Goals</h2>
        {goals.length === 0 ? (
          <p className="text-muted-foreground text-sm italic">No goals set yet. Start by adding one above!</p>
        ) : (
          <ul className="space-y-4">
            {goals.map(goal => (
              <li key={goal.id} className="bg-card border rounded-xl p-5 shadow-sm flex flex-col justify-between gap-4">
                {editingId === goal.id ? (
                  <div className="space-y-3 w-full">
                    <Input
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full"
                    />
                    <Textarea
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      className="w-full min-h-[80px]"
                    />
                    <div className="flex gap-2">
                      <Button onClick={() => handleUpdateGoal(goal.id)} size="sm">
                        Save
                      </Button>
                      <Button onClick={cancelEditing} variant="outline" size="sm">
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 w-full">
                    <div className="space-y-1">
                      <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">{goal.title}</h3>
                      {goal.description && (
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">{goal.description}</p>
                      )}
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <Button onClick={() => startEditing(goal)} variant="outline" size="sm">
                        Edit
                      </Button>
                      <Button onClick={() => handleDeleteGoal(goal.id)} variant="destructive" size="sm">
                        Delete
                      </Button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default Goals;