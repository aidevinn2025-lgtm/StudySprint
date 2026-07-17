import React, { useState, useEffect } from "react";
import SettingsService, { StudySettings } from "@/services/SettingsService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { showSuccess, showError } from "@/utils/toast";
import { 
  Settings as SettingsIcon, 
  Clock, 
  Calendar, 
  Sliders, 
  Globe, 
  Save 
} from "lucide-react";

const DAYS_OF_WEEK = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday"
];

const Settings = () => {
  const [settings, setSettings] = useState<StudySettings>({
    focusDuration: 25,
    breakDuration: 5,
    maxSessionsPerDay: 4,
    preferredDays: [],
    timezone: "UTC"
  });

  useEffect(() => {
    setSettings(SettingsService.getSettings());
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setSettings((prev) => ({
      ...prev,
      [name]: parseInt(value) || 0
    }));
  };

  const handleTimezoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSettings((prev) => ({
      ...prev,
      timezone: e.target.value
    }));
  };

  const handleDayToggle = (day: string) => {
    setSettings((prev) => {
      const preferredDays = prev.preferredDays.includes(day)
        ? prev.preferredDays.filter((d) => d !== day)
        : [...prev.preferredDays, day];
      return { ...prev, preferredDays };
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (settings.focusDuration <= 0) {
      showError("Focus duration must be greater than 0 minutes.");
      return;
    }
    if (settings.breakDuration < 0) {
      showError("Break duration cannot be negative.");
      return;
    }
    if (settings.maxSessionsPerDay <= 0) {
      showError("Maximum sessions per day must be at least 1.");
      return;
    }

    SettingsService.saveSettings(settings);
    showSuccess("Settings saved successfully!");
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
          <SettingsIcon className="h-8 w-8 text-indigo-600" />
          Settings
        </h1>
        <p className="text-zinc-500 dark:text-zinc-400 mt-1">
          Customize your study intervals, planning limits, and schedule preferences.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* 1. Study Section */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
            <Clock className="h-5 w-5 text-indigo-500" />
            Study Intervals
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="focusDuration" className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                Focus Duration (minutes)
              </Label>
              <Input
                type="number"
                id="focusDuration"
                name="focusDuration"
                min="1"
                max="180"
                value={settings.focusDuration}
                onChange={handleInputChange}
                required
              />
              <p className="text-xs text-zinc-400">
                The default length of your study sprints.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="breakDuration" className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                Break Duration (minutes)
              </Label>
              <Input
                type="number"
                id="breakDuration"
                name="breakDuration"
                min="0"
                max="60"
                value={settings.breakDuration}
                onChange={handleInputChange}
                required
              />
              <p className="text-xs text-zinc-400">
                The length of your rest periods between sprints.
              </p>
            </div>
          </div>
        </div>

        {/* 2. Planning Section */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
            <Sliders className="h-5 w-5 text-indigo-500" />
            Planning Limits
          </h2>
          <div className="space-y-2 max-w-md">
            <Label htmlFor="maxSessionsPerDay" className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
              Maximum Sessions Per Day
            </Label>
            <Input
              type="number"
              id="maxSessionsPerDay"
              name="maxSessionsPerDay"
              min="1"
              max="24"
              value={settings.maxSessionsPerDay}
              onChange={handleInputChange}
              required
            />
            <p className="text-xs text-zinc-400">
              Limit the number of study sessions scheduled on any single day.
            </p>
          </div>
        </div>

        {/* 3. Schedule Section */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
            <Calendar className="h-5 w-5 text-indigo-500" />
            Preferred Study Days
          </h2>
          <p className="text-xs text-zinc-400">
            Select the days of the week you prefer to schedule your study sessions.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
            {DAYS_OF_WEEK.map((day) => {
              const isChecked = settings.preferredDays.includes(day);
              return (
                <div key={day} className="flex items-center space-x-2 bg-zinc-50 dark:bg-zinc-800/50 p-3 rounded-xl border border-zinc-100 dark:border-zinc-800">
                  <Checkbox
                    id={`day-${day}`}
                    checked={isChecked}
                    onCheckedChange={() => handleDayToggle(day)}
                  />
                  <Label
                    htmlFor={`day-${day}`}
                    className="text-sm font-medium text-zinc-700 dark:text-zinc-300 cursor-pointer select-none"
                  >
                    {day}
                  </Label>
                </div>
              );
            })}
          </div>
        </div>

        {/* 4. General Section */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
            <Globe className="h-5 w-5 text-indigo-500" />
            General Settings
          </h2>
          <div className="space-y-2 max-w-md">
            <Label htmlFor="timezone" className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
              Timezone
            </Label>
            <Input
              type="text"
              id="timezone"
              name="timezone"
              value={settings.timezone}
              onChange={handleTimezoneChange}
              required
            />
            <p className="text-xs text-zinc-400">
              Your local timezone used for scheduling and history tracking.
            </p>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end pt-4">
          <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white gap-2 px-6 py-5 text-base font-semibold shadow-md rounded-xl">
            <Save className="h-5 w-5" />
            Save Settings
          </Button>
        </div>
      </form>
    </div>
  );
};

export default Settings;