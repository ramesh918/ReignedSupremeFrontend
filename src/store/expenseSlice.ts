import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import moment from 'moment';

interface ExpenseState {
  selectedMonth: string; // YYYY-MM
}

const initialState: ExpenseState = {
  selectedMonth: moment().format('YYYY-MM'),
};

const expenseSlice = createSlice({
  name: 'expenses',
  initialState,
  reducers: {
    setSelectedMonth(state, action: PayloadAction<string>) {
      state.selectedMonth = action.payload;
    },
  },
});

export const { setSelectedMonth } = expenseSlice.actions;
export default expenseSlice.reducer;
