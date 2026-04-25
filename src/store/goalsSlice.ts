import { createSlice } from "@reduxjs/toolkit";

export type Goal = {
    _id: string;
    description : string;
    choiceId: string;
    startDate:string;
    targetDate: string;
    goal: string;
}
export type GoalType = {
    goals : Goal[]
}
const initialState : GoalType = {
    goals : []
}

const goalsSlice = createSlice({
    name: 'goals',
    initialState: initialState,
    reducers: {
        setGoals : (state, action) => {
            state.goals = action.payload.goals;
        }
    }
})

export const { setGoals } = goalsSlice.actions;
export default goalsSlice.reducer;