import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import tr from '../locales/tr.json';
import en from '../locales/en.json';

const LANGUAGE_KEY = '@nutritara_language';

const resources = {
  tr: { translation: tr },
  en: { translation: en },
};

const initI18n = async () => {
  let savedLanguage = 'tr'; // Default Turkish
  
  try {
    const stored = await AsyncStorage.getItem(LANGUAGE_KEY);
    if (stored) {
      savedLanguage = stored;
    }
  } catch (error) {
    console.log('Could not load language preference:', error);
  }

  i18n
    .use(initReactI18next)
    .init({
      resources,
      lng: savedLanguage,
      fallbackLng: 'tr',
      compatibilityJSON: 'v3',
      interpolation: {
        escapeValue: false,
      },
    });
};

export const changeLanguage = async (language: string) => {
  try {
    await AsyncStorage.setItem(LANGUAGE_KEY, language);
    await i18n.changeLanguage(language);
  } catch (error) {
    console.log('Could not save language preference:', error);
  }
};

export const getCurrentLanguage = () => i18n.language;

export { initI18n };
export default i18n;