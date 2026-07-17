import { v4 as uuidv4 } from 'uuid';

export interface Goal {
  id: string;
  title: string;
  description?: string;
}

class GoalService {
  private static readonly STORAGE_KEY = 'goals';

  public getGoals(): Goal[] {
    const goalsJson = localStorage.getItem(this.STORAGE_KEY);
    return goalsJson ? JSON.parse(goalsJson) : [];
  }

  public createGoal(title: string, description?: string): Goal {
    const newGoal: Goal = {
      id: uuidv4(),
      title,
      description
    };
    const goals = this.getGoals();
    goals.push(newGoal);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(goals));
    return newGoal;
  }

  public updateGoal(id: string, title: string, description?: string): Goal | null {
    const goals = this.getGoals();
    const index = goals.findIndex(goal => goal.id === id);
    if (index !== -1) {
      const updatedGoal: Goal = { ...goals[index], title, description };
      goals[index] = updatedGoal;
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(goals));
      return updatedGoal;
    }
    return null;
  }

  public deleteGoal(id: string): boolean {
    const goals = this.getGoals();
    const index = goals.findIndex(goal => goal.id === id);
    if (index !== -1) {
      goals.splice(index, 1);
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(goals));
      return true;
    }
    return false;
  }
}

const goalServiceInstance = new GoalService();
export default goalServiceInstance;