export interface StudySettings {
  focusDuration: number; // in minutes
  breakDuration: number; // in minutes
  maxSessionsPerDay: number;
  preferredDays: string[]; // e.g., ["Monday", "Tuesday", ...]
  timezone: string;
}

const DEFAULT_SETTINGS: StudySettings = {
  focusDuration: 25,
  breakDuration: 5,
  maxSessionsPerDay: 4,
  preferredDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
};

class SettingsService {
  private static readonly STORAGE_KEY = "study_settings";

  public getSettings(): StudySettings {
    const settingsJson = localStorage.getItem(SettingsService.STORAGE_KEY);
    if (!settingsJson) {
      return DEFAULT_SETTINGS;
    }
    try {
      const parsed = JSON.parse(settingsJson);
      return { ...DEFAULT_SETTINGS, ...parsed };
    } catch (e) {
      return DEFAULT_SETTINGS;
    }
  }

  public saveSettings(settings: StudySettings): void {
    localStorage.setItem(SettingsService.STORAGE_KEY, JSON.stringify(settings));
  }
}

const settingsServiceInstance = new SettingsService();
export default settingsServiceInstance;