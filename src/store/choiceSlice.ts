import { createSlice } from "@reduxjs/toolkit";

export type Choice = {
    _id: string;
    become: string;
}
export type ChoiceType = {
    choices : Choice[]
}
const initialState : ChoiceType = {
    choices : []
}

const choiceSlice = createSlice({
    name: 'choice',
    initialState: initialState,
    reducers: {
        setChoices : (state, action) => {
            state.choices = action.payload.choices;
        }
    }
})

export const { setChoices } = choiceSlice.actions;
export default choiceSlice.reducer;