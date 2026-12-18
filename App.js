
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import VisitsScreen from './src/screens/VisitsScreen';
import AddVisitScreen from './src/screens/AddVisitScreen';

const Stack = createNativeStackNavigator();

function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Visits"
        screenOptions={{
          headerStyle: {
            backgroundColor: '#2563EB',
          },
          headerTintColor: '#FFFFFF',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}
      >
        <Stack.Screen
          name="Visits"
          component={VisitsScreen}
          options={{ title: 'Field Visit Tracker' }}
        />

        <Stack.Screen
          name="AddVisit"
          component={AddVisitScreen}
          options={{ title: 'Add New Visit' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default App;
