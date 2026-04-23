import { createSlice } from "@reduxjs/toolkit";

export type ActivePage = {
    activePage: string;
}

const initialState : ActivePage = {
    activePage : "/choices"
}

const activePageSlice = createSlice({

    name: 'activePage',
    initialState: initialState,
    reducers: {
        setActivePage : (state, action) => {
            state.activePage = action.payload.activePage;
        }
    }

})

export const { setActivePage } = activePageSlice.actions;
export default activePageSlice.reducer;