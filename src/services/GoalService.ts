import { v4 as uuidv4 } from 'uuid';
import SessionService from './SessionService';

export interface Goal {
  id: string;
  title: string;
  description?: string;
  targetDate?: string;
  sessionsTotal: number;
  sessionsCompleted: number;
}

class GoalService {
  private static readonly STORAGE_KEY = 'goals';

  public getGoals(): Goal[] {
    const goalsJson = localStorage.getItem(this.STORAGE_KEY);
    return goalsJson ? JSON.parse(goalsJson) : [];
  }

  public createGoal(
    title: string,
    description?: string,
    targetDate?: string,
    sessionsTotal: number = 0
  ): Goal {
    const newGoal: Goal = {
      id: uuidv4(),
      title,
      description,
      targetDate,
      sessionsTotal,
      sessionsCompleted: 0
    };
    
    const goals = this.getGoals();
    goals.push(newGoal);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(goals));

    // Automatically generate and distribute sessions
    if (sessionsTotal > 0) {
      SessionService.generateSessionsForGoal(newGoal.id, sessionsTotal, targetDate);
    }

    return newGoal;
  }

  public updateGoal(
    id: string,
    updates: Partial<Omit<Goal, 'id'>>
  ): Goal | null {
    const goals = this.getGoals();
    const index = goals.findIndex(goal => goal.id === id);
    if (index !== -1) {
      const oldGoal = goals[index];
      const updatedGoal: Goal = { ...oldGoal, ...updates };
      goals[index] = updatedGoal;
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(goals));

      // If sessionsTotal or targetDate changed, we could regenerate sessions,
      // but the prompt specifically asks for generation "When a new goal is created".
      // We will keep existing sessions intact to ensure existing Goal CRUD continues to work perfectly.
      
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
      
      // Clean up associated sessions
      SessionService.deleteSessionsByGoalId(id);
      return true;
    }
    return false;
  }
}

const goalServiceInstance = new GoalService();
export default goalServiceInstance;