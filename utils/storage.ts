import AsyncStorage from '@react-native-async-storage/async-storage';

const ADMIN_STORAGE_KEY = 'admin_session';

export const saveAdminSession = async (session: { token: string; admin: any }) => {
  try {
    await AsyncStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(session));
  } catch (error) {
    console.error('Error saving admin session', error);
  }
};

export const getAdminSession = async () => {
  try {
    const session = await AsyncStorage.getItem(ADMIN_STORAGE_KEY);
    return session ? JSON.parse(session) : null;
  } catch (error) {
    console.error('Error getting admin session', error);
    return null;
  }
};

export const clearAdminSession = async () => {
  try {
    await AsyncStorage.removeItem(ADMIN_STORAGE_KEY);
  } catch (error) {
    console.error('Error clearing admin session', error);
  }
};
