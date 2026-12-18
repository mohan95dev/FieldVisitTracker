
const API_URL = 'https://jsonplaceholder.typicode.com/posts';

export const syncVisit = async (visit) => {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(visit),
    });

    if (!response.ok) {
      throw new Error('Sync failed');
    }

    const result = await response.json();

    console.log('Visit synced successfully:', result);

    return true;
  } catch (error) {
    console.log('Visit sync failed:', error.message);
    return false;
  }
};
