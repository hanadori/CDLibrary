import React, { createContext, useState, useEffect, useCallback } from 'react';
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import HomeScreen from './src/screens/HomeScreen';
import BorrowScreen from './src/screens/BorrowScreen';
import ReturnScreen from './src/screens/ReturnScreen';

import {
  loadInventory,
  loadBorrowedRecords,
  loadTotalIncome,
  loadTotalBorrowedAllTime,
} from './src/utils/storage';
import { Colors } from './src/utils/theme';

// ─── App Context ─────────────────────────────────────────────────────────────
export const AppContext = createContext(null);

const Stack = createStackNavigator();

export default function App() {
  const [inventory, setInventory] = useState([]);
  const [borrowedRecords, setBorrowedRecords] = useState([]);
  const [totalIncome, setTotalIncome] = useState(0);
  const [totalBorrowedAllTime, setTotalBorrowedAllTime] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // ── Load persisted data on app start ──────────────────────────────────────
  const loadData = useCallback(async () => {
    try {
      const [inv, borrowed, income, allTime] = await Promise.all([
        loadInventory(),
        loadBorrowedRecords(),
        loadTotalIncome(),
        loadTotalBorrowedAllTime(),
      ]);
      setInventory(inv);
      setBorrowedRecords(borrowed);
      setTotalIncome(income);
      setTotalBorrowedAllTime(allTime);
    } catch (e) {
      console.error('loadData error:', e);
    }
  }, []);

  useEffect(() => {
    loadData().finally(() => setLoading(false));
  }, [loadData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.accent} />
        <Text style={styles.loadingText}>Loading CD Library…</Text>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <AppContext.Provider
        value={{
          inventory, setInventory,
          borrowedRecords, setBorrowedRecords,
          totalIncome, setTotalIncome,
          totalBorrowedAllTime, setTotalBorrowedAllTime,
          refreshing, onRefresh,
        }}
      >
        <NavigationContainer>
          <StatusBar style="light" />
          <Stack.Navigator
            screenOptions={{
              headerShown: false,
              cardStyle: { backgroundColor: Colors.bg },
              gestureEnabled: true,
            }}
          >
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen
              name="Borrow"
              component={BorrowScreen}
              options={{ presentation: 'card' }}
            />
            <Stack.Screen
              name="Return"
              component={ReturnScreen}
              options={{ presentation: 'card' }}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </AppContext.Provider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: Colors.bg,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    color: Colors.textSecondary,
    fontSize: 16,
  },
});
