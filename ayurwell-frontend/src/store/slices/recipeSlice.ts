import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { Recipe } from '../../types';
import { AYURVEDIC_RECIPES_CATALOG } from '../../data/ayurvedicRecipesData';

interface RecipeState {
  recipes: Recipe[];
  selectedRecipe: Recipe | null;
  searchQuery: string;
  loading: boolean;
}

const initialState: RecipeState = {
  recipes: AYURVEDIC_RECIPES_CATALOG,
  selectedRecipe: null,
  searchQuery: '',
  loading: false,
};

const recipeSlice = createSlice({
  name: 'recipes',
  initialState,
  reducers: {
    setRecipes: (state, action: PayloadAction<Recipe[]>) => {
      state.recipes = action.payload;
    },
    setSelectedRecipe: (state, action: PayloadAction<Recipe | null>) => {
      state.selectedRecipe = action.payload;
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
  },
});

export const { setRecipes, setSelectedRecipe, setSearchQuery } = recipeSlice.actions;
export default recipeSlice.reducer;
