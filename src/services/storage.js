
import AsyncStorage from '@react-native-async-storage/async-storage';

const VISITS_KEY = 'FIELD_VISITS';

export const saveVisits = async (visits) => {
  try {
    await AsyncStorage.setItem(
      VISITS_KEY,
      JSON.stringify(visits)
    );
  } catch (error) {
    console.log('Error saving visits:', error);
  }
};

export const getVisits = async () => {
  try {
    const storedVisits = await AsyncStorage.getItem(VISITS_KEY);

    return storedVisits ? JSON.parse(storedVisits) : [];
  } catch (error) {
    console.log('Error getting visits:', error);
    return [];
  }
};
