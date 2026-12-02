import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { Recipe } from '../../types';

interface RecipeState {
  recipes: Recipe[];
  selectedRecipe: Recipe | null;
  searchQuery: string;
  loading: boolean;
}

const initialState: RecipeState = {
  recipes: [
    {
      id: 1,
      title: 'Tridoshic Moong Dal Khichdi',
      description: 'Light, nourishing, and easily digestible dish made with split yellow moong, basmati rice, and medicinal spices.',
      mealType: 'LUNCH',
      suitableDosha: 'TRIDOSHA',
      suitableSeason: 'VARSHA',
      prepTimeMins: 25,
      costPerServingInr: 45.0,
      calories: 320.0,
      proteinGrams: 14.0,
      carbsGrams: 54.0,
      fatGrams: 6.0,
      ironMg: 4.2,
      instructions: '1. Wash equal parts moong dal and rice.\n2. Heat 1 tbsp A2 Ghee, add cumin seeds, hing, and turmeric.\n3. Add dal, rice, 4 cups water, and rock salt.\n4. Pressure cook for 4 whistles and serve warm.',
      suitableDiseaseConditions: 'GERD, IBS, Diabetes, Hypertension',
      suitableWomensHealthStage: 'PCOS, Pregnancy, Menstruation, Menopause, Anemia'
    },
    {
      id: 2,
      title: 'Calcium-Rich Warm Ragi Porridge',
      description: 'Finger millet cooked in milk or water with cardamom and jaggery, ideal for bone density and iron boosting.',
      mealType: 'BREAKFAST',
      suitableDosha: 'VATA',
      suitableSeason: 'HEMANTA',
      prepTimeMins: 15,
      costPerServingInr: 25.0,
      calories: 220.0,
      proteinGrams: 7.0,
      carbsGrams: 42.0,
      fatGrams: 3.5,
      ironMg: 5.8,
      instructions: '1. Mix 3 tbsp ragi flour with water to make a smooth paste.\n2. Boil 1 cup water/milk, slowly pour the ragi paste while stirring constantly.\n3. Cook for 7 mins, sweeten with raw jaggery and cardamom.',
      suitableDiseaseConditions: 'Hypertension, Osteoporosis',
      suitableWomensHealthStage: 'Anemia, PCOS, Pregnancy, Menopause'
    },
    {
      id: 3,
      title: 'CCF Tea (Cumin, Coriander, Fennel)',
      description: 'Ayurvedic digestive elixir that balances all 3 doshas and promotes detox.',
      mealType: 'EVENING_SNACK',
      suitableDosha: 'TRIDOSHA',
      suitableSeason: 'GRISHMA',
      prepTimeMins: 10,
      costPerServingInr: 10.0,
      calories: 15.0,
      proteinGrams: 0.2,
      carbsGrams: 2.0,
      fatGrams: 0.1,
      ironMg: 1.1,
      instructions: '1. Boil 1/2 tsp each of whole cumin, coriander, and fennel seeds in 3 cups water for 5 minutes.\n2. Strain and sip warm.',
      suitableDiseaseConditions: 'GERD, IBS, Thyroid',
      suitableWomensHealthStage: 'PCOS, Menstruation'
    },
    {
      id: 4,
      title: 'Sprouted Moong & Vegetable Cheela with Mint Chutney',
      description: 'High-protein, low glycemic savory pancake made with soaked green gram, ginger, cumin, and grated vegetables.',
      mealType: 'BREAKFAST',
      suitableDosha: 'PITTA_KAPHA',
      suitableSeason: 'VASANTA',
      prepTimeMins: 20,
      costPerServingInr: 35.0,
      calories: 215.0,
      proteinGrams: 11.5,
      carbsGrams: 28.0,
      fatGrams: 4.5,
      ironMg: 3.4,
      instructions: '1. Grind sprouted moong with ginger and green chili into a smooth batter.\n2. Fold in finely chopped bottle gourd or spinach.\n3. Pour on a warm iron tawa with minimal cold-pressed sesame oil or cow ghee.\n4. Cook both sides till golden crisp; serve with fresh mint chutney.',
      suitableDiseaseConditions: 'Diabetes, Obesity, Hypertension, PCOD',
      suitableWomensHealthStage: 'PCOS, Anemia'
    },
    {
      id: 5,
      title: 'Steamed Barley (Jav) Vegetable Upma',
      description: 'Slow-digesting complex carbohydrate upma loaded with beans, carrots, and cumin for sustained morning satiety and blood sugar stabilization.',
      mealType: 'BREAKFAST',
      suitableDosha: 'KAPHA',
      suitableSeason: 'VASANTA',
      prepTimeMins: 20,
      costPerServingInr: 30.0,
      calories: 220.0,
      proteinGrams: 6.5,
      carbsGrams: 38.0,
      fatGrams: 4.0,
      ironMg: 2.9,
      instructions: '1. Dry roast cracked barley (dalia) until aromatic.\n2. Splutter mustard seeds, curry leaves, and cumin in 1 tsp cow ghee.\n3. Add diced vegetables and water (1:2.5 ratio).\n4. Simmer covered until barley absorbs water and turns tender.',
      suitableDiseaseConditions: 'Diabetes, Obesity, Dyslipidemia',
      suitableWomensHealthStage: 'PCOS, Menopause'
    },
    {
      id: 6,
      title: 'Light Bottle Gourd (Lauki) & Yellow Moong Soup',
      description: 'Gentle, tridoshic alkaline dinner soup cooked with peeled tender lauki, split moong dal, ginger, and roasted cumin.',
      mealType: 'DINNER',
      suitableDosha: 'TRIDOSHA',
      suitableSeason: 'VARSHA',
      prepTimeMins: 18,
      costPerServingInr: 25.0,
      calories: 145.0,
      proteinGrams: 8.0,
      carbsGrams: 22.0,
      fatGrams: 2.0,
      ironMg: 2.2,
      instructions: '1. Steam diced bottle gourd and washed moong dal together with turmeric and rock salt.\n2. Blend into a silky broth.\n3. Temper with 1/2 tsp cow ghee, roasted jeera, and fresh cilantro.\n4. Sip warm for effortless evening digestion.',
      suitableDiseaseConditions: 'GERD, Hypertension, CKD, Diabetes',
      suitableWomensHealthStage: 'Postpartum, Menstruation'
    },
    {
      id: 7,
      title: 'Roasted Phool Makhana with Turmeric & Pink Salt',
      description: 'Crisp roasted lotus foxnuts tossed with golden haldi and rock salt—calcium-dense, kidney-friendly, and naturally low in sodium.',
      mealType: 'EVENING_SNACK',
      suitableDosha: 'VATA_PITTA',
      suitableSeason: 'HEMANTA',
      prepTimeMins: 10,
      costPerServingInr: 35.0,
      calories: 125.0,
      proteinGrams: 4.2,
      carbsGrams: 22.0,
      fatGrams: 1.8,
      ironMg: 1.8,
      instructions: '1. Heat a heavy-bottom pan on low flame.\n2. Add makhana and dry roast until crunchy.\n3. Sprinkle a pinch of turmeric powder, roasted jeera powder, and sendha namak.\n4. Cool and enjoy as a wholesome evening fuel.',
      suitableDiseaseConditions: 'Hypertension, Diabetes, Osteoporosis, Kidney Disease',
      suitableWomensHealthStage: 'Pregnancy, Menopause'
    },
    {
      id: 8,
      title: 'Jowar (Sorghum) Bhakri with Sprouted Moong Usal',
      description: 'Gluten-free traditional sorghum flatbread paired with warm, fiber-rich sprouted green gram stew seasoned with curry leaves and mustard.',
      mealType: 'LUNCH',
      suitableDosha: 'PITTA_KAPHA',
      suitableSeason: 'GRISHMA',
      prepTimeMins: 30,
      costPerServingInr: 40.0,
      calories: 360.0,
      proteinGrams: 15.0,
      carbsGrams: 58.0,
      fatGrams: 5.5,
      ironMg: 4.8,
      instructions: '1. Knead jowar flour with warm water into soft dough; pat out thin round bhakris and cook on a clay tawa.\n2. In a pan, temper mustard, hing, and turmeric; add par-boiled sprouted moong with ginger paste.\n3. Cook until tender and serve hot with fresh coriander.',
      suitableDiseaseConditions: 'Diabetes, Obesity, Hypertension, Celiac',
      suitableWomensHealthStage: 'PCOS, Anemia'
    },
    {
      id: 9,
      title: 'Warm Spiced A2 Golden Turmeric Milk with Soaked Walnuts',
      description: 'Rejuvenating Ojas-building bedtime restorative with active curcumin, green cardamom, and memory-nourishing soaked walnuts.',
      mealType: 'EVENING_SNACK',
      suitableDosha: 'VATA_PITTA',
      suitableSeason: 'SHISHIRA',
      prepTimeMins: 8,
      costPerServingInr: 40.0,
      calories: 160.0,
      proteinGrams: 6.8,
      carbsGrams: 12.0,
      fatGrams: 7.5,
      ironMg: 1.4,
      instructions: '1. Simmer 1 cup A2 milk with 1/4 tsp pure turmeric and crushed cardamom for 4 minutes.\n2. Pour warm into a cup; sweeten lightly if desired.\n3. Pair with 2 peeled soaked walnuts for evening peace and tissue repair.',
      suitableDiseaseConditions: 'Joint Pain, Insomnia, Weak Immunity',
      suitableWomensHealthStage: 'Postpartum, Menopause'
    },
    {
      id: 10,
      title: 'Fresh Amla (Indian Gooseberry) & Mint Detox Infusion',
      description: 'Vitamin C-packed morning revitalizer that boosts Agni, purifies blood, and aids natural iron assimilation.',
      mealType: 'BREAKFAST',
      suitableDosha: 'TRIDOSHA',
      suitableSeason: 'SHARAD',
      prepTimeMins: 10,
      costPerServingInr: 15.0,
      calories: 35.0,
      proteinGrams: 0.8,
      carbsGrams: 7.5,
      fatGrams: 0.2,
      ironMg: 1.6,
      instructions: '1. Deseed 1 fresh Indian gooseberry (amla).\n2. Blend with fresh mint leaves and 1 glass lukewarm water.\n3. Strain and add a pinch of roasted cumin and pink salt. Drink freshly made.',
      suitableDiseaseConditions: 'Anemia, Fatty Liver, Acidity, Diabetes',
      suitableWomensHealthStage: 'Anemia, PCOS'
    }
  ],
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
