import { v4 as uuidv4 } from 'uuid';

export interface Session {
  id: string;
  goalId: string;
  scheduledDate: string; // YYYY-MM-DD
  status: "planned" | "completed" | "skipped";
  focusMinutes: number;
}

class SessionService {
  private static readonly STORAGE_KEY = 'sessions';

  public getSessions(): Session[] {
    const sessionsJson = localStorage.getItem(SessionService.STORAGE_KEY);
    return sessionsJson ? JSON.parse(sessionsJson) : [];
  }

  public getSessionsByGoalId(goalId: string): Session[] {
    return this.getSessions().filter(session => session.goalId === goalId);
  }

  public saveSessions(sessions: Session[]): void {
    localStorage.setItem(SessionService.STORAGE_KEY, JSON.stringify(sessions));
  }

  /**
   * Generates and distributes sessions evenly between today and the target date.
   */
  public generateSessionsForGoal(
    goalId: string,
    sessionsTotal: number,
    targetDateStr?: string
  ): Session[] {
    if (sessionsTotal <= 0) return [];

    const sessions: Session[] = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let targetDate = today;
    if (targetDateStr) {
      const parsed = new Date(targetDateStr);
      if (!isNaN(parsed.getTime())) {
        targetDate = parsed;
        targetDate.setHours(0, 0, 0, 0);
      }
    }

    // If target date is in the past, treat it as today
    if (targetDate.getTime() < today.getTime()) {
      targetDate = today;
    }

    const timeDiff = targetDate.getTime() - today.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));

    for (let i = 0; i < sessionsTotal; i++) {
      const sessionDate = new Date(today);
      
      if (daysDiff <= 0) {
        // If target date is today or not provided, schedule them daily starting today
        sessionDate.setDate(today.getDate() + i);
      } else if (sessionsTotal === 1) {
        // Only one session, schedule it today
        sessionDate.setDate(today.getDate());
      } else {
        // Distribute evenly between today and target date
        const fraction = i / (sessionsTotal - 1);
        const daysToAdd = Math.round(fraction * daysDiff);
        sessionDate.setDate(today.getDate() + daysToAdd);
      }

      const year = sessionDate.getFullYear();
      const month = String(sessionDate.getMonth() + 1).padStart(2, '0');
      const day = String(sessionDate.getDate()).padStart(2, '0');
      const formattedDate = `${year}-${month}-${day}`;

      sessions.push({
        id: uuidv4(),
        goalId,
        scheduledDate: formattedDate,
        status: "planned",
        focusMinutes: 25
      });
    }

    // Append to existing sessions
    const allSessions = this.getSessions();
    const updatedSessions = [...allSessions, ...sessions];
    this.saveSessions(updatedSessions);

    return sessions;
  }

  public deleteSessionsByGoalId(goalId: string): void {
    const allSessions = this.getSessions();
    const filtered = allSessions.filter(session => session.goalId !== goalId);
    this.saveSessions(filtered);
  }
}

const sessionServiceInstance = new SessionService();
export default sessionServiceInstance;