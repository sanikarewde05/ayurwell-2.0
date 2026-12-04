import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { TwoFoodCompatibilityReport } from '../../types';

interface ViruddhaState {
  food1: string;
  food2: string;
  report: TwoFoodCompatibilityReport | null;
  loading: boolean;
  error: string | null;
}

const initialState: ViruddhaState = {
  food1: '',
  food2: '',
  report: null,
  loading: false,
  error: null,
};

const viruddhaSlice = createSlice({
  name: 'viruddha',
  initialState,
  reducers: {
    setFood1: (state, action: PayloadAction<string>) => {
      state.food1 = action.payload;
      state.error = null;
    },
    setFood2: (state, action: PayloadAction<string>) => {
      state.food2 = action.payload;
      state.error = null;
    },
    swapFoods: (state) => {
      const prev1 = state.food1;
      state.food1 = state.food2;
      state.food2 = prev1;
    },
    setReport: (state, action: PayloadAction<TwoFoodCompatibilityReport | null>) => {
      state.report = action.payload;
      state.error = null;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    resetCompatibilityChecker: (state) => {
      state.food1 = '';
      state.food2 = '';
      state.report = null;
      state.error = null;
    },
  },
});

export const {
  setFood1,
  setFood2,
  swapFoods,
  setReport,
  setLoading,
  setError,
  resetCompatibilityChecker,
} = viruddhaSlice.actions;

export default viruddhaSlice.reducer;
