import { create } from 'zustand';

interface MealAnalysis {
  id: string;
  image_base64: string;
  meal_name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  description: string;
  timestamp: string;
  is_favorite: boolean;
}

interface Recipe {
  id: string;
  meal_name: string;
  image_base64: string;
  ingredients: string[];
  instructions: string[];
  prep_time: string;
  cooking_time: string;
  servings: string;
  timestamp: string;
}

interface DailyStats {
  date: string;
  total_calories: number;
  total_protein: number;
  total_carbs: number;
  total_fat: number;
  meal_count: number;
}

interface MealStore {
  meals: MealAnalysis[];
  recipes: Recipe[];
  dailyStats: DailyStats | null;
  isLoading: boolean;
  setMeals: (meals: MealAnalysis[]) => void;
  setRecipes: (recipes: Recipe[]) => void;
  setDailyStats: (stats: DailyStats) => void;
  setLoading: (loading: boolean) => void;
  addMeal: (meal: MealAnalysis) => void;
  addRecipe: (recipe: Recipe) => void;
  toggleFavorite: (mealId: string) => void;
}

export const useMealStore = create<MealStore>((set) => ({
  meals: [],
  recipes: [],
  dailyStats: null,
  isLoading: false,
  setMeals: (meals) => set({ meals }),
  setRecipes: (recipes) => set({ recipes }),
  setDailyStats: (stats) => set({ dailyStats: stats }),
  setLoading: (loading) => set({ isLoading: loading }),
  addMeal: (meal) => set((state) => ({ meals: [meal, ...state.meals] })),
  addRecipe: (recipe) => set((state) => ({ recipes: [recipe, ...state.recipes] })),
  toggleFavorite: (mealId) =>
    set((state) => ({
      meals: state.meals.map((meal) =>
        meal.id === mealId ? { ...meal, is_favorite: !meal.is_favorite } : meal
      ),
    })),
}));