import React, { useState } from "react";
import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import Textarea from "@/components/ui/textarea";

const Goals = () => {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");

  React.useEffect(() => {
    const storedGoals = GoalService.getGoals();
    setGoals(storedGoals);
  }, []);

  const handleCreateGoal = () => {
    if (newTitle.trim()) {
      const newGoal = GoalService.createGoal(newTitle, newDescription);
      setGoals([...goals, newGoal]);
      setNewTitle("");
      setNewDescription("");
    }
  };

  const handleUpdateGoal = (id: string) => {
    // Implement update logic here
  };

  const handleDeleteGoal = (id: string) => {
    if (GoalService.deleteGoal(id)) {
      setGoals(goals.filter(goal => goal.id !== id));
    }
  };

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Goals</h1>
      <div className="mb-4">
        <Input
          placeholder="Title"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
        />
        <Textarea
          placeholder="Description (optional)"
          value={newDescription}
          onChange={(e) => setNewDescription(e.target.value)}
        />
        <Button onClick={handleCreateGoal}>Add Goal</Button>
      </div>
      <ul className="space-y-4">
        {goals.map(goal => (
          <li key={goal.id} className="bg-background p-4 rounded-md shadow">
            <h2>{goal.title}</h2>
            {goal.description && <p>{goal.description}</p>}
            <Button onClick={() => handleUpdateGoal(goal.id)}>Edit</Button>
            <Button onClick={() => handleDeleteGoal(goal.id)} variant="destructive">Delete</Button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Goals;
```
</dyad>

<dyad-write path="src/pages/Goals.tsx" description="Updating the Goals component to use specific shadcn/ui components.">
```tsx
import React, { useState } from "react";
import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import Textarea from "@/components/ui/textarea";

const Goals = () => {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");

  React.useEffect(() => {
    const storedGoals = GoalService.getGoals();
    setGoals(storedGoals);
  }, []);

  const handleCreateGoal = () => {
    if (newTitle.trim()) {
      const newGoal = GoalService.createGoal(newTitle, newDescription);
      setGoals([...goals, newGoal]);
      setNewTitle("");
      setNewDescription("");
    }
  };

  const handleUpdateGoal = (id: string) => {
    // Implement update logic here
  };

  const handleDeleteGoal = (id: string) => {
    if (GoalService.deleteGoal(id)) {
      setGoals(goals.filter(goal => goal.id !== id));
    }
  };

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Goals</h1>
      <div className="mb-4">
        <Input
          placeholder="Title"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
        />
        <Textarea
          placeholder="Description (optional)"
          value={newDescription}
          onChange={(e) => setNewDescription(e.target.value)}
        />
        <Button onClick={handleCreateGoal}>Add Goal</Button>
      </div>
      <ul className="space-y-4">
        {goals.map(goal => (
          <li key={goal.id} className="bg-background p-4 rounded-md shadow">
            <h2>{goal.title}</h2>
            {goal.description && <p>{goal.description}</p>}
            <Button onClick={() => handleUpdateGoal(goal.id)}>Edit</Button>
            <Button onClick={() => handleDeleteGoal(goal.id)} variant="destructive">Delete</Button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Goals;