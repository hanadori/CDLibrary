import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  CD_INVENTORY: '@CDLibrary:inventory',
  BORROWED_RECORDS: '@CDLibrary:borrowed',
  TOTAL_INCOME: '@CDLibrary:totalIncome',
  TOTAL_BORROWED_ALL_TIME: '@CDLibrary:totalBorrowedAllTime',
};

// ─── Default CD Inventory ────────────────────────────────────────────────────
const DEFAULT_INVENTORY = [
  { id: '1', title: 'Thriller', artist: 'Michael Jackson', totalCopies: 3, availableCopies: 3 },
  { id: '2', title: 'Back in Black', artist: 'AC/DC', totalCopies: 2, availableCopies: 2 },
  { id: '3', title: 'The Dark Side of the Moon', artist: 'Pink Floyd', totalCopies: 4, availableCopies: 4 },
  { id: '4', title: 'Abbey Road', artist: 'The Beatles', totalCopies: 3, availableCopies: 3 },
  { id: '5', title: 'Rumours', artist: 'Fleetwood Mac', totalCopies: 2, availableCopies: 2 },
  { id: '6', title: 'Hotel California', artist: 'Eagles', totalCopies: 3, availableCopies: 3 },
  { id: '7', title: 'Purple Rain', artist: 'Prince', totalCopies: 2, availableCopies: 2 },
  { id: '8', title: 'Born to Run', artist: 'Bruce Springsteen', totalCopies: 2, availableCopies: 2 },
];

// ─── Load Functions ───────────────────────────────────────────────────────────
export const loadInventory = async () => {
  try {
    const data = await AsyncStorage.getItem(KEYS.CD_INVENTORY);
    if (data !== null) return JSON.parse(data);
    // First run — seed defaults
    await AsyncStorage.setItem(KEYS.CD_INVENTORY, JSON.stringify(DEFAULT_INVENTORY));
    return DEFAULT_INVENTORY;
  } catch (e) {
    console.error('loadInventory error:', e);
    return DEFAULT_INVENTORY;
  }
};

export const loadBorrowedRecords = async () => {
  try {
    const data = await AsyncStorage.getItem(KEYS.BORROWED_RECORDS);
    return data !== null ? JSON.parse(data) : [];
  } catch (e) {
    console.error('loadBorrowedRecords error:', e);
    return [];
  }
};

export const loadTotalIncome = async () => {
  try {
    const data = await AsyncStorage.getItem(KEYS.TOTAL_INCOME);
    return data !== null ? parseFloat(data) : 0;
  } catch (e) {
    return 0;
  }
};

export const loadTotalBorrowedAllTime = async () => {
  try {
    const data = await AsyncStorage.getItem(KEYS.TOTAL_BORROWED_ALL_TIME);
    return data !== null ? parseInt(data, 10) : 0;
  } catch (e) {
    return 0;
  }
};

// ─── Save Functions ───────────────────────────────────────────────────────────
export const saveInventory = async (inventory) => {
  try {
    await AsyncStorage.setItem(KEYS.CD_INVENTORY, JSON.stringify(inventory));
  } catch (e) {
    console.error('saveInventory error:', e);
  }
};

export const saveBorrowedRecords = async (records) => {
  try {
    await AsyncStorage.setItem(KEYS.BORROWED_RECORDS, JSON.stringify(records));
  } catch (e) {
    console.error('saveBorrowedRecords error:', e);
  }
};

export const saveTotalIncome = async (income) => {
  try {
    await AsyncStorage.setItem(KEYS.TOTAL_INCOME, income.toString());
  } catch (e) {
    console.error('saveTotalIncome error:', e);
  }
};

export const saveTotalBorrowedAllTime = async (count) => {
  try {
    await AsyncStorage.setItem(KEYS.TOTAL_BORROWED_ALL_TIME, count.toString());
  } catch (e) {
    console.error('saveTotalBorrowedAllTime error:', e);
  }
};
