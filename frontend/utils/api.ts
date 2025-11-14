import Constants from 'expo-constants';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';

export const analyzeMeal = async (imageBase64: string) => {
  const response = await fetch(`${BACKEND_URL}/api/analyze-meal`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      image_base64: imageBase64,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Analiz başarısız');
  }

  return response.json();
};

export const getRecipe = async (imageBase64: string, mealName?: string) => {
  const response = await fetch(`${BACKEND_URL}/api/get-recipe`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      image_base64: imageBase64,
      meal_name: mealName,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Tarif alınamadı');
  }

  return response.json();
};

export const getMeals = async () => {
  const response = await fetch(`${BACKEND_URL}/api/meals`);
  if (!response.ok) throw new Error('Yemekler yüklenemedi');
  return response.json();
};

export const getRecipes = async () => {
  const response = await fetch(`${BACKEND_URL}/api/recipes`);
  if (!response.ok) throw new Error('Tarifler yüklenemedi');
  return response.json();
};

export const toggleFavorite = async (mealId: string) => {
  const response = await fetch(`${BACKEND_URL}/api/meals/${mealId}/favorite`, {
    method: 'PUT',
  });
  if (!response.ok) throw new Error('Favori güncellenemedi');
  return response.json();
};

export const getDailyStats = async (date?: string) => {
  const url = date
    ? `${BACKEND_URL}/api/daily-stats?date=${date}`
    : `${BACKEND_URL}/api/daily-stats`;
  const response = await fetch(url);
  if (!response.ok) throw new Error('İstatistikler yüklenemedi');
  return response.json();
};

export const deleteMeal = async (mealId: string) => {
  const response = await fetch(`${BACKEND_URL}/api/meals/${mealId}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Yemek silinemedi');
  return response.json();
};