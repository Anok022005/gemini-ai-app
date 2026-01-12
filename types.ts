
export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface FoodItem {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  unit: string;
  category: string;
  caloriesPer100g?: number;
  proteinPer100g?: number;
  carbsPer100g?: number;
  fatsPer100g?: number;
}

export interface LoggedItem extends FoodItem {
  timestamp: number;
  quantity: number;
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFats: number;
  loggedAsGrams?: boolean;
  mealType: MealType;
}

export interface DailyLog {
  date: string; // YYYY-MM-DD
  target: number;
  items: LoggedItem[];
  waterIntake?: number; // In ml
}

export interface UserSettings {
  dailyTarget: number;
  waterGoal: number; // In ml
  theme: 'light' | 'dark';
}

export interface AppHistory {
  [date: string]: DailyLog;
}

export enum ConsistencyStatus {
  WITHIN = 'WITHIN', // +/- 10%
  EXCESS = 'EXCESS',  // > 10% over
  DEFICIT = 'DEFICIT'  // < 10% under
}
