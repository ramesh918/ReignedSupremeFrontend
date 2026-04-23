import { createSlice } from "@reduxjs/toolkit";

export type MonthlyGoal = {
    _id: string;
    description : string;
    goalId: string;
    startDate:string;
    targetDate: string;
    title: string;
}
export type MonthlyGoalType = {
    monthlyGoals : MonthlyGoal[]
}
const initialState : MonthlyGoalType = {
    monthlyGoals : []
}

const monthlyGoalsSlice = createSlice({
    name: 'monthlyGoal',
    initialState: initialState,
    reducers: {
        setMonthlyGoals : (state, action) => {
            state.monthlyGoals = action.payload.monthlyGoals;
        }
    }
})

export const { setMonthlyGoals } = monthlyGoalsSlice.actions;
export default monthlyGoalsSlice.reducer;