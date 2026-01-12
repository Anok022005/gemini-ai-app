
import { FoodItem } from './types';

export const INITIAL_DAILY_TARGET = 2000;

export const FOOD_DATABASE: FoodItem[] = [
  // --- Indian Staples ---
  { id: '1', name: 'Roti / Chapati', calories: 70, protein: 3, carbs: 15, fats: 0.5, unit: 'piece', category: 'Indian', caloriesPer100g: 297, proteinPer100g: 12, carbsPer100g: 60, fatsPer100g: 2 },
  { id: '2', name: 'Dal (Tarka/Plain)', calories: 150, protein: 9, carbs: 25, fats: 2, unit: 'bowl', category: 'Indian', caloriesPer100g: 116, proteinPer100g: 7, carbsPer100g: 20, fatsPer100g: 1.5 },
  { id: '3', name: 'Rice (Basmati/White)', calories: 200, protein: 4, carbs: 45, fats: 0.5, unit: 'plate', category: 'Indian', caloriesPer100g: 130, proteinPer100g: 2.7, carbsPer100g: 28, fatsPer100g: 0.3 },
  { id: '10', name: 'Poha', calories: 180, protein: 4, carbs: 35, fats: 3, unit: 'bowl', category: 'Indian', caloriesPer100g: 110, proteinPer100g: 2.5, carbsPer100g: 22, fatsPer100g: 1.8 },
  { id: '15', name: 'Chole Bhature', calories: 450, protein: 12, carbs: 60, fats: 18, unit: 'plate', category: 'Indian', caloriesPer100g: 240, proteinPer100g: 6, carbsPer100g: 32, fatsPer100g: 10 },

  // --- Oats & Muesli (Brands & Types) ---
  { id: 'o1', name: 'MuscleBlaze High Protein Oats', calories: 148, protein: 10, carbs: 20, fats: 3.2, unit: 'serving (40g)', category: 'Breakfast', caloriesPer100g: 370, proteinPer100g: 25, carbsPer100g: 50, fatsPer100g: 8 },
  { id: 'o2', name: 'MuscleBlaze Protein Muesli', calories: 190, protein: 12, carbs: 28, fats: 3.5, unit: 'serving (50g)', category: 'Breakfast', caloriesPer100g: 380, proteinPer100g: 24, carbsPer100g: 56, fatsPer100g: 7 },
  { id: 'o3', name: 'Pintola High Protein Muesli', calories: 185, protein: 13, carbs: 25, fats: 4, unit: 'serving (50g)', category: 'Breakfast', caloriesPer100g: 370, proteinPer100g: 26, carbsPer100g: 50, fatsPer100g: 8 },
  { id: 'o4', name: 'Quaker Rolled Oats', calories: 150, protein: 5, carbs: 27, fats: 3, unit: 'bowl (40g)', category: 'Breakfast', caloriesPer100g: 375, proteinPer100g: 12.5, carbsPer100g: 67, fatsPer100g: 7.5 },
  { id: 'o5', name: 'Steel Cut Oats', calories: 155, protein: 5, carbs: 27, fats: 2.5, unit: 'bowl (40g)', category: 'Breakfast', caloriesPer100g: 389, proteinPer100g: 13, carbsPer100g: 68, fatsPer100g: 6 },
  { id: 'o6', name: 'Kellogg\'s Muesli (Fruit & Nut)', calories: 145, protein: 3, carbs: 28, fats: 2, unit: 'serving (40g)', category: 'Breakfast', caloriesPer100g: 363, proteinPer100g: 8, carbsPer100g: 70, fatsPer100g: 5 },

  // --- Pintola Specifics ---
  { id: 'p1', name: 'Pintola Peanut Butter (Crunchy)', calories: 190, protein: 8, carbs: 6, fats: 16, unit: 'tbsp (32g)', category: 'Healthy Fats', caloriesPer100g: 594, proteinPer100g: 25, carbsPer100g: 19, fatsPer100g: 50 },
  { id: 'p2', name: 'Pintola All Natural Peanut Butter', calories: 195, protein: 9, carbs: 5, fats: 16, unit: 'tbsp (32g)', category: 'Healthy Fats', caloriesPer100g: 609, proteinPer100g: 28, carbsPer100g: 15, fatsPer100g: 50 },

  // --- Protein Supplements ---
  { id: 's1', name: 'MuscleBlaze Biozyme Whey Protein', calories: 120, protein: 25, carbs: 2, fats: 1.5, unit: 'scoop (33g)', category: 'Supplements', caloriesPer100g: 363, proteinPer100g: 76, carbsPer100g: 6, fatsPer100g: 4.5 },
  { id: 's2', name: 'ON Gold Standard Whey', calories: 120, protein: 24, carbs: 3, fats: 1, unit: 'scoop (30g)', category: 'Supplements', caloriesPer100g: 400, proteinPer100g: 80, carbsPer100g: 10, fatsPer100g: 3.3 },
  { id: 's3', name: 'MyProtein Impact Whey', calories: 103, protein: 21, carbs: 1, fats: 1.9, unit: 'scoop (25g)', category: 'Supplements', caloriesPer100g: 412, proteinPer100g: 84, carbsPer100g: 4, fatsPer100g: 7.6 },
  { id: 's4', name: 'MuscleBlaze Raw Whey', calories: 118, protein: 24, carbs: 2, fats: 1.8, unit: 'scoop (30g)', category: 'Supplements', caloriesPer100g: 393, proteinPer100g: 80, carbsPer100g: 7, fatsPer100g: 6 },

  // --- Dairy & Products ---
  { id: 'd1', name: 'Milk (Full Cream)', calories: 150, protein: 8, carbs: 11, fats: 8, unit: 'glass (250ml)', category: 'Dairy', caloriesPer100g: 60, proteinPer100g: 3.2, carbsPer100g: 4.4, fatsPer100g: 3.2 },
  { id: 'd2', name: 'Milk (Toned/Low Fat)', calories: 115, protein: 8, carbs: 12, fats: 4, unit: 'glass (250ml)', category: 'Dairy', caloriesPer100g: 46, proteinPer100g: 3.2, carbsPer100g: 4.8, fatsPer100g: 1.6 },
  { id: 'd3', name: 'Curd / Dahi (Full Cream)', calories: 150, protein: 6, carbs: 9, fats: 10, unit: 'bowl (200g)', category: 'Dairy', caloriesPer100g: 75, proteinPer100g: 3, carbsPer100g: 4.5, fatsPer100g: 5 },
  { id: 'd4', name: 'Curd / Dahi (Low Fat)', calories: 90, protein: 7, carbs: 10, fats: 2, unit: 'bowl (200g)', category: 'Dairy', caloriesPer100g: 45, proteinPer100g: 3.5, carbsPer100g: 5, fatsPer100g: 1 },
  { id: 'd5', name: 'Paneer (Raw)', calories: 265, protein: 18, carbs: 1.2, fats: 20, unit: 'portion (100g)', category: 'Dairy', caloriesPer100g: 265, proteinPer100g: 18, carbsPer100g: 1.2, fatsPer100g: 20 },
  { id: 'd6', name: 'Greek Yogurt (Plain)', calories: 100, protein: 17, carbs: 6, fats: 0.7, unit: 'cup (170g)', category: 'Dairy', caloriesPer100g: 59, proteinPer100g: 10, carbsPer100g: 3.6, fatsPer100g: 0.4 },
  { id: 'd7', name: 'Cheese Slice (Amul)', calories: 60, protein: 4, carbs: 0.5, fats: 5, unit: 'slice', category: 'Dairy', caloriesPer100g: 300, proteinPer100g: 20, carbsPer100g: 2.5, fatsPer100g: 25 },
  { id: 'd8', name: 'Butter (Amul Salted)', calories: 72, protein: 0.1, carbs: 0, fats: 8, unit: 'tsp (10g)', category: 'Dairy', caloriesPer100g: 720, proteinPer100g: 1, carbsPer100g: 0, fatsPer100g: 80 },
  { id: 'd9', name: 'Ghee (Cow Ghee)', calories: 120, protein: 0, carbs: 0, fats: 14, unit: 'tbsp (15ml)', category: 'Dairy', caloriesPer100g: 800, proteinPer100g: 0, carbsPer100g: 0, fatsPer100g: 90 },
  { id: 'd10', name: 'Buttermilk / Chaas', calories: 40, protein: 2, carbs: 4, fats: 1.5, unit: 'glass (250ml)', category: 'Dairy', caloriesPer100g: 16, proteinPer100g: 0.8, carbsPer100g: 1.6, fatsPer100g: 0.6 },

  // --- Air Fried & Healthier Options ---
  { id: '201', name: 'Air Fried Samosa', calories: 85, protein: 3, carbs: 15, fats: 1.5, unit: 'piece', category: 'Air Fried', caloriesPer100g: 180, proteinPer100g: 6, carbsPer100g: 32, fatsPer100g: 3 },
  { id: '204', name: 'Air Fried Paneer Tikka', calories: 180, protein: 12, carbs: 6, fats: 12, unit: 'plate', category: 'Air Fried', caloriesPer100g: 140, proteinPer100g: 10, carbsPer100g: 5, fatsPer100g: 9 },
  { id: '210', name: 'Air Fried Chicken Nuggets', calories: 35, protein: 4, carbs: 2, fats: 1.5, unit: 'nugget', category: 'Air Fried', caloriesPer100g: 180, proteinPer100g: 20, carbsPer100g: 10, fatsPer100g: 7 },
  
  // --- Fruits ---
  { id: '101', name: 'Apple', calories: 95, protein: 0.5, carbs: 25, fats: 0.3, unit: 'medium', category: 'Fruit', caloriesPer100g: 52, proteinPer100g: 0.3, carbsPer100g: 14, fatsPer100g: 0.2 },
  { id: '102', name: 'Banana', calories: 105, protein: 1.3, carbs: 27, fats: 0.4, unit: 'medium', category: 'Fruit', caloriesPer100g: 89, proteinPer100g: 1.1, carbsPer100g: 23, fatsPer100g: 0.3 },
  { id: '116', name: 'Avocado', calories: 240, protein: 3, carbs: 12, fats: 22, unit: 'medium', category: 'Fruit', caloriesPer100g: 160, proteinPer100g: 2, carbsPer100g: 8.5, fatsPer100g: 15 },
];
