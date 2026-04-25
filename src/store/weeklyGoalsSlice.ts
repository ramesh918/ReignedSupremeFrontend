import { createSlice } from "@reduxjs/toolkit";

export type WeeklyGoal = {
    _id: string;
    description : string;
    monthlyGoalId: string;
    startDate:string;
    targetDate: string;
    title: string;
}
export type WeeklyGoalType = {
    weeklyGoals : WeeklyGoal[]
}
const initialState : WeeklyGoalType = {
    weeklyGoals : []
}

const weeklyGoalsSlice = createSlice({
    name: 'weeklyGoal',
    initialState: initialState,
    reducers: {
        setWeeklyGoals : (state, action) => {
            state.weeklyGoals = action.payload.weeklyGoals;
        }
    }
})

export const { setWeeklyGoals } = weeklyGoalsSlice.actions;
export default weeklyGoalsSlice.reducer;