import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import choiceReducer from './choiceSlice';
import activePageReducer from './activePageSlice';
import goalsReducer from "./goalsSlice"
import monthlyGoalsReducer from "./monthlyGoalsSlice"
import weeklyGoalsReducer from "./weeklyGoalsSlice"
import expenseReducer from "./expenseSlice"
const store = configureStore({
  reducer: {
    auth: authReducer,
    choices: choiceReducer,
    goals: goalsReducer,
    activePage: activePageReducer,
    monthlyGoals: monthlyGoalsReducer,
    weeklyGoals: weeklyGoalsReducer,
    expenses: expenseReducer,
  },
});
export type RootState = ReturnType<typeof store.getState>;
export default store;