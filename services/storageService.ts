
import { AppHistory, UserSettings, DailyLog } from '../types';
import { INITIAL_DAILY_TARGET } from '../constants';

const STORAGE_KEYS = {
  HISTORY: 'nutri_track_history',
  SETTINGS: 'nutri_track_settings',
};

export const loadHistory = (): AppHistory => {
  const data = localStorage.getItem(STORAGE_KEYS.HISTORY);
  return data ? JSON.parse(data) : {};
};

export const saveHistory = (history: AppHistory) => {
  localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
};

export const loadSettings = (): UserSettings => {
  const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
  return data ? JSON.parse(data) : { 
    dailyTarget: INITIAL_DAILY_TARGET, 
    waterGoal: 2000, 
    theme: 'light' 
  };
};

export const saveSettings = (settings: UserSettings) => {
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
};

export const getDailyLog = (date: string, target: number): DailyLog => {
  const history = loadHistory();
  if (history[date]) return history[date];
  return { date, target, items: [], waterIntake: 0 };
};
