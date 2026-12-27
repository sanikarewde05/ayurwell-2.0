package com.ayurwell.config;

import com.ayurwell.entity.*;
import com.ayurwell.enums.DoshaType;
import com.ayurwell.enums.MealType;
import com.ayurwell.enums.RituSeason;
import com.ayurwell.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalTime;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final UserProfileRepository userProfileRepository;
    private final FoodItemRepository foodItemRepository;
    private final RawFoodCompositionRepository rawFoodRepository;
    private final AyurvedicFoodProfileRepository ayurvedicProfileRepository;
    private final ViruddhaCombinationRepository viruddhaCombinationRepository;
    private final RecipeRepository recipeRepository;
    private final ReminderRepository reminderRepository;
    private final DoshaAssessmentRepository doshaAssessmentRepository;
    private final MealPlanRepository mealPlanRepository;
    private final PasswordEncoder passwordEncoder;
    private final JdbcTemplate jdbcTemplate;

    public DataInitializer(UserRepository userRepository,
                           UserProfileRepository userProfileRepository,
                           FoodItemRepository foodItemRepository,
                           RawFoodCompositionRepository rawFoodRepository,
                           AyurvedicFoodProfileRepository ayurvedicProfileRepository,
                           ViruddhaCombinationRepository viruddhaCombinationRepository,
                           RecipeRepository recipeRepository,
                           ReminderRepository reminderRepository,
                           DoshaAssessmentRepository doshaAssessmentRepository,
                           MealPlanRepository mealPlanRepository,
                           PasswordEncoder passwordEncoder,
                           JdbcTemplate jdbcTemplate) {
        this.userRepository = userRepository;
        this.userProfileRepository = userProfileRepository;
        this.foodItemRepository = foodItemRepository;
        this.rawFoodRepository = rawFoodRepository;
        this.ayurvedicProfileRepository = ayurvedicProfileRepository;
        this.viruddhaCombinationRepository = viruddhaCombinationRepository;
        this.recipeRepository = recipeRepository;
        this.reminderRepository = reminderRepository;
        this.doshaAssessmentRepository = doshaAssessmentRepository;
        this.mealPlanRepository = mealPlanRepository;
        this.passwordEncoder = passwordEncoder;
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void run(String... args) throws Exception {
        relaxLegacyMealTypeCheckConstraints();

        if (foodItemRepository.count() == 0) {
            seedFoodItems();
            seedViruddhaCombinations();
            seedRecipes();
        }

        seedNormalizedIfctDatasetIdempotent();
        syncUpdatedCuratedRecipesIdempotent();

        if (!userRepository.existsByEmail("demo@ayurwell.com")) {
            seedDemoUser();
        }
    }

    private void syncUpdatedCuratedRecipesIdempotent() {
        updateCuratedRecipeIdempotent(
                "LOWER(title) LIKE 'soaked methi%'",
                "LOWER(recipe_title) LIKE 'soaked methi%'",
                "Soaked Methi Seeds with Warm Water",
                "Overnight-soaked whole methi (fenugreek) seeds chewed thoroughly and taken with lukewarm clean drinking water.",
                "1 teaspoon (~3.7 g) whole methi seeds + 1 glass clean drinking water",
                12.0, 0.9, 2.2, 0.2, 0.9, 1.2, 6.5, 2.0,
                "1 tsp (~3.7 g) whole methi seeds, 1 glass of clean drinking water",
                "Traditionally used in Ayurveda, methi seeds are valued for their warming properties and digestive support. They contain soluble fibre that may support digestion and healthy blood glucose levels. Some studies suggest potential benefits for blood sugar and cholesterol management, although further research is needed.",
                "Rasa: Tikta (Bitter) | Virya: Ushna (Warm) | Vipaka: Katu | Dosha: Vata-Kapha Balancing",
                "1. Rinse 1 teaspoon of whole methi seeds and soak them in one glass of clean drinking water overnight.\n"
                        + "2. In the morning, gently warm the soaking water until lukewarm. Do not boil it.\n"
                        + "3. Chew the softened seeds thoroughly and drink the lukewarm soaking water.",
                "Type 2 Diabetes \u2013 potential dietary support, not treatment; PCOS \u2013 limited evidence for specific benefits; High Cholesterol \u2013 preliminary evidence suggests potential benefits; Obesity \u2013 may be included in a balanced diet but is not a weight-loss treatment.",
                "PCOS \u2013 limited evidence; Menopause \u2013 insufficient evidence for specific benefits.",
                5
        );

        updateCuratedRecipeIdempotent(
                "(LOWER(title) LIKE '%black raisins%peeled almonds%' OR LOWER(title) LIKE '%munakka%almonds%')",
                "(LOWER(recipe_title) LIKE '%black raisins%peeled almonds%' OR LOWER(recipe_title) LIKE '%munakka%almonds%')",
                "Overnight Soaked Black Raisins with Peeled Almonds",
                "Overnight soaked black raisins (~10 g) paired with whole almonds (~5 g) prepared in clean drinking water.",
                "6 black raisins (~10 g) + 4 whole almonds (~5 g)",
                60.0, 1.4, 8.8, 2.6, 1.0, 0.4, 18.0, 3.0,
                "6 black raisins (Munakka) \u2013 approximately 10 g, 4 whole almonds (Vatama) \u2013 approximately 5 g, Clean drinking water",
                "Traditionally used in Ayurveda, Draksha (raisins) is valued for its nourishing and cooling properties. Almonds provide healthy fats, plant-based protein and vitamin E. Together, they offer energy and some dietary fibre as part of a balanced diet.",
                "Rasa: Madhura (Sweet) | Virya: Shita (Cooling) | Vipaka: Madhura | Dosha: Traditional Cooling & Nourishing Snack",
                "1. Wash 6 black raisins (Munakka) and 4 whole almonds separately using clean drinking water.\n"
                        + "2. Soak both separately in clean drinking water overnight.\n"
                        + "3. In the morning, peel the almond skins if preferred.\n"
                        + "4. Consume the softened raisins and almonds slowly. Drinking the raisin-soaking water is optional.",
                "Anaemia \u2013 Provides a small amount of dietary iron but is not an anaemia treatment; GERD \u2013 Individual tolerance varies; avoid if it triggers symptoms; Hypertension \u2013 Can fit into a balanced diet; Constipation \u2013 Provides a small amount of dietary fibre.",
                "Anaemia \u2013 General nutritional support only; Pregnancy \u2013 Can be consumed as ordinary food if tolerated and there are no allergies; Menstruation \u2013 General nutritional snack; no proven specific menstrual benefit.",
                5
        );

        double[] amlaMacros = computeWeightedIfctMacros(
                new String[]{"IFCT-D004", "IFCT-C004", "IFCT-H001"},
                new double[][]{
                        {35.0, 44.0, 0.9, 10.1, 0.6, 4.3, 1.2, 25.0, 6.0},
                        {2.0, 44.0, 3.3, 4.9, 0.6, 5.9, 8.6, 200.0, 114.0},
                        {0.5, 375.0, 17.8, 44.2, 22.3, 10.5, 66.4, 931.0, 10.0}
                }
        );
        updateCuratedRecipeIdempotent(
                "LOWER(title) LIKE '%amla%mint%'",
                "LOWER(recipe_title) LIKE '%amla%mint%'",
                "Fresh Amla & Mint Infusion",
                "Freshly blended Indian gooseberry (Amla ~35 g) with fresh mint leaves, a pinch of roasted cumin powder, and clean drinking water.",
                "1 medium amla (~35 g) + 5\u20136 mint leaves (~2 g) + 1 pinch roasted cumin (~0.5 g)",
                amlaMacros[0], amlaMacros[1], amlaMacros[2], amlaMacros[3],
                amlaMacros[4], amlaMacros[5], amlaMacros[6], amlaMacros[7],
                "1 medium fresh Indian gooseberry (Amla/Amalaki) approximately 35 g, 5\u20136 fresh mint leaves (Pudina), 1 pinch roasted cumin powder (Jeera), 1 glass clean drinking water",
                "Fresh Amla (Amalaki) is traditionally valued in Ayurveda for its cooling and rejuvenating properties. It is naturally rich in Vitamin C, which supports immune function and helps the body absorb non-haem iron from plant-based foods. Mint provides freshness, while roasted cumin adds flavour and is traditionally used in digestive preparations.",
                "Rasa: Pancharasa | Virya: Shita (Cooling) | Vipaka: Madhura | Dosha: Traditional Cooling Preparation",
                "1. Wash one medium fresh amla thoroughly and remove its seed.\n"
                        + "2. Add the deseeded amla, 5\u20136 fresh mint leaves and one glass of clean drinking water to a blender.\n"
                        + "3. Blend until smooth.\n"
                        + "4. Strain if preferred and add a small pinch of roasted cumin powder (note: keeping the pulp preserves more dietary fibre than straining).\n"
                        + "5. Serve fresh. Avoid using boiling water.",
                "Anaemia \u2013 Vitamin C supports the absorption of non-haem iron from plant-based foods; Diabetes \u2013 Can be included in a balanced diet but is not a diabetes treatment; High Cholesterol \u2013 Preliminary research exists on amla supplements, but benefits from this drink are not established; Fatty Liver \u2013 Insufficient evidence to claim a treatment benefit.",
                "Anaemia \u2013 Supports dietary iron absorption; PCOS \u2013 Can be included in a balanced diet; specific benefits are not established.",
                10
        );

        double[] coconutSabjaMacros = computeWeightedIfctMacros(
                new String[]{"IFCT-D011", "IFCT-G005"},
                new double[][]{
                        {250.0, 18.0, 0.3, 4.2, 0.0, 0.0, 0.1, 24.0, 3.0},
                        {4.0, 442.0, 14.8, 42.0, 5.5, 38.0, 15.0, 620.0, 30.0}
                }
        );
        updateCuratedRecipeIdempotent(
                "LOWER(title) LIKE '%tender coconut water%sabja%'",
                "LOWER(recipe_title) LIKE '%tender coconut water%sabja%'",
                "Tender Coconut Water with Soaked Sabja Seeds",
                "Tender coconut water is traditionally valued for its refreshing and cooling properties. It contains natural electrolytes, including potassium, which support normal fluid balance. Sabja seeds provide dietary fibre and form a gel-like texture when soaked, making this a refreshing hydration drink.",
                "250 ml tender coconut water + 1 tsp sabja seeds (~4 g) + 3 tbsp water",
                coconutSabjaMacros[0], coconutSabjaMacros[1], coconutSabjaMacros[2], coconutSabjaMacros[3],
                coconutSabjaMacros[4], coconutSabjaMacros[5], coconutSabjaMacros[6], coconutSabjaMacros[7],
                "250 ml fresh tender coconut water, 1 teaspoon sabja (sweet basil) seeds \u2013 approximately 4 g, 3 tablespoons clean drinking water for soaking",
                "Tender coconut water is traditionally valued for its refreshing and cooling properties. It contains natural electrolytes, including potassium, which support normal fluid balance. Sabja seeds provide dietary fibre and form a gel-like texture when soaked, making this a refreshing hydration drink.",
                "Rasa: Madhura | Virya: Shita (Cooling) | Vipaka: Madhura | Dosha: Traditional Cooling Preparation",
                "1. Add 1 teaspoon (approximately 4 g) sabja seeds to 3 tablespoons of clean drinking water.\n"
                        + "2. Soak for approximately 10\u201315 minutes until the seeds are fully swollen and gel-coated.\n"
                        + "3. Pour 250 ml fresh tender coconut water into a clean glass.\n"
                        + "4. Add the fully bloomed sabja seeds.\n"
                        + "5. Stir gently and serve fresh. (Important: Sabja seeds must be completely soaked before consumption. Do not add dry seeds directly to the drink.)",
                "GERD \u2013 Individual tolerance varies; this drink is not a treatment; Hypertension \u2013 Can fit into a balanced diet but is not a blood-pressure treatment; Constipation \u2013 Provides some dietary fibre but is not a constipation treatment.",
                "Pregnancy \u2013 Can be consumed as an ordinary beverage if tolerated; Menopause \u2013 General hydration support; Menstruation \u2013 General hydration support.",
                8
        );

        double[] jeeraAjwainWalnutMacros = computeWeightedIfctMacros(
                new String[]{"IFCT-G006", "IFCT-H001", "IFCT-H008"},
                new double[][]{
                        {4.0, 671.0, 14.9, 10.1, 64.3, 5.4, 2.9, 98.0, 98.0, 1.0, 1.0},
                        {1.0, 375.0, 17.8, 44.2, 22.3, 10.5, 66.4, 931.0, 10.0, 0.1, 0.0},
                        {0.5, 357.0, 15.9, 24.5, 21.1, 20.6, 12.5, 1420.0, 0.0, 0.1, 0.0}
                }
        );
        updateCuratedRecipeIdempotent(
                "LOWER(title) LIKE '%jeera-ajwain%walnut%'",
                "LOWER(recipe_title) LIKE '%jeera-ajwain%walnut%'",
                "Jeera-Ajwain Digestive Warm Elixir with 2 Soaked Walnuts",
                "Traditional warm infusion of \u00bd tsp cumin (Jeera) and \u00bc tsp ajwain seeds simmered in 250 ml clean drinking water and strained, served alongside 2 overnight-soaked walnut halves (~4 g).",
                "250 ml strained jeera-ajwain warm infusion + 2 soaked walnut halves (~4 g)",
                jeeraAjwainWalnutMacros[0], jeeraAjwainWalnutMacros[1], jeeraAjwainWalnutMacros[2], jeeraAjwainWalnutMacros[3],
                jeeraAjwainWalnutMacros[4], jeeraAjwainWalnutMacros[5], jeeraAjwainWalnutMacros[6], jeeraAjwainWalnutMacros[7],
                "Cumin seeds (Jeera): \u00bd teaspoon (approximately 1 g), Ajwain (Carom seeds): \u00bc teaspoon (approximately 0.5 g), Walnut halves (Akhrot): 2 halves (approximately 4 g), Clean drinking water: 250 ml",
                "Traditionally used in Ayurveda, cumin (Jeera) and ajwain are valued for their warming properties and digestive support. Walnuts provide plant-based omega-3 fatty acids (ALA), healthy fats and antioxidants, contributing to a balanced diet. This combination can be enjoyed as a light traditional digestive beverage with a nutritious serving of walnuts.",
                "Rasa: Katu (infusion) / Madhura (walnuts) | Virya: Ushna (Warming) | Dosha: Traditional Warming Digestive Beverage",
                "1. Take 2 walnut halves and soak them overnight in clean drinking water.\n"
                        + "2. In the morning, drain the soaked walnuts.\n"
                        + "3. Add \u00bd teaspoon cumin seeds and \u00bc teaspoon ajwain seeds to 250 ml clean drinking water.\n"
                        + "4. Simmer gently for approximately 4 minutes.\n"
                        + "5. Strain the warm infusion into a cup.\n"
                        + "6. Eat the soaked walnuts alongside the warm drink.",
                "Thyroid \u2013 General nutritional support only; no proven thyroid benefit; Bloating \u2013 Traditionally used digestive spices; individual tolerance varies; IBS \u2013 Individual tolerance varies; spices may trigger symptoms in some people; Hypertension \u2013 Unsalted walnuts can fit into a balanced diet but are not a blood-pressure treatment.",
                "PCOS \u2013 Walnuts provide healthy fats; specific benefits from this serving are not established; Menopause \u2013 General nutritional support; Postpartum \u2013 Can be included in a balanced diet if tolerated and there is no walnut allergy.",
                8
        );

        double[] pomegranateCuminMacros = computeWeightedIfctMacros(
                new String[]{"IFCT-D001", "IFCT-H001", "IFCT-C004"},
                new double[][]{
                        {100.0, 83.0, 1.7, 18.7, 1.2, 4.0, 0.3, 10.0, 38.0},
                        {0.5, 375.0, 17.8, 44.2, 22.3, 10.5, 66.4, 931.0, 10.0},
                        {0.5, 44.0, 3.3, 4.9, 0.6, 5.9, 8.6, 200.0, 114.0}
                }
        );
        updateCuratedRecipeIdempotent(
                "LOWER(title) LIKE '%pomegranate%cumin%'",
                "LOWER(recipe_title) LIKE '%pomegranate%cumin%'",
                "Pomegranate (Dadima) Pearls with Roasted Cumin",
                "Fresh edible ruby pomegranate arils (100 g) lightly seasoned with \u00bc teaspoon (~0.5 g) freshly roasted cumin powder and garnished with 1 fresh mint leaf.",
                "100 g fresh pomegranate arils + \u00bc tsp (~0.5 g) roasted cumin + 1 mint leaf",
                pomegranateCuminMacros[0], pomegranateCuminMacros[1], pomegranateCuminMacros[2], pomegranateCuminMacros[3],
                pomegranateCuminMacros[4], pomegranateCuminMacros[5], pomegranateCuminMacros[6], pomegranateCuminMacros[7],
                "Fresh pomegranate arils (Dadima): 100 g, Roasted cumin powder (Jeera): \u00bc teaspoon (approximately 0.5 g), Fresh mint leaf (Pudina): 1 leaf",
                "Traditionally known as Dadima in Ayurveda, pomegranate is valued for its nourishing properties and is associated with Rakta Dhatu (blood tissue) in Ayurvedic literature. It contains natural antioxidants, polyphenols and dietary fibre. Roasted cumin adds flavour and is traditionally used in digestive preparations. Pomegranate can contribute to a balanced, heart-conscious diet.",
                "Rasa: Kashaya/Madhura | Virya: Shita (Cooling) | Vipaka: Madhura | Dosha: Tridosha Nourishing Snack",
                "1. Wash the pomegranate thoroughly.\n"
                        + "2. Remove the seeds and collect approximately 100 g of fresh ruby-red arils in a clean ceramic bowl.\n"
                        + "3. Dry-roast cumin seeds briefly on low heat until aromatic.\n"
                        + "4. Allow the roasted cumin to cool and crush it into a coarse powder.\n"
                        + "5. Sprinkle \u00bc teaspoon roasted cumin powder over the pomegranate arils.\n"
                        + "6. Add one fresh mint leaf and consume slowly.",
                "Anaemia \u2013 Provides some nutrients but is not an iron-deficiency treatment; GERD \u2013 Individual tolerance varies; pomegranate may trigger acidity in some people; Hypertension \u2013 Can fit into a heart-conscious balanced diet but is not a blood-pressure treatment; Heart Wellness \u2013 Provides antioxidants and polyphenols; no guaranteed cardiovascular benefit.",
                "Anaemia \u2013 General nutritional support, not an iron treatment; Pregnancy \u2013 Suitable as washed, fresh fruit if tolerated; Menstruation \u2013 Provides fibre and antioxidants as part of a balanced diet.",
                10
        );

        double[] tulsiGingerPumpkinMacros = computeWeightedIfctMacros(
                new String[]{"IFCT-G007", "IFCT-C006", "IFCT-H005"},
                new double[][]{
                        {10.0, 574.0, 29.8, 14.7, 49.0, 6.5, 8.1, 52.0, 57.0, 1.0, 1.0},
                        {3.0, 23.0, 3.2, 2.7, 0.6, 1.6, 3.2, 177.0, 68.0, 0.1, 0.0},
                        {5.0, 67.0, 2.3, 12.3, 0.9, 2.4, 3.5, 20.0, 11.0, 0.1, 0.0}
                }
        );
        updateCuratedRecipeIdempotent(
                "LOWER(title) LIKE '%tulsi-ginger%pumpkin%'",
                "LOWER(recipe_title) LIKE '%tulsi-ginger%pumpkin%'",
                "Tulsi-Ginger Morning Herbal Infusion with Pumpkin Seeds",
                "A warming herbal infusion prepared with fresh Tulsi leaves and ginger, served alongside lightly toasted pumpkin seeds. This combination provides hydration, plant-based protein, healthy fats and minerals.",
                "220 ml strained tulsi-ginger warm infusion + 10 g unsalted pumpkin seeds (~1 tbsp)",
                tulsiGingerPumpkinMacros[0], tulsiGingerPumpkinMacros[1], tulsiGingerPumpkinMacros[2], tulsiGingerPumpkinMacros[3],
                tulsiGingerPumpkinMacros[4], tulsiGingerPumpkinMacros[5], tulsiGingerPumpkinMacros[6], tulsiGingerPumpkinMacros[7],
                "Fresh Tulsi leaves \u2013 6\u20138 leaves, Fresh ginger \u2013 \u00bd inch, Water \u2013 220 ml, Unsalted pumpkin seeds \u2013 10 g (approximately 1 tablespoon)",
                "Traditionally used in Ayurveda, Tulsi (Holy Basil) is valued for its warming and wellness-supporting properties. Ginger is traditionally used to support digestion and adds a warming flavour. Pumpkin seeds provide plant-based protein, healthy fats, zinc and other minerals that contribute to normal immune function and overall nutritional health.",
                "Rasa: Katu/Tikta (infusion) | Virya: Ushna (Warming) | Dosha: Traditional Warming Herbal Preparation",
                "1. Wash and lightly crush 6\u20138 fresh Tulsi leaves and \u00bd inch of ginger.\n"
                        + "2. Add them to 220 ml water and simmer gently for 5 minutes.\n"
                        + "3. Strain the infusion and serve warm.\n"
                        + "4. Lightly toast 10 g of unsalted pumpkin seeds and serve them alongside the infusion.",
                "Thyroid \u2013 Pumpkin seeds provide some zinc, but this recipe does not treat thyroid disorders; Obesity \u2013 Can fit into a balanced diet when consumed in a controlled portion; PCOS \u2013 Provides plant-based protein and healthy fats (no direct PCOS treatment claim); Immunity \u2013 Contains nutrients that contribute to normal immune function.",
                "PCOS \u2013 General nutritional support through protein and healthy fats; Menopause \u2013 Provides plant-based protein, healthy fats and minerals as part of a balanced diet.",
                10
        );

        double[] barleyUpmaMacros = computeWeightedIfctMacros(
                new String[]{"IFCT-A008", "IFCT-C005", "IFCT-C015", "IFCT-C007", "IFCT-H005", "IFCT-H009", "IFCT-F001"},
                new double[][]{
                        {50.0, 354.0, 12.5, 73.5, 2.3, 17.3, 3.6, 33.0, 19.0},
                        {60.0, 15.0, 0.6, 3.4, 0.1, 0.6, 0.2, 26.0, 6.0},
                        {30.0, 48.0, 0.9, 10.6, 0.2, 4.4, 1.0, 34.0, 19.0},
                        {2.0, 64.0, 7.4, 4.5, 1.1, 16.8, 0.9, 659.0, 93.0},
                        {3.0, 67.0, 2.3, 12.3, 0.9, 2.4, 3.5, 20.0, 11.0},
                        {1.5, 510.0, 19.5, 16.8, 40.2, 14.1, 13.5, 402.0, 162.0},
                        {2.5, 899.0, 0.0, 0.0, 99.5, 0.0, 0.0, 2.0, 0.0}
                }
        );
        updateCuratedRecipeIdempotent(
                "LOWER(title) LIKE '%barley%vegetable upma%'",
                "LOWER(recipe_title) LIKE '%barley%vegetable upma%'",
                "Steamed Barley (Jav) Vegetable Upma",
                "Roasted pearled barley cooked with bottle gourd, carrots, curry leaves, mustard seeds and fresh ginger for a fibre-rich, nutritious breakfast.",
                "1 medium bowl (~200 g cooked: 50 g dry barley + 90 g vegetables + spices + optional \u00bd tsp ghee)",
                barleyUpmaMacros[0], barleyUpmaMacros[1], barleyUpmaMacros[2], barleyUpmaMacros[3],
                barleyUpmaMacros[4], barleyUpmaMacros[5], barleyUpmaMacros[6], barleyUpmaMacros[7],
                "Pearled barley (Jav) \u2013 50 g, Bottle gourd \u2013 60 g, Carrots \u2013 30 g, Curry leaves \u2013 2 g, Fresh ginger \u2013 3 g, Mustard seeds \u2013 1.5 g, A2 cow ghee (optional) \u2013 2.5 g (\u00bd tsp), Rock salt (limited quantity) \u2013 ~1.5 g, Water \u2013 125 ml",
                "Pearled barley provides beta-glucan soluble fibre, which supports healthy cholesterol levels and may help moderate post-meal blood glucose. Bottle gourd and carrots contribute dietary fibre and micronutrients.",
                "Rasa: Kashaya/Madhura | Virya: Shita (Cooling) | Contains Gluten | Sodium & Ghee Adjustable",
                "1. Dry roast cracked pearled barley until lightly aromatic.\n"
                        + "2. Heat a measured quantity of ghee and temper mustard seeds, curry leaves and grated ginger.\n"
                        + "3. Add finely chopped bottle gourd and carrots.\n"
                        + "4. Add roasted barley, water and a limited quantity of rock salt.\n"
                        + "5. Cover and cook until the barley becomes tender.\n"
                        + "6. Serve warm.",
                "Diabetes (with carbohydrate and portion monitoring); Obesity (as part of a calorie-controlled diet); High Cholesterol; Hypertension (with restricted sodium)",
                "PCOS \u2013 Balanced whole-grain meal option (does not independently treat hormonal imbalance or PCOS); Menopause \u2013 Fibre-rich balanced breakfast.",
                23
        );

        double[] ragiPorridgeMacros = computeWeightedIfctMacros(
                new String[]{"IFCT-A005", "IFCT-G002", "IFCT-H010", "IFCT-E006", "IFCT-F001"},
                new double[][]{
                        {30.0, 336.0, 7.3, 72.0, 1.3, 11.5, 3.9, 344.0, 18.3},
                        {10.0, 579.0, 21.2, 21.6, 49.9, 12.5, 3.7, 269.0, 44.0},
                        {0.5, 311.0, 10.8, 68.5, 6.7, 28.0, 14.0, 383.0, 0.0},
                        {240.0, 15.0, 0.6, 0.6, 1.2, 0.2, 0.3, 187.5, 0.0},
                        {2.5, 899.0, 0.0, 0.0, 99.5, 0.0, 0.0, 2.0, 0.0}
                }
        );
        updateCuratedRecipeIdempotent(
                "LOWER(title) LIKE '%warm ragi%porridge%'",
                "LOWER(recipe_title) LIKE '%warm ragi%porridge%'",
                "Calcium-Rich Warm Ragi (Finger Millet) Porridge",
                "Freshly prepared sprouted finger millet cooked gently with water or unsweetened fortified almond milk, aromatic green cardamom and soaked almonds.",
                "1 warm bowl: 30 g sprouted ragi + 240 ml unsweetened fortified almond milk (or water) + 10 g soaked almonds + optional \u00bd tsp ghee | Magnesium: 92.4 mg, Vitamin D: 2.5 \u00b5g",
                ragiPorridgeMacros[0], ragiPorridgeMacros[1], ragiPorridgeMacros[2], ragiPorridgeMacros[3],
                ragiPorridgeMacros[4], ragiPorridgeMacros[5], ragiPorridgeMacros[6], ragiPorridgeMacros[7],
                "Sprouted Ragi Flour \u2013 30 g (3 tablespoons), Water or unsweetened fortified almond milk \u2013 240 ml (+ 60 ml water for slurry), Soaked and peeled almonds \u2013 10 g, Green Cardamom \u2013 0.5 g, Optional small quantity of A2 ghee \u2013 2.5 g (\u00bd tsp)",
                "Ragi naturally provides calcium and dietary fibre, while almonds contribute healthy fats, magnesium and additional nutrients. Warm preparation and aromatic cardamom complement traditional Vata-friendly dietary principles.",
                "Rasa: Madhura/Kashaya | Virya: Shita (Cooling, served warm) | Dosha: Vata-Friendly Breakfast",
                "1. Whisk 3 tablespoons of sprouted ragi flour in \u00bc cup water to create a lump-free slurry.\n"
                        + "2. Bring 1 cup of water or unsweetened fortified almond milk to a gentle boil with crushed green cardamom.\n"
                        + "3. Slowly add the ragi slurry while continuously whisking.\n"
                        + "4. Cook for 6\u20137 minutes on low heat until smooth, glossy and fully cooked.\n"
                        + "5. Top with sliced soaked and peeled almonds.\n"
                        + "6. Serve warm.",
                "Hypertension; Anemia (as a supplementary source of nutrients); Bone Health; Diabetes (with portion and carbohydrate monitoring)",
                "Pregnancy \u2013 Balanced breakfast option (does not treat pregnancy deficiencies); Menopause \u2013 Calcium & magnesium dietary support; Anemia \u2013 Supplementary iron source; PCOS \u2013 Portion-monitored whole-grain breakfast.",
                15
        );

        double[] moongCheelaMacros = computeWeightedIfctMacros(
                new String[]{"IFCT-B001", "IFCT-C002", "IFCT-H001", "IFCT-H005", "IFCT-C004", "IFCT-C003", "IFCT-D012", "IFCT-F001"},
                new double[][]{
                        {60.0, 348.0, 24.5, 59.9, 1.2, 8.2, 3.9, 75.0, 140.0},
                        {50.0, 26.0, 2.0, 2.9, 0.7, 2.5, 1.1, 73.0, 142.0},
                        {1.0, 375.0, 17.8, 44.2, 22.3, 10.5, 66.4, 931.0, 10.0},
                        {3.0, 67.0, 2.3, 12.3, 0.9, 2.4, 3.5, 20.0, 11.0},
                        {10.0, 44.0, 3.3, 4.9, 0.6, 5.9, 8.6, 200.0, 114.0},
                        {15.0, 31.0, 3.3, 3.7, 0.6, 4.4, 1.4, 91.0, 95.0},
                        {5.0, 22.0, 0.4, 6.9, 0.2, 0.3, 0.1, 6.0, 20.0},
                        {4.0, 899.0, 0.0, 0.0, 99.5, 0.0, 0.0, 2.0, 0.0}
                }
        );
        updateCuratedRecipeIdempotent(
                "LOWER(title) LIKE '%moong dal%spinach cheela%'",
                "LOWER(recipe_title) LIKE '%moong dal%spinach cheela%'",
                "Yellow Moong Dal & Spinach Cheela with Mint Chutney",
                "Savory golden crepes prepared from soaked yellow moong dal batter, fresh spinach, ginger and cumin, served with refreshing coriander-mint chutney.",
                "2 medium cheelas (from 60 g dry moong dal + 50 g spinach + 4 g ghee) + 2 tbsp coriander-mint chutney | Magnesium: 172.4 mg, Vitamin C: 39.6 mg",
                moongCheelaMacros[0], moongCheelaMacros[1], moongCheelaMacros[2], moongCheelaMacros[3],
                moongCheelaMacros[4], moongCheelaMacros[5], moongCheelaMacros[6], moongCheelaMacros[7],
                "Yellow Moong Dal \u2013 60 g, Fresh Spinach (Palak) \u2013 50 g, Cumin Seeds (Jeera) \u2013 1 g, Fresh Ginger \u2013 3 g, Fresh Mint Leaves \u2013 10 g, Fresh Coriander Leaves \u2013 15 g, Lemon Juice (optional) \u2013 5 ml, Water \u2013 ~105 ml, Pink Salt (limited quantity) \u2013 ~1.5 g, Measured Ghee \u2013 4 g",
                "Yellow moong dal provides plant-based protein and dietary fibre. Spinach contributes folate, non-heme iron and other micronutrients. Fresh lemon juice provides vitamin C, which can improve non-heme iron absorption.",
                "Rasa: Kashaya/Tikta | Virya: Shita (Cooling) | Measured Sodium & Ghee | Cook Thoroughly",
                "1. Soak yellow moong dal for approximately 3 hours and drain the water.\n"
                        + "2. Blend the soaked dal with fresh ginger, cumin seeds and water into a smooth, pourable batter.\n"
                        + "3. Fold in finely chopped spinach and a limited quantity of pink salt.\n"
                        + "4. Spread a thin layer of batter on a preheated skillet brushed lightly with ghee.\n"
                        + "5. Cook thoroughly on both sides until golden and fully set.\n"
                        + "6. Prepare coriander-mint chutney using fresh mint, coriander, lemon juice and a little water.\n"
                        + "7. Serve the cheela warm with fresh chutney.",
                "Diabetes (with carbohydrate and portion monitoring); PCOS; Anemia (as a supplementary source of nutrients); Obesity (as part of a calorie-controlled diet); Hypertension (with restricted sodium)",
                "PCOS \u2013 Balanced plant-protein breakfast (not a PCOS treatment); Anemia \u2013 Supplementary non-heme iron & folate source (not an anemia treatment); Pregnancy \u2013 Hygienically prepared meal with thoroughly washed leafy greens.",
                20
        );

        double[] methiOatsIdliMacros = computeWeightedIfctMacros(
                new String[]{
                        "IFCT-A009", "IFCT-C001", "IFCT-E003", "IFCT-H009", "IFCT-C007",
                        "IFCT-F001", "IFCT-B004", "IFCT-C005", "IFCT-H004", "IFCT-H011"
                },
                new double[][]{
                        {40.0, 379.0, 13.5, 68.7, 5.9, 10.4, 4.3, 46.0, 32.0},
                        {20.0, 49.0, 4.4, 6.0, 0.9, 4.9, 6.5, 395.0, 84.0},
                        {40.0, 98.0, 3.5, 4.7, 4.3, 0.0, 0.1, 121.0, 7.0},
                        {1.0, 510.0, 19.5, 16.8, 40.2, 14.1, 13.5, 402.0, 162.0},
                        {1.5, 64.0, 7.4, 4.5, 1.1, 16.8, 0.9, 659.0, 93.0},
                        {3.0, 899.0, 0.0, 0.0, 99.5, 0.0, 0.0, 2.0, 0.0},
                        {20.0, 335.0, 22.3, 62.1, 1.7, 15.0, 5.2, 73.0, 103.0},
                        {50.0, 15.0, 0.6, 3.4, 0.1, 0.6, 0.2, 26.0, 6.0},
                        {0.5, 349.0, 7.8, 69.9, 9.9, 21.1, 41.4, 183.0, 0.0},
                        {1.5, 340.0, 12.5, 50.0, 14.0, 25.0, 20.0, 450.0, 15.0}
                }
        );
        updateCuratedRecipeIdempotent(
                "LOWER(title) LIKE '%methi%oats idli%'",
                "LOWER(recipe_title) LIKE '%methi%oats idli%'",
                "Steamed Methi & Oats Idli with Vegetable Sambar",
                "Soft steamed cakes prepared using roasted rolled oats, fresh fenugreek leaves and plain yogurt, served with mild turmeric and bottle gourd lentil sambar.",
                "Complete meal (3 steamed oats-methi idlis + 1 katori 150 ml vegetable sambar) | Beta-glucan: 1.5 g, Sodium: 432.6 mg (incl. 1 g limited salt)",
                methiOatsIdliMacros[0], methiOatsIdliMacros[1], methiOatsIdliMacros[2], methiOatsIdliMacros[3],
                methiOatsIdliMacros[4], methiOatsIdliMacros[5], methiOatsIdliMacros[6], methiOatsIdliMacros[7],
                "Idli: Rolled Oats \u2013 40 g, Fresh Methi Leaves \u2013 20 g, Plain Unsweetened Yogurt (40 g) or Water, Mustard Seeds \u2013 1 g, Curry Leaves \u2013 1.5 g, Measured Ghee/Oil \u2013 3 g; Sambar: Tur Dal \u2013 20 g, Bottle Gourd \u2013 50 g, Turmeric \u2013 0.5 g, Sambar Spice \u2013 1.5 g, Water \u2013 ~140 ml, Limited Salt \u2013 ~1.0 g",
                "Oats provide beta-glucan soluble fibre, which can support healthy LDL cholesterol levels. Fenugreek leaves contribute dietary fibre, folate and micronutrients, while tur dal provides plant-based protein.",
                "Rasa: Tikta/Kashaya | Virya: Ushna/Sama | Beta-Glucan & Sodium Accounted | Cook Thoroughly",
                "Oats Methi Idli:\n"
                        + "1. Dry roast rolled oats and grind them coarsely.\n"
                        + "2. Saut\u00e9 finely chopped methi leaves with mustard seeds and curry leaves using a small quantity of oil or ghee.\n"
                        + "3. Mix the oats, saut\u00e9ed methi and plain yogurt or water to form a thick batter.\n"
                        + "4. Rest the batter for approximately 15 minutes.\n"
                        + "5. Pour into lightly greased idli moulds and steam for 10\u201312 minutes or until fully cooked.\n\n"
                        + "Vegetable Sambar:\n"
                        + "6. Cook tur dal separately until soft.\n"
                        + "7. Simmer cooked dal with diced bottle gourd, turmeric and sambar spice until vegetables are tender.\n"
                        + "8. Serve hot with vegetable sambar.",
                "Diabetes (with carbohydrate and portion monitoring); High Cholesterol; Obesity (as part of a calorie-controlled diet); PCOS",
                "PCOS (dietary compatibility label, not a medical treatment); Menopause (dietary compatibility label, not a medical treatment).",
                25
        );

        double[] redRicePohaMacros = computeWeightedIfctMacros(
                new String[]{
                        "IFCT-A010", "IFCT-C016", "IFCT-C007", "IFCT-H001", "IFCT-H009",
                        "IFCT-C003", "IFCT-H004", "IFCT-F002", "IFCT-D012"
                },
                new double[][]{
                        {50.0, 350.0, 7.4, 77.3, 1.2, 3.5, 4.5, 9.0, 10.0},
                        {40.0, 81.0, 7.3, 11.9, 0.4, 6.3, 1.5, 25.0, 65.0},
                        {2.0, 64.0, 7.4, 4.5, 1.1, 16.8, 0.9, 659.0, 93.0},
                        {1.0, 375.0, 17.8, 44.2, 22.3, 10.5, 66.4, 931.0, 10.0},
                        {1.0, 510.0, 19.5, 16.8, 40.2, 14.1, 13.5, 402.0, 162.0},
                        {8.0, 31.0, 3.3, 3.7, 0.6, 4.4, 1.4, 91.0, 95.0},
                        {0.5, 349.0, 7.8, 69.9, 9.9, 21.1, 41.4, 183.0, 0.0},
                        {4.5, 884.0, 0.0, 0.0, 100.0, 0.0, 0.0, 0.0, 0.0},
                        {5.0, 22.0, 0.4, 6.9, 0.2, 0.3, 0.1, 6.0, 20.0}
                }
        );
        updateCuratedRecipeIdempotent(
                "LOWER(title) LIKE '%red rice poha%peas%'",
                "LOWER(recipe_title) LIKE '%red rice poha%peas%'",
                "Red Rice Poha with Steamed Peas & Curry Leaves",
                "Light and flavourful flattened red rice tempered with mustard seeds, cumin, green peas and fresh coriander using a measured quantity of cold-pressed oil.",
                "1 generous bowl (~200 g cooked: 50 g red rice flakes + 40 g green peas + 1 tsp oil + ~1 g limited pink salt) | Magnesium: 63.8 mg, Sodium: 399.0 mg",
                redRicePohaMacros[0], redRicePohaMacros[1], redRicePohaMacros[2], redRicePohaMacros[3],
                redRicePohaMacros[4], redRicePohaMacros[5], redRicePohaMacros[6], redRicePohaMacros[7],
                "Red Rice Flakes \u2013 50 g, Green Peas \u2013 40 g, Curry Leaves \u2013 2 g, Cumin Seeds \u2013 1 g, Mustard Seeds \u2013 1 g, Fresh Coriander \u2013 8 g, Turmeric \u2013 0.5 g, Cold-Pressed Oil \u2013 4.5 g, Pink Salt (limited quantity) \u2013 ~1.0 g, Lemon Juice (optional) \u2013 5 ml",
                "Red rice flakes provide carbohydrates for energy, while green peas contribute plant protein, fibre and micronutrients. Curry leaves, cumin and coriander add flavour and complement traditional Ayurvedic meal preparation.",
                "Rasa: Madhura/Kashaya | Virya: Shita (Cooling) | Certified Gluten-Free Only for Celiac | Dairy-Free | Nut-Free",
                "1. Rinse thick red rice poha briefly in a colander until moist and drain well.\n"
                        + "2. Heat 1 teaspoon of measured cold-pressed oil and temper mustard seeds, cumin seeds and curry leaves.\n"
                        + "3. Add steamed green peas and turmeric.\n"
                        + "4. Add the soaked poha and a limited quantity of pink salt.\n"
                        + "5. Toss gently on low heat for approximately 3 minutes until heated through.\n"
                        + "6. Finish with fresh coriander leaves.\n"
                        + "7. Add lemon juice only if tolerated and serve warm.",
                "Celiac Disease (only with certified gluten-free ingredients and cross-contamination controls); GERD (individual tolerance; omit lemon if it triggers symptoms); Hypertension (with restricted sodium); General Wellness",
                "General Wellness; Pregnancy (as part of a balanced diet)",
                15
        );

        double[] missiRotiMacros = computeWeightedIfctMacros(
                new String[]{
                        "IFCT-B006", "IFCT-C005", "IFCT-H008", "IFCT-C003",
                        "IFCT-H004", "IFCT-F001", "IFCT-C004", "IFCT-D012"
                },
                new double[][]{
                        {60.0, 329.0, 21.6, 46.7, 5.3, 15.2, 6.1, 46.0, 182.0},
                        {60.0, 15.0, 0.6, 3.4, 0.1, 0.6, 0.2, 26.0, 6.0},
                        {1.0, 357.0, 15.9, 24.5, 21.1, 20.6, 12.5, 1420.0, 0.0},
                        {20.0, 31.0, 3.3, 3.7, 0.6, 4.4, 1.4, 91.0, 95.0},
                        {0.5, 349.0, 7.8, 69.9, 9.9, 21.1, 41.4, 183.0, 0.0},
                        {4.0, 899.0, 0.0, 0.0, 99.5, 0.0, 0.0, 2.0, 0.0},
                        {5.0, 44.0, 3.3, 4.9, 0.6, 5.9, 8.6, 200.0, 114.0},
                        {5.0, 22.0, 0.4, 6.9, 0.2, 0.3, 0.1, 6.0, 20.0}
                }
        );
        updateCuratedRecipeIdempotent(
                "LOWER(title) LIKE '%besan%missi roti%'",
                "LOWER(recipe_title) LIKE '%besan%missi roti%'",
                "Besan & Bottle Gourd (Lauki) Missi Roti with Coriander Dip",
                "Protein-rich chickpea flour flatbread blended with freshly grated bottle gourd, coriander and ajwain, served with a refreshing coriander dip.",
                "2 medium missi rotis (60 g besan + 60 g lauki + 4 g ghee) + coriander dip | Sat. Fat: 3.3 g, Magnesium: 89.1 mg | Optional GERD mode: omit mint/lemon, reduce ajwain",
                missiRotiMacros[0], missiRotiMacros[1], missiRotiMacros[2], missiRotiMacros[3],
                missiRotiMacros[4], missiRotiMacros[5], missiRotiMacros[6], missiRotiMacros[7],
                "Missi Roti: Besan (Chickpea Flour) \u2013 60 g, Fresh Bottle Gourd (Lauki) \u2013 60 g, Ajwain Seeds \u2013 1 g, Fresh Coriander \u2013 5 g, Turmeric \u2013 0.5 g, Measured Ghee \u2013 4 g, Water \u2013 ~45 ml, Limited Salt \u2013 ~1.0 g; Coriander Dip: Fresh Coriander \u2013 15 g, Water \u2013 ~20 ml, Fresh Mint Leaves (optional) \u2013 5 g, Lemon Juice (optional) \u2013 5 ml",
                "Chickpea flour provides plant-based protein, fibre and minerals, while bottle gourd contributes moisture and additional nutrients. Coriander and ajwain add flavour and complement traditional Ayurvedic meal preparation.",
                "Rasa: Kashaya/Madhura | Virya: Shita (Cooling) | Dosha: Pitta Dosha Friendly | GERD Spice-Adjustable",
                "Missi Roti:\n"
                        + "1. Combine besan, finely grated and squeezed bottle gourd, crushed ajwain seeds, turmeric and chopped coriander.\n"
                        + "2. Add water gradually and knead into a soft dough.\n"
                        + "3. Divide the dough into portions and roll into medium-sized rotis.\n"
                        + "4. Cook on a preheated tawa until thoroughly cooked on both sides, brushing lightly with a measured quantity of ghee.\n\n"
                        + "Coriander Dip:\n"
                        + "5. Prepare a coriander dip using fresh coriander and a little water.\n"
                        + "6. Add optional mint and lemon juice only according to individual tolerance.\n"
                        + "7. Serve warm with the coriander dip.",
                "Diabetes (with carbohydrate and portion monitoring); PCOS; GERD (individual tolerance; adjust spices and avoid mint if it triggers reflux); High Cholesterol (with controlled saturated fat intake)",
                "PCOS (dietary compatibility category, not a medical treatment); Menopause (dietary compatibility category, not a medical treatment).",
                20
        );

        double[] quinoaPohaMacros = computeWeightedIfctMacros(
                new String[]{
                        "IFCT-A011", "IFCT-A010", "IFCT-B007", "IFCT-C007", "IFCT-D012",
                        "IFCT-H004", "IFCT-H009", "IFCT-C015", "IFCT-C016", "IFCT-C003"
                },
                new double[][]{
                        {30.0, 368.0, 14.1, 64.2, 6.1, 7.0, 4.6, 47.0, 184.0},
                        {30.0, 350.0, 7.4, 77.3, 1.2, 3.5, 4.5, 9.0, 10.0},
                        {50.0, 30.0, 3.0, 5.9, 0.2, 1.8, 0.9, 13.0, 61.0},
                        {2.0, 64.0, 7.4, 4.5, 1.1, 16.8, 0.9, 659.0, 93.0},
                        {10.0, 22.0, 0.4, 6.9, 0.2, 0.3, 0.1, 6.0, 20.0},
                        {0.5, 349.0, 7.8, 69.9, 9.9, 21.1, 41.4, 183.0, 0.0},
                        {1.0, 510.0, 19.5, 16.8, 40.2, 14.1, 13.5, 402.0, 162.0},
                        {25.0, 48.0, 0.9, 10.6, 0.2, 4.4, 1.0, 34.0, 19.0},
                        {25.0, 81.0, 7.3, 11.9, 0.4, 6.3, 1.5, 25.0, 65.0},
                        {8.0, 31.0, 3.3, 3.7, 0.6, 4.4, 1.4, 91.0, 95.0}
                }
        );
        updateCuratedRecipeIdempotent(
                "LOWER(title) LIKE '%quinoa%moong poha%'",
                "LOWER(recipe_title) LIKE '%quinoa%moong poha%'",
                "Vegetable Quinoa & Sprouted Moong Poha",
                "Steamed quinoa and thick flattened rice tossed with sprouted moong, carrots, green peas, mustard seeds, curry leaves, turmeric, fresh lemon and cilantro.",
                "1 bowl (~200 g cooked: 30 g quinoa + 30 g thick poha + 50 g sprouted moong + veggies) | Vitamin C: 33.2 mg",
                quinoaPohaMacros[0], quinoaPohaMacros[1], quinoaPohaMacros[2], quinoaPohaMacros[3],
                quinoaPohaMacros[4], quinoaPohaMacros[5], quinoaPohaMacros[6], quinoaPohaMacros[7],
                "Quinoa \u2013 30 g, Thick flattened rice (Poha) \u2013 30 g, Sprouted moong \u2013 50 g, Curry leaves \u2013 2 g, Lemon \u2013 10 ml, Turmeric \u2013 0.5 g, Mustard seeds \u2013 1 g, Carrots \u2013 25 g, Green peas \u2013 25 g, Cilantro \u2013 8 g",
                "Provides plant-based protein, dietary fiber and essential nutrients. Lemon contributes vitamin C, which supports the absorption of non-heme iron from plant-based foods.",
                "Rasa: Madhura/Amla | Virya: Shita (Cooling) | Certified Gluten-Free Only for Celiac | Tridosha Friendly",
                "1. Simmer rinsed quinoa in 2x water until fluffy and drain; lightly rinse thick flattened rice (poha).\n"
                        + "2. Warm a seasoned non-stick pan and temper mustard seeds and curry leaves, then add steamed sprouted moong, diced carrots, green peas and turmeric.\n"
                        + "3. Fold in cooked quinoa and thick poha; toss gently for 2 minutes until steaming.\n"
                        + "4. Squeeze fresh lemon juice, garnish with chopped cilantro, and serve warm.",
                "Anemia: Suitable as supportive nutrition (lemon's vitamin C helps non-heme iron absorption); Diabetes: Suitable with appropriate carbohydrate portions; PCOS: Suitable as part of a balanced, fiber-rich diet; Celiac Disease: Suitable only when all ingredients are gluten-free certified and cross-contamination is prevented; Obesity: Suitable as part of a calorie-controlled diet.",
                "Anemia; PCOS; Menstruation",
                20
        );

        double[] daliaCarrotMacros = computeWeightedIfctMacros(
                new String[]{"IFCT-A001", "IFCT-C015", "IFCT-F001", "IFCT-H001", "IFCT-H005"},
                new double[][]{
                        {55.0, 346.0, 11.8, 71.2, 1.5, 12.5, 5.3, 41.0, 36.6},
                        {40.0, 48.0, 0.9, 10.6, 0.2, 4.4, 1.0, 34.0, 19.0},
                        {3.5, 899.0, 0.0, 0.0, 99.5, 0.0, 0.0, 2.0, 0.0},
                        {1.0, 375.0, 17.8, 44.2, 22.3, 10.5, 66.4, 931.0, 10.0},
                        {3.0, 67.0, 2.3, 12.3, 0.9, 2.4, 3.5, 20.0, 11.0}
                }
        );
        updateCuratedRecipeIdempotent(
                "LOWER(title) LIKE '%broken wheat (dalia)%carrot porridge%'",
                "LOWER(recipe_title) LIKE '%broken wheat (dalia)%carrot porridge%'",
                "Warm Broken Wheat (Dalia) & Carrot Porridge",
                "Coarse whole wheat broken grains simmered in water with thoroughly washed grated carrots, A2 cow ghee, jeera, ginger, and minimal rock salt or cardamom.",
                "1 warm bowl (~220 g cooked: 55 g whole wheat dalia + 40 g carrot + 3.5 g ghee + spices + water)",
                daliaCarrotMacros[0], daliaCarrotMacros[1], daliaCarrotMacros[2], daliaCarrotMacros[3],
                daliaCarrotMacros[4], daliaCarrotMacros[5], daliaCarrotMacros[6], daliaCarrotMacros[7],
                "Whole Wheat Dalia \u2013 55 g, Carrot \u2013 40 g, Jeera (Cumin) \u2013 1 g, Ginger \u2013 3 g, A2 Cow Ghee \u2013 3.5 g, Rock Salt or Cardamom \u2013 0.5 g, Water \u2013 ~300 ml",
                "A warm whole-grain porridge providing dietary fiber and carbohydrates. Carrots contribute beta-carotene, while ginger and cumin add flavor. Its fiber content may support bowel regularity when accompanied by adequate fluid intake.",
                "Rasa: Madhura | Virya: Ushna/Sama | Contains Wheat Gluten (Unsuitable for Celiac / Wheat Allergy) | Vata Friendly",
                "1. Wash carrots thoroughly, grate finely (40 g), and roast whole wheat dalia (55 g) lightly in 3.5 g A2 cow ghee.\n"
                        + "2. Add grated carrots, jeera (1 g), grated ginger (3 g), and water (~300 ml).\n"
                        + "3. Simmer covered for 12\u201314 minutes until the dalia is soft, creamy, and thoroughly cooked.\n"
                        + "4. Season lightly with minimal rock salt or crushed cardamom as preferred and serve warm.",
                "Suitable: Constipation (dietary fiber may support bowel regularity); Hypertension (balanced diet with minimal added salt) | Conditional: GERD (mild preparation may be tolerated, triggers vary); IBS (wheat contains fructans; not universally suitable) | Restricted: Not suitable for Celiac Disease, Wheat Allergy, or Gluten-Free diets",
                "Pregnancy (wash carrots thoroughly and cook dalia completely; supportive nutrition, not a treatment); Postpartum (warm hygienic meal; not a postpartum treatment)",
                20
        );

        double[] eggWhiteBhurjiMacros = computeWeightedIfctMacros(
                new String[]{"IFCT-E007", "IFCT-C002", "IFCT-A004", "IFCT-H004", "IFCT-H001", "IFCT-F002"},
                new double[][]{
                        {100.0, 52.0, 10.9, 0.7, 0.2, 0.0, 0.1, 7.0, 4.0},
                        {50.0, 26.0, 2.0, 2.9, 0.7, 2.5, 1.1, 73.0, 142.0},
                        {40.0, 349.0, 10.4, 72.6, 1.9, 10.2, 4.1, 25.0, 20.0},
                        {0.5, 349.0, 7.8, 69.9, 9.9, 21.1, 41.4, 183.0, 0.0},
                        {1.0, 375.0, 17.8, 44.2, 22.3, 10.5, 66.4, 931.0, 10.0},
                        {4.0, 884.0, 0.0, 0.0, 100.0, 0.0, 0.0, 0.0, 0.0}
                }
        );
        updateCuratedRecipeIdempotent(
                "LOWER(title) LIKE '%egg white%spinach bhurji%'",
                "LOWER(recipe_title) LIKE '%egg white%spinach bhurji%'",
                "Herb-Spiced Egg White & Spinach Bhurji with Jowar Toast",
                "Fluffy scrambled egg whites with chopped fresh spinach, turmeric and jeera, served alongside warm jowar bhakri prepared using a measured teaspoon of cold-pressed cooking oil or ghee.",
                "3 egg whites (100 g) + 50 g spinach bhurji + 1 medium jowar bhakri (40 g flour) + 4 g oil/ghee",
                eggWhiteBhurjiMacros[0], eggWhiteBhurjiMacros[1], eggWhiteBhurjiMacros[2], eggWhiteBhurjiMacros[3],
                eggWhiteBhurjiMacros[4], eggWhiteBhurjiMacros[5], eggWhiteBhurjiMacros[6], eggWhiteBhurjiMacros[7],
                "Egg Whites (3) \u2013 100 g, Fresh Spinach \u2013 50 g, Jowar Flour / Pre-cooked Jowar Bhakri \u2013 40 g, Turmeric \u2013 0.5 g, Jeera (Cumin Powder) \u2013 1 g, Cold-Pressed Cooking Oil or Ghee \u2013 4 g",
                "Provides high-quality egg-white protein to support muscle maintenance and satiety. Spinach contributes folate, iron and other micronutrients, while jowar provides complex carbohydrates and dietary fiber. This balanced combination can support overall nutritional needs.",
                "Diet Type: Eggetarian | Gluten Status: Naturally gluten-free if pure jowar flour is protected from cross-contamination",
                "1. Whisk 3 egg whites with turmeric, roasted jeera (cumin powder), and chopped fresh spinach.\n"
                        + "2. Heat a pan lightly brushed with a measured teaspoon of cold-pressed cooking oil or ghee and softly scramble until fluffy and fully set.\n"
                        + "3. Warm a pre-cooked jowar bhakri (prepared from pure jowar flour) until crisp on edges.\n"
                        + "4. Plate the spinach bhurji alongside the jowar toast and serve warm.",
                "Suitable: Obesity (high-protein meal for calorie-controlled diets); PCOS (protein and balanced nutrients); Diabetes (balanced pattern with appropriate jowar portions) | Conditional: Thyroid Disorders (protein & micronutrients; not a thyroid treatment)",
                "Primary: PCOS | Conditional: Anemia (spinach provides some non-heme iron and folate; egg whites contain very little iron\u2014not an anemia treatment)",
                15
        );

        double[] moongEggOmeletteMacros = computeWeightedIfctMacros(
                new String[]{"IFCT-E007", "IFCT-B001", "IFCT-A001", "IFCT-C003", "IFCT-H001", "IFCT-F002"},
                new double[][]{
                        {100.0, 52.0, 10.9, 0.7, 0.2, 0.0, 0.1, 7.0, 4.0},
                        {25.0, 348.0, 24.5, 59.9, 1.2, 8.2, 3.9, 75.0, 140.0},
                        {30.0, 346.0, 11.8, 71.2, 1.5, 12.5, 5.3, 41.0, 36.6},
                        {8.0, 31.0, 3.3, 3.7, 0.6, 4.4, 1.4, 91.0, 95.0},
                        {1.0, 375.0, 17.8, 44.2, 22.3, 10.5, 66.4, 931.0, 10.0},
                        {4.5, 884.0, 0.0, 0.0, 100.0, 0.0, 0.0, 0.0, 0.0}
                }
        );
        updateCuratedRecipeIdempotent(
                "LOWER(title) LIKE '%moong & egg white omelette%'",
                "LOWER(recipe_title) LIKE '%moong & egg white omelette%'",
                "Moong & Egg White Omelette with Fresh Coriander & Phulka",
                "Protein-rich omelette whisked with 3 egg whites, soaked ground yellow moong dal batter, cumin powder and fresh coriander, prepared with measured oil or ghee alongside 1 soft whole wheat phulka.",
                "1 omelette (3 egg whites = 100 g + 25 g moong dal + 4.5 g oil/ghee) + 1 medium phulka (30 g atta)",
                moongEggOmeletteMacros[0], moongEggOmeletteMacros[1], moongEggOmeletteMacros[2], moongEggOmeletteMacros[3],
                moongEggOmeletteMacros[4], moongEggOmeletteMacros[5], moongEggOmeletteMacros[6], moongEggOmeletteMacros[7],
                "Egg Whites (3) \u2013 100 g, Yellow Moong Dal (2 tbsp, soaked & ground) \u2013 25 g, Fresh Coriander \u2013 8 g, Cumin Powder \u2013 1 g, Whole Wheat Atta (1 phulka) \u2013 30 g, Cooking Oil or Ghee \u2013 4.5 g, Water \u2013 ~45 ml",
                "Combines high-quality egg-white protein with plant-based protein from yellow moong dal. Fresh coriander and cumin add flavor, while whole wheat phulka provides carbohydrates and energy. This balanced combination can support muscle maintenance and overall nutritional needs.",
                "Diet Type: Eggetarian | Gluten Status: Contains Gluten (Whole Wheat Phulka) | Main Protein: Egg Whites & Yellow Moong Dal",
                "1. Soak 2 tbsp (25 g) yellow moong dal, drain, and grind with water (~20 ml) into a smooth batter.\n"
                        + "2. Whisk 3 egg whites with the moong batter, cumin powder, and chopped fresh coriander.\n"
                        + "3. Pour onto a warm skillet greased with measured cooking oil or ghee (~1 tsp) and cook gently on both sides until golden and fully set.\n"
                        + "4. Knead whole wheat atta (30 g) with water (~25 ml) into a soft dough, roll 1 phulka, and puff over dry heat.\n"
                        + "5. Serve warm.",
                "Suitable: Diabetes (balanced diabetes-friendly diet with appropriate phulka portion); Obesity (high-protein calorie-controlled meal) | Conditional: Thyroid Disorders (provides protein; does not improve thyroid function); Anemia (moong provides some plant iron; not an anemia-focused meal) | Restricted: Contains Gluten (not for Celiac, Wheat Allergy, or Gluten-Free)",
                "Primary: PCOS; Postpartum (conditional on individual nutritional requirements) | Conditional: Anemia",
                15
        );

        double[] tridoshicKhichdiMacros = computeWeightedIfctMacros(
                new String[]{"IFCT-B001", "IFCT-A002", "IFCT-C005", "IFCT-F001", "IFCT-H001", "IFCT-H004", "IFCT-H012"},
                new double[][]{
                        {40.0, 348.0, 24.5, 59.9, 1.2, 8.2, 3.9, 75.0, 140.0},
                        {40.0, 350.0, 7.5, 78.2, 0.5, 2.8, 1.0, 10.0, 8.0},
                        {100.0, 15.0, 0.6, 3.4, 0.1, 0.6, 0.2, 26.0, 6.0},
                        {7.5, 899.0, 0.0, 0.0, 99.5, 0.0, 0.0, 2.0, 0.0},
                        {1.5, 375.0, 17.8, 44.2, 22.3, 10.5, 66.4, 931.0, 10.0},
                        {1.0, 349.0, 7.8, 69.9, 9.9, 21.1, 41.4, 183.0, 0.0},
                        {0.2, 297.0, 4.0, 67.8, 1.1, 4.1, 39.4, 690.0, 0.0}
                }
        );
        updateCuratedRecipeIdempotent(
                "LOWER(title) LIKE '%tridoshic moong dal khichdi%'",
                "LOWER(recipe_title) LIKE '%tridoshic moong dal khichdi%'",
                "Tridoshic Moong Dal Khichdi with Steamed Lauki & Cow Ghee",
                "A traditional khichdi prepared with equal parts (by dry weight) split yellow moong dal and aged parboiled rice cooked with bottle gourd (lauki), cumin seeds, turmeric, hing, limited rock salt, and measured A2 cow ghee.",
                "1 bowl (~360 g cooked: 40 g dry moong dal + 40 g dry aged parboiled rice + 100 g lauki + 1 tsp (5 g) tempering ghee + 1/2 tsp (2.5 g) topping ghee + limited salt)",
                tridoshicKhichdiMacros[0], tridoshicKhichdiMacros[1], tridoshicKhichdiMacros[2], tridoshicKhichdiMacros[3],
                tridoshicKhichdiMacros[4], tridoshicKhichdiMacros[5], tridoshicKhichdiMacros[6], tridoshicKhichdiMacros[7],
                "Split Yellow Moong Dal \u2013 40 g dry (equal part by dry weight), Aged Parboiled Rice \u2013 40 g dry (equal part by dry weight), Bottle Gourd (Lauki) \u2013 100 g, A2 Cow Ghee (for tempering) \u2013 5 g (1 tsp), A2 Cow Ghee (for topping) \u2013 2.5 g (1/2 tsp), Cumin Seeds \u2013 1.5 g, Turmeric \u2013 1 g, Hing (Asafoetida) \u2013 0.2 g, Rock Salt \u2013 1 g (limited), Water \u2013 650 ml",
                "A traditional Ayurvedic-style khichdi combining yellow moong dal, rice and bottle gourd. Provides plant-based protein, carbohydrates and some dietary fiber. Its soft, thoroughly cooked texture may be easier to tolerate for some individuals. Ghee adds flavor and fat, while portion size should be considered for blood glucose management.",
                "Diet Type: Vegetarian | Gluten Status: Gluten-Free (if all ingredients including hing are uncontaminated) | Main Protein Source: Yellow Moong Dal | Conditional: Limit salt (HTN); monitor carbs/portion (Diabetes)",
                "1. Measure equal parts by dry weight of split yellow moong dal (40 g) and aged parboiled rice (40 g), then wash thoroughly in clean water.\n"
                        + "2. Warm 1 tsp (5 g) A2 cow ghee in a pot; temper cumin seeds (1.5 g), a small pinch of hing (0.2 g), and turmeric (1 g).\n"
                        + "3. Stir in diced or grated bottle gourd (lauki, 100 g), washed split yellow moong dal, aged parboiled rice, limited rock salt (1 g), and 650 ml (~2.75 cups) water.\n"
                        + "4. Pressure cook 3\u20134 whistles until soft and thoroughly cooked; top with 1/2 tsp (2.5 g) A2 cow ghee and serve warm.",
                "Suitable: Hypertension (can fit into a balanced lower-sodium diet when added salt is limited) | Conditional: GERD (a mild preparation may be tolerated, but ghee and individual food triggers should be considered); IBS (individual tolerance to moong dal and portion sizes varies); Diabetes (rice contributes carbohydrates, so serving size and blood glucose response must be considered); Digestive Recovery (soft texture may be suitable during some recovery periods, depending on the underlying condition and dietary requirements)",
                "Primary: Pregnancy (conditional on food hygiene and individual nutritional needs); Postpartum (as part of a varied balanced diet); Menstruation (as a general balanced meal) | Conditional: Anemia (moong provides some non-heme iron, but this recipe should not be marketed as an anemia treatment or a particularly iron-rich meal)",
                25
        );

        double[] jowarBhakriUsalMacros = computeWeightedIfctMacros(
                new String[]{"IFCT-A004", "IFCT-B001", "IFCT-E003", "IFCT-F002", "IFCT-H009", "IFCT-C007", "IFCT-H005", "IFCT-H004", "IFCT-H001", "IFCT-C004"},
                new double[][]{
                        {60.0, 349.0, 10.4, 72.6, 1.9, 10.2, 4.1, 25.0, 20.0},
                        {35.0, 348.0, 24.5, 59.9, 1.2, 8.2, 3.9, 75.0, 140.0},
                        {50.0, 98.0, 3.5, 4.7, 4.3, 0.0, 0.1, 121.0, 7.0},
                        {3.0, 884.0, 0.0, 0.0, 100.0, 0.0, 0.0, 0.0, 0.0},
                        {1.0, 510.0, 19.5, 16.8, 40.2, 14.1, 13.5, 402.0, 162.0},
                        {2.0, 64.0, 7.4, 4.5, 1.1, 16.8, 0.9, 659.0, 93.0},
                        {3.0, 67.0, 2.3, 12.3, 0.9, 2.4, 3.5, 20.0, 11.0},
                        {0.5, 349.0, 7.8, 69.9, 9.9, 21.1, 41.4, 183.0, 0.0},
                        {1.5, 375.0, 17.8, 44.2, 22.3, 10.5, 66.4, 931.0, 10.0},
                        {3.0, 44.0, 3.3, 4.9, 0.6, 5.9, 8.6, 200.0, 114.0}
                }
        );
        updateCuratedRecipeIdempotent(
                "LOWER(title) LIKE '%jowar%sprouted moong usal%'",
                "LOWER(recipe_title) LIKE '%jowar%sprouted moong usal%'",
                "Jowar (Sorghum) Bhakri with Sprouted Moong Usal & Takra",
                "Flatbreads prepared from sorghum flour served with thoroughly cooked sprouted yellow moong usal tempered with mustard seeds, curry leaves and ginger, paired with unsweetened mint-cumin buttermilk (Takra).",
                "2 jowar bhakris (60 g flour) + 1 katori thoroughly cooked moong usal (~75 g sprouted = 35 g dry + 3 g oil + limited salt) + 1 glass unsweetened Takra (50 g curd + 150 ml water)",
                jowarBhakriUsalMacros[0], jowarBhakriUsalMacros[1], jowarBhakriUsalMacros[2], jowarBhakriUsalMacros[3],
                jowarBhakriUsalMacros[4], jowarBhakriUsalMacros[5], jowarBhakriUsalMacros[6], jowarBhakriUsalMacros[7],
                "Jowar Flour \u2013 60 g, Sprouted Yellow Moong \u2013 ~75 g sprouted (35 g dry), Mustard Seeds \u2013 1 g, Curry Leaves \u2013 2 g, Fresh Ginger \u2013 3 g, Turmeric \u2013 0.5 g, Cumin Seeds / Roasted Cumin Powder \u2013 1.5 g, Fresh Curd (for Takra) \u2013 50 g, Mint Leaves \u2013 3 g, Cooking Oil \u2013 3 g, Rock Salt \u2013 1 g (limited), Water \u2013 ~325 ml",
                "Combines fiber-containing sorghum, plant-based protein from sprouted moong, and calcium-containing buttermilk. Sorghum provides complex carbohydrates and beneficial plant compounds, while moong contributes protein and fiber. This balanced meal can support overall nutritional needs when consumed in appropriate portions.",
                "Dosha Compatibility: Pitta-friendly (traditional Ayurvedic) | Diet Type: Vegetarian | Gluten Status: Naturally gluten-free (cross-contamination control required) | Clinical Suitability: PCOS, Celiac Disease; Conditional: Diabetes, High Cholesterol, Hypertension",
                "1. Knead jowar flour (60 g) with hot water (~55 ml) into a pliable dough; pat into 2 round bhakris and roast thoroughly on a hot iron or clay tawa.\n"
                        + "2. Boil sprouted yellow moong (~75 g sprouted) thoroughly in clean water (~120 ml) with turmeric (0.5 g) until completely tender (do not serve raw or lightly cooked sprouts, especially for pregnant users).\n"
                        + "3. Warm measured cooking oil (3 g) in a pan; temper mustard seeds (1 g), cumin seeds (0.5 g), curry leaves (2 g), and grated fresh ginger (3 g), then fold in cooked moong and 0.5 g rock salt to simmer into usal.\n"
                        + "4. Whisk pasteurized or safely prepared unsweetened fresh curd (50 g; low-fat preferred for high cholesterol) with 150 ml clean water (1:3 ratio), roasted cumin powder (1 g), chopped mint leaves (3 g), and 0.5 g rock salt for unsweetened Takra.\n"
                        + "5. Serve hot jowar bhakris with thoroughly cooked moong usal and unsweetened Takra.",
                "Suitable: PCOS (can fit into a balanced, fiber-containing dietary pattern); Celiac Disease (suitable only when all ingredients are gluten-free and cross-contamination is prevented) | Conditional: Diabetes (consider total carbohydrate content ~68.7 g and individual portion requirements); High Cholesterol (prefer low-fat, unsweetened buttermilk and limit added fat); Hypertension (limit added rock salt and consider sodium requirements)",
                "Primary: PCOS | Conditional: Anemia (sprouted moong provides some non-heme iron, but this meal should not automatically be classified as an anemia-focused meal and does not improve hemoglobin or treat anemia)",
                30
        );

        double[] phulkaDalKarelaMacros = computeWeightedIfctMacros(
                new String[]{"IFCT-A001", "IFCT-B004", "IFCT-C009", "IFCT-C010", "IFCT-F002", "IFCT-H001", "IFCT-H009", "IFCT-C007", "IFCT-H004", "IFCT-H012"},
                new double[][]{
                        {60.0, 346.0, 11.8, 71.2, 1.5, 12.5, 5.3, 41.0, 36.6},
                        {35.0, 335.0, 22.3, 62.1, 1.7, 15.0, 5.2, 73.0, 103.0},
                        {100.0, 17.0, 1.0, 3.7, 0.1, 2.8, 0.4, 19.0, 72.0},
                        {60.0, 15.0, 0.7, 3.6, 0.1, 0.5, 0.3, 16.0, 7.0},
                        {4.5, 884.0, 0.0, 0.0, 100.0, 0.0, 0.0, 0.0, 0.0},
                        {1.5, 375.0, 17.8, 44.2, 22.3, 10.5, 66.4, 931.0, 10.0},
                        {1.0, 510.0, 19.5, 16.8, 40.2, 14.1, 13.5, 402.0, 162.0},
                        {2.0, 64.0, 7.4, 4.5, 1.1, 16.8, 0.9, 659.0, 93.0},
                        {0.5, 349.0, 7.8, 69.9, 9.9, 21.1, 41.4, 183.0, 0.0},
                        {0.2, 297.0, 4.0, 67.8, 1.1, 4.1, 39.4, 690.0, 0.0}
                }
        );
        updateCuratedRecipeIdempotent(
                "LOWER(title) LIKE '%whole wheat phulkas with tur dal%'",
                "LOWER(recipe_title) LIKE '%whole wheat phulkas with tur dal%'",
                "Whole Wheat Phulkas with Tur Dal, Karela Poriyal & Cucumber",
                "Two puffed whole wheat phulkas served with cumin-hing tempered pigeon pea dal (tur dal), saut\u00e9ed bitter gourd (karela poriyal), and sliced fresh cucumber.",
                "2 whole wheat phulkas (60 g atta) + 1 katori tur dal (35 g dry / ~150 g cooked) + karela poriyal (100 g) + fresh cucumber (60 g) + 4.5 g oil + limited salt",
                phulkaDalKarelaMacros[0], phulkaDalKarelaMacros[1], phulkaDalKarelaMacros[2], phulkaDalKarelaMacros[3],
                phulkaDalKarelaMacros[4], phulkaDalKarelaMacros[5], phulkaDalKarelaMacros[6], phulkaDalKarelaMacros[7],
                "Whole Wheat Atta \u2013 60 g (2 phulkas), Tur Dal \u2013 35 g dry, Bitter Gourd (Karela) \u2013 100 g, Fresh Cucumber \u2013 60 g, Cumin Seeds \u2013 1.5 g, Mustard Seeds \u2013 1 g, Curry Leaves \u2013 2 g, Turmeric \u2013 0.5 g, Hing \u2013 0.2 g, Rock Salt \u2013 1 g (limited), Cooking Oil \u2013 4.5 g (~1 tsp), Water \u2013 ~245 ml",
                "Combines plant-based protein from tur dal, complex carbohydrates from whole wheat phulkas and fiber from karela and cucumber. Bitter gourd contains bioactive plant compounds, while the combination of pulses, whole grains and vegetables contributes to a balanced meal. Portion size should be considered for blood glucose management.",
                "Diet Type: Vegetarian | Gluten Status: Contains Gluten (Whole Wheat Phulkas; Excluded for Celiac/Wheat Allergy/Gluten-Free) | Main Protein Source: Tur Dal | Ayurvedic Taste: Tikta Rasa (Bitter) from Karela",
                "1. Rinse tur dal (35 g dry), soak briefly, and pressure-cook with ~200 ml water, turmeric (0.5 g), and half the limited rock salt (0.5 g); finish with a tempering of 1.5 g cooking oil, cumin seeds (1.5 g), and a pinch of hing (0.2 g).\n"
                        + "2. Heat 3 g cooking oil in a pan; temper mustard seeds (1 g) and curry leaves (2 g), add thinly sliced deseeded karela (100 g) with remaining rock salt (0.5 g), and saut\u00e9 gently until crisp-tender.\n"
                        + "3. Knead whole wheat atta (60 g) with warm water (~45 ml) into a soft dough, roll thinly, and puff 2 light phulkas over dry heat.\n"
                        + "4. Wash and slice fresh cucumber (60 g) and serve warm alongside the 2 phulkas, tur dal, and karela poriyal.",
                "Suitable: Obesity (can fit into a calorie-controlled eating pattern); High Cholesterol (pulses and vegetables contribute dietary fiber; prefer limited-oil preparation) | Conditional: Diabetes (consider total carbohydrates ~71.7 g from phulkas and dal, individual portion requirements and blood glucose response; not a treatment) | Restricted: Excludes Celiac Disease, Wheat Allergy, and strict Gluten-Free diets",
                "Primary: PCOS (balanced whole-grain, pulse and vegetable meal; does not treat PCOS or improve hormonal balance) | General Nutritional Category: Menstruation (can be included as part of a balanced diet, without claiming specific menstrual-health benefits)",
                30
        );

        double[] bajraPalakDalMacros = computeWeightedIfctMacros(
                new String[]{"IFCT-A003", "IFCT-B001", "IFCT-C002", "IFCT-C015", "IFCT-D012", "IFCT-H005", "IFCT-H004", "IFCT-H001", "IFCT-F002"},
                new double[][]{
                        {60.0, 361.0, 11.6, 67.5, 5.0, 11.5, 8.0, 42.0, 45.5},
                        {35.0, 348.0, 24.5, 59.9, 1.2, 8.2, 3.9, 75.0, 140.0},
                        {75.0, 26.0, 2.0, 2.9, 0.7, 2.5, 1.1, 73.0, 142.0},
                        {60.0, 48.0, 0.9, 10.6, 0.2, 4.4, 1.0, 34.0, 19.0},
                        {5.0, 22.0, 0.4, 6.9, 0.2, 0.3, 0.1, 6.0, 20.0},
                        {3.0, 67.0, 2.3, 12.3, 0.9, 2.4, 3.5, 20.0, 11.0},
                        {0.5, 349.0, 7.8, 69.9, 9.9, 21.1, 41.4, 183.0, 0.0},
                        {1.5, 375.0, 17.8, 44.2, 22.3, 10.5, 66.4, 931.0, 10.0},
                        {4.0, 884.0, 0.0, 0.0, 100.0, 0.0, 0.0, 0.0, 0.0}
                }
        );
        updateCuratedRecipeIdempotent(
                "LOWER(title) LIKE '%bajra roti with palak dal%'",
                "LOWER(recipe_title) LIKE '%bajra roti with palak dal%'",
                "Bajra Roti with Palak Dal Tadka & Steamed Carrot Salad",
                "Two warm pearl millet (bajra) flatbreads paired with cumin-tempered spinach and yellow moong dal, served alongside steamed grated carrot salad tossed with fresh lemon juice.",
                "2 bajra rotis (60 g flour) + 1 katori palak moong dal (35 g dry dal + 75 g spinach + 4 g oil/ghee + limited salt) + steamed carrot salad (60 g carrot + 5 g lemon juice)",
                bajraPalakDalMacros[0], bajraPalakDalMacros[1], bajraPalakDalMacros[2], bajraPalakDalMacros[3],
                bajraPalakDalMacros[4], bajraPalakDalMacros[5], bajraPalakDalMacros[6], bajraPalakDalMacros[7],
                "Bajra Flour (Pearl Millet) \u2013 60 g, Yellow Moong Dal \u2013 35 g dry, Fresh Spinach (Palak) \u2013 75 g, Fresh Carrots \u2013 60 g, Lemon Juice \u2013 5 g, Fresh Ginger \u2013 3 g, Turmeric \u2013 0.5 g, Cumin Seeds \u2013 1.5 g, Cooking Oil or Ghee \u2013 4 g, Rock Salt \u2013 1 g (limited), Water \u2013 ~260 ml",
                "Combines plant-based iron and folate from spinach and bajra with protein from yellow moong dal. Lemon provides vitamin C, which helps enhance the absorption of non-heme iron. Bajra and vegetables also contribute dietary fiber and minerals, supporting a balanced and varied diet.",
                "Diet Type: Vegetarian | Gluten Status: Naturally Gluten-free (subject to purity & cross-contamination control) | Highlights: Plant Iron (8.9 mg), Folate (195.7 mcg), Protein (18.0 g), Fiber (14.6 g), Vitamin C (25.6 mg) | Conditional Thyroid: Not a thyroid treatment or thyroid-supporting food",
                "1. Rinse yellow moong dal (35 g dry) and simmer with ~200 ml water, finely chopped thoroughly washed spinach (75 g), turmeric (0.5 g), grated fresh ginger (3 g), and limited rock salt (1 g) until tender.\n"
                        + "2. Warm measured cooking oil or ghee (4 g, ~1 tsp) in a small tadka pan, splutter cumin seeds (1.5 g), and pour over the cooked palak dal.\n"
                        + "3. Knead bajra flour (60 g) with warm water (~60 ml) into a smooth dough, pat into 2 round rotis, and roast thoroughly on a hot tawa.\n"
                        + "4. Lightly steam washed, peeled grated carrots (60 g) until tender-crisp and toss with fresh lemon juice (5 g, ~1 tsp).\n"
                        + "5. Serve 2 hot bajra rotis with 1 katori palak dal tadka and steamed carrot salad.",
                "Suitable: Anemia (provides plant-based iron and folate; lemon vitamin C supports non-heme iron absorption\u2014not a medical treatment); Hypertension (can fit into a balanced, DASH-style eating pattern when prepared with limited added salt); Celiac Disease (suitable only when all ingredients are gluten-free and cross-contamination is prevented) | Conditional: Thyroid Disorders (provides nutrients but should not be marketed as a thyroid treatment or thyroid-supporting food)",
                "Primary: Anemia (nutritional support only; does not cure iron-deficiency anemia); Pregnancy (conditional on individual nutritional needs and safe preparation: wash spinach/carrots thoroughly and cook completely; does not replace prescribed iron or folate supplementation); Menstruation (general nutritional support as part of a balanced diet)",
                30
        );

        double[] brownRiceRasamMacros = computeWeightedIfctMacros(
                new String[]{"IFCT-A012", "IFCT-B001", "IFCT-C017", "IFCT-H001", "IFCT-C003", "IFCT-H004", "IFCT-H013", "IFCT-C007", "IFCT-F002"},
                new double[][]{
                        {55.0, 354.0, 7.9, 76.0, 2.2, 3.5, 1.5, 12.0, 20.0},
                        {35.0, 348.0, 24.5, 59.9, 1.2, 8.2, 3.9, 75.0, 140.0},
                        {100.0, 13.0, 0.4, 3.0, 0.1, 1.1, 0.4, 19.0, 5.0},
                        {2.0, 375.0, 17.8, 44.2, 22.3, 10.5, 66.4, 931.0, 10.0},
                        {15.0, 31.0, 3.3, 3.7, 0.6, 4.4, 1.4, 91.0, 95.0},
                        {0.5, 349.0, 7.8, 69.9, 9.9, 21.1, 41.4, 183.0, 0.0},
                        {0.5, 251.0, 10.4, 64.0, 3.3, 25.3, 9.7, 443.0, 17.0},
                        {2.0, 64.0, 7.4, 4.5, 1.1, 16.8, 0.9, 659.0, 93.0},
                        {3.0, 884.0, 0.0, 0.0, 100.0, 0.0, 0.0, 0.0, 0.0}
                }
        );
        updateCuratedRecipeIdempotent(
                "LOWER(title) LIKE '%steamed brown rice with pumpkin moong dal%'",
                "LOWER(recipe_title) LIKE '%steamed brown rice with pumpkin moong dal%'",
                "Steamed Brown Rice with Pumpkin Moong Dal & Coriander Rasam",
                "Steamed unpolished brown rice served with yellow moong dal and diced ash gourd (white pumpkin) stew alongside spiced coriander stalk rasam (1 serving).",
                "1 serving: ~165 g steamed brown rice (55 g dry) + ~160 g ash gourd moong dal (35 g dry dal + 100 g ash gourd) + ~180 ml coriander rasam + 3 g oil + limited salt",
                brownRiceRasamMacros[0], brownRiceRasamMacros[1], brownRiceRasamMacros[2], brownRiceRasamMacros[3],
                brownRiceRasamMacros[4], brownRiceRasamMacros[5], brownRiceRasamMacros[6], brownRiceRasamMacros[7],
                "Unpolished Brown Rice \u2013 55 g dry, Yellow Moong Dal \u2013 35 g dry, Ash Gourd (White Pumpkin) \u2013 100 g, Cumin Seeds \u2013 2 g, Coriander Stalks \u2013 15 g, Turmeric \u2013 0.5 g, Black Pepper \u2013 0.5 g, Curry Leaves \u2013 2 g, Cooking Oil \u2013 3 g, Rock Salt \u2013 1 g (limited), Water \u2013 ~500 ml",
                "Provides carbohydrates from brown rice, plant-based protein and fiber from yellow moong dal, and additional fiber and water content from ash gourd. Cumin, coriander and other mild spices add traditional flavor. This nourishing combination can contribute to a varied and balanced diet.",
                "Diet Type: Vegetarian | Dairy-Free: Yes | Gluten-Free: Yes (subject to purity & cross-contamination control) | Nut-Free: Yes (subject to sourcing & practices) | Main Protein: Yellow Moong Dal | Main Carb: Brown Rice",
                "1. Rinse unpolished brown rice (55 g dry), soak 30 minutes in clean water (~120 ml), and steam thoroughly until tender (1 serving).\n"
                        + "2. Rinse yellow moong dal (35 g dry) and simmer with diced ash gourd (100 g), turmeric (0.5 g), cumin seeds (1 g), rock salt (0.5 g), and ~180 ml water until completely soft.\n"
                        + "3. Simmer ~200 ml water with washed coriander stalks (15 g), crushed black pepper (0.5 g; omit or reduce for a milder GERD preparation), and remaining rock salt (0.5 g) for 6\u20138 minutes for coriander rasam.\n"
                        + "4. Warm measured cooking oil (3 g), temper remaining cumin seeds (1 g) and curry leaves (2 g), pour over the dal and rasam, and serve warm alongside steamed brown rice.",
                "Suitable with preparation: Celiac Disease (only when all ingredients are gluten-free and cross-contamination is prevented); Hypertension (can fit into a balanced diet when prepared with limited added salt) | Conditional: GERD (pepper and spices may trigger symptoms; allow a milder preparation); Diabetes (consider total carbohydrates ~68.0 g and serving size); Digestive Sensitivity (moong dal may cause gas or bloating in some individuals)",
                "General Wellness (broad nutritional suitability); Pregnancy (Conditional: requires hygienic preparation, thoroughly cooked ingredients and alignment with individual nutritional needs; does not treat pregnancy conditions or provide all required pregnancy nutrients)",
                30
        );

        updateCuratedRecipeIdempotent(
                "LOWER(title) LIKE '%foxtail millet (kangni) pulao%'",
                "LOWER(recipe_title) LIKE '%foxtail millet (kangni) pulao%'",
                "Foxtail Millet (Kangni) Pulao with Roasted Chana Dal & Lauki Raita",
                "Steamed foxtail millet cooked with green peas, cumin, and vegetables, topped with crisp roasted chana dal and served alongside cooling bottle gourd curd raita.",
                "1 plate pulao + 1 small bowl lauki raita (Approximate nutritional values per serving)",
                390.0, 13.5, 64.0, 7.0, 11.8, 4.1, 125.0, 95.0,
                "Foxtail Millet (Kangni), Roasted Chana Dal, Bottle Gourd (Lauki), Fresh Curd, Green Peas & Mixed Vegetables, Cumin Seeds / Roasted Jeera, A2 Ghee (1 tsp)",
                "Foxtail millet provides complex carbohydrates and dietary fibre, chana dal contributes plant-based protein, and curd provides protein and calcium. Together with vegetables and mild spices, this balanced combination supports everyday nutrition and satiety.",
                "Diet Type: Vegetarian | Gluten-Free (use certified GF ingredients & avoid cross-contamination) | Approximate nutritional values per serving; A2 ghee has no special clinical benefits over ordinary ghee",
                "1. Rinse foxtail millet thoroughly and soak for 20 minutes.\n2. Temper cumin seeds, green peas, and chopped mixed vegetables in 1 tsp ghee; drain millet, add 2 parts water, and simmer covered until fluffy.\n3. Wash bottle gourd (lauki) thoroughly, peel and grate, then steam until cooked (~3-4 minutes); let it cool completely before folding into whisked, safely stored fresh curd with roasted jeera for raita.\n4. Finish the warm pulao by adding crisp roasted chana dal as a topping (rather than cooking it directly in the pulao) and serve alongside the freshly prepared lauki raita.",
                "PCOS; Diabetes (conditional: individual carbohydrate portions and glucose response should be considered); Obesity (suitable within an appropriate calorie-controlled diet); Celiac Disease (only use certified gluten-free ingredients and avoid cross-contamination)",
                "PCOS, Menopause (provides nutritional support only; does not treat hormonal disorders or menopause symptoms)",
                25
        );

        updateCuratedRecipeIdempotent(
                "LOWER(title) LIKE '%red rice with rajma masala%'",
                "LOWER(recipe_title) LIKE '%red rice with rajma masala%'",
                "Red Rice with Rajma Masala & Steamed French Beans",
                "Unpolished red rice paired with thoroughly cooked kidney bean (rajma) masala infused with ginger, cumin, coriander powder, and hing, served alongside steamed French beans.",
                "Estimated 1 serving: 1 cup red rice (150g) + 1 bowl rajma (160g) + steamed French beans",
                430.0, 16.8, 70.0, 5.5, 15.0, 5.4, 88.0, 190.0,
                "Red Rice, Kidney Beans (Rajma), French Beans, Ginger, Cumin & Coriander Powder, Hing, Lemon (optional)",
                "Red rice and kidney beans provide dietary fibre, plant protein and complex carbohydrates. Their combination supports digestive health, satiety and heart-conscious nutrition. Fibre-rich meals may also help support healthy cholesterol and post-meal glucose management.",
                "Diet Type: Vegetarian | Fibre-rich heart-conscious meal | Nutritional Estimates",
                "1. Soak kidney beans overnight, then discard the soaking water thoroughly.\n2. Pressure-cook kidney beans thoroughly until completely soft (never consume undercooked kidney beans).\n3. Prepare rajma masala using ginger, cumin, coriander powder, and hing, and simmer the cooked rajma until flavorful.\n4. Cook unpolished red rice separately and steam French beans until tender but not mushy.\n5. Serve together as one balanced meal; optionally serve with fresh lemon juice as a vitamin C source to support plant-based non-heme iron absorption.",
                "High Cholesterol (suitable as part of a fibre-rich, heart-conscious diet) | Conditional: Diabetes (consider rice portions and individual post-meal glucose response); Anemia (provides some plant-based iron but is not a treatment for anemia)",
                "Anemia, PCOS (contributes dietary iron, fibre and plant protein as part of a balanced diet, but does not treat anemia or hormonal disorders)",
                35
        );

        updateCuratedRecipeIdempotent(
                "LOWER(title) LIKE '%steamed fish / grilled tofu%'",
                "LOWER(recipe_title) LIKE '%steamed fish / grilled tofu%'",
                "Steamed Fish / Grilled Tofu Curry with Brown Rice & Ridge Gourd",
                "Gentle turmeric-coriander steamed freshwater fish or grilled firm tofu served in a light coconut-coriander broth alongside separately cooked brown rice and cumin-cooked ridge gourd.",
                "Variant A (Fish): 120g fish (408.7 kcal, 26.1g P, 49.8g C, 10.1g F, 1.6 µg B12) | Variant B (Tofu): 120g tofu (391.9 kcal, 18.2g P, 51.2g C, 14.8g F, 0 µg B12) + 55g dry brown rice + 100g ridge gourd",
                408.7, 26.1, 49.8, 10.1, 5.3, 4.2, 127.9, 54.1,
                "Freshwater Fish (120g) or Firm Tofu (120g), Brown Rice (55g dry), Ridge Gourd (100g), Turmeric, Coriander, Lemon, Curry Leaves",
                "Freshwater fish provides high-quality protein, vitamin B12 and selenium, while tofu offers plant-based protein. Brown rice contributes complex carbohydrates and dietary fibre, and ridge gourd adds hydration and fibre. Together, these ingredients support balanced nutrition and heart-conscious eating.",
                "Variant A (Fish): Non-Veg, B12 1.6 µg | Variant B (Tofu): Plant-based, 0 µg B12 | Approximate nutritional values per serving",
                "Fish Variant: 1. Marinate freshwater white fish with turmeric, coriander powder and lemon. 2. Steam or gently simmer fish until fully cooked. 3. Prepare light coconut-coriander broth with curry leaves. 4. Cook peeled diced ridge gourd with cumin. 5. Serve with separately cooked brown rice.\nTofu Variant: 1. Marinate firm tofu cubes with turmeric, coriander powder and lemon. 2. Grill or lightly simmer tofu until heated through. 3. Prepare light coconut-coriander broth with curry leaves. 4. Cook peeled diced ridge gourd with cumin. 5. Serve with separately cooked brown rice.",
                "Thyroid (general nutritional suitability only; not a thyroid treatment); High Cholesterol (suitable as part of a heart-conscious diet, depending on ingredients and cooking method); Hypertension (prefer low-sodium preparation and limit added salt)",
                "Postpartum (provides protein and other nutrients that can support nutritional needs during recovery; consider fish safety during breastfeeding); Menopause (provides protein and other nutrients as part of a balanced diet; does not treat menopause symptoms)",
                28
        );

        updateCuratedRecipeIdempotent(
                "LOWER(title) LIKE '%pepper-coriander grilled chicken%'",
                "LOWER(recipe_title) LIKE '%pepper-coriander grilled chicken%'",
                "Pepper-Coriander Grilled Chicken with Jowar Roti & Mint Slaw",
                "Lean herb-grilled chicken strips seasoned with cracked black pepper, turmeric, ginger, lime and fresh coriander, paired with two jowar rotis and fresh shredded cucumber-mint slaw.",
                "Approximate nutritional values per serving. Actual values may vary depending on chicken portion size, jowar flour quantity and preparation method.",
                395.0, 32.0, 40.0, 8.0, 7.5, 2.8, 55.0, 42.0,
                "Chicken Breast, Jowar Flour, Black Pepper, Fresh Coriander, Turmeric, Ginger, Lime, Cucumber, Mint",
                "Lean chicken breast provides high-quality protein with relatively low saturated fat. Jowar contributes complex carbohydrates and dietary fibre, while cucumber and mint add freshness and hydration. This combination supports muscle maintenance, satiety and balanced everyday nutrition.",
                "Diet Type: Non-Vegetarian | Gluten-Free (use pure jowar flour & avoid cross-contamination) | Approximate nutritional values per serving",
                "1. Coat lean chicken strips with cracked black pepper, turmeric, coriander, ginger paste and lime. Rest for 15 minutes.\n2. Grill on a lightly greased hot pan until the chicken is fully cooked.\n3. Prepare two gluten-free jowar rotis using jowar flour and water.\n4. Prepare fresh shredded cucumber-mint slaw.\n5. Serve the grilled chicken with jowar rotis and mint slaw.",
                "Obesity (suitable within an appropriate calorie-controlled diet); Diabetes (consider jowar portion size and individual post-meal glucose response); Thyroid (Non-Vegetarian — general nutritional suitability only; this recipe does not treat thyroid disorders)",
                "PCOS (suitable as part of a balanced, protein-rich diet); Anemia (chicken provides some iron and vitamin B12, but the recipe is not a treatment for anemia)",
                25
        );

        updateCuratedRecipeIdempotent(
                "LOWER(title) LIKE '%coconut-coriander freshwater fish curry%'",
                "LOWER(recipe_title) LIKE '%coconut-coriander freshwater fish curry%'",
                "Coconut-Coriander Freshwater Fish Curry with Steamed Red Rice",
                "Mild coconut-coriander simmered freshwater fish curry tempered with curry leaves, turmeric and cumin, served with separately steamed unpolished red rice.",
                "Approximate nutritional values per serving. Actual values may vary depending on fish species, ingredient quantities and preparation method.",
                410.0, 28.0, 46.0, 10.5, 4.5, 2.6, 68.0, 48.0,
                "Freshwater Fish, Coconut, Fresh Coriander, Curry Leaves, Red Rice, Turmeric, Cumin",
                "Freshwater fish provides high-quality protein and may contribute vitamin B12 and omega-3 fatty acids, depending on the species. Coconut adds dietary fats, while fresh coriander and curry leaves provide flavour and plant compounds. Red rice contributes complex carbohydrates and dietary fibre, supporting balanced everyday nutrition.",
                "Diet Type: Non-Vegetarian | Gluten-Free | Approximate nutritional values per serving (varies by fish species)",
                "1. Blend grated coconut, fresh coriander leaves, turmeric and cumin into a smooth mild paste.\n2. Simmer the curry base with curry leaves and water.\n3. Add freshwater fish pieces and gently cook until completely cooked through. Cooking time should depend on fish thickness.\n4. Prepare red rice separately until tender.\n5. Serve the fish curry warm with steamed red rice.",
                "Hypertension (suitable with limited added salt); Thyroid (general nutritional suitability only; not a thyroid treatment); Heart Wellness (can fit into a heart-conscious diet depending on fish species, coconut quantity and overall saturated fat intake)",
                "Postpartum (provides protein and other nutrients; recommend low-mercury fish, particularly during breastfeeding); Menopause (provides protein and other nutrients as part of a balanced diet; does not treat menopause symptoms)",
                30
        );

        updateCuratedRecipeIdempotent(
                "LOWER(title) LIKE '%ccf digestive elixir%'",
                "LOWER(recipe_title) LIKE '%ccf digestive elixir%'",
                "CCF Digestive Elixir (Cumin, Coriander, Fennel) with Roasted Chana",
                "Warm strained herbal infusion of cumin, coriander, and fennel seeds paired with 30 g unsalted dry-roasted Bengal gram.",
                "Approximate nutritional values per serving. Actual values may vary depending on ingredient quantities and preparation.",
                120.0, 5.8, 18.0, 2.2, 5.0, 2.3, 45.3, 44.6,
                "Cumin Seeds, Coriander Seeds, Fennel Seeds, Roasted Bengal Gram (30 g), Water (250 ml)",
                "An Ayurvedic-inspired infusion of cumin, coriander and fennel, traditionally used to support digestive comfort. Roasted Bengal gram adds plant-based protein and dietary fibre, making this a light snack combination. Individual tolerance may vary, particularly in people with digestive sensitivities.",
                "Diet Type: Vegetarian / Vegan | Gluten-Free & Dairy-Free | Approximate nutritional values per serving",
                "1. Simmer \u00bd teaspoon each of whole cumin, coriander and fennel seeds in 250 ml water for 5 minutes.\n2. Strain the infusion into a mug and serve warm.\n3. Enjoy alongside 30 g of unsalted dry-roasted Bengal gram.",
                "Conditional — GERD (individual tolerance should be considered because spices may trigger symptoms in some people); IBS (individual tolerance should be considered because roasted Bengal gram may cause bloating or gas); Diabetes (consider the roasted chana portion and individual glucose response); Hypertension (suitable without added salt; do not describe as a blood-pressure treatment)",
                "PCOS (general nutritional suitability only; no established direct hormonal benefit); Menstruation (can be consumed as a beverage and snack if tolerated; no established menstrual-regulating effect)",
                10
        );

        updateCuratedRecipeIdempotent(
                "LOWER(title) LIKE '%roasted phool makhana (foxnuts)%'",
                "LOWER(recipe_title) LIKE '%roasted phool makhana (foxnuts)%'",
                "Roasted Phool Makhana (Foxnuts) with Turmeric & Pink Salt",
                "Roasted lotus seeds (phool makhana) tossed with turmeric and a minimal pinch of sendha namak (rock salt), prepared dry-roasted or with optional 1/2 tsp cow ghee.",
                "1 bowl (30 g) makhana + 0.5 g turmeric + optional 2.5 g ghee + 0.3 g pinch rock salt (~128.3 kcal with ghee; ~105.8 kcal dry-roasted)",
                128.3, 2.9, 23.4, 2.6, 4.5, 0.6, 19.0, 0.0,
                "Foxnuts / Phool Makhana (30 g), Turmeric (0.5 g), Sendha Namak / Rock Salt (0.3 g pinch, optional/limited), A2 Cow Ghee (2.5 g, optional)",
                "Foxnuts (makhana) provide carbohydrates, dietary fibre and minerals as a light roasted snack. Roasting with turmeric adds culinary warmth and flavour while keeping preparation lighter than deep-fried snacks. Traditional Ayurvedic classifications view roasted makhana as light and Vata-calming.",
                "Diet Type: Vegetarian (Dairy-Free if dry-roasted) | Rock salt still supplies sodium (~116 mg/0.3 g pinch); omit for hypertension/CKD",
                "1. Warm a heavy skillet on low flame; optionally add \u00bd tsp (2.5 g) cow ghee, or leave the pan dry for a dairy-free roast.\n2. Add 1 bowl (30 g) phool makhana and roast on low heat for 6\u20137 minutes, stirring continuously until crisp.\n3. Remove from heat and toss lightly with \u00bc tsp turmeric and a minimal pinch of sendha namak (omit salt for strict hypertension or CKD sodium restriction).",
                "Obesity (light snack option within a calorie-controlled diet); Diabetes (consider carbohydrate portion ~23.4 g and individual post-meal glucose response); Conditional — Hypertension (prepare without added sendha namak or strictly limit pinch); CKD (omit added rock salt and check clinician potassium/sodium limits)",
                "Pregnancy, Menopause (light snack option as part of a varied, balanced diet; does not replace prescribed prenatal nutrients or treat menopause symptoms)",
                10
        );

        updateCuratedRecipeIdempotent(
                "LOWER(title) LIKE '%sprouted moong & pomegranate salad%'",
                "LOWER(recipe_title) LIKE '%sprouted moong & pomegranate salad%'",
                "Sprouted Moong & Pomegranate Salad with Lemon Zest",
                "Thoroughly cooked sprouted green moong tossed with fresh pomegranate arils, chopped cucumber, fresh coriander, lemon juice, lemon zest and roasted cumin powder.",
                "Approximate nutritional values per serving. Actual values may vary depending on ingredient quantities, serving size and preparation method.",
                130.0, 6.5, 22.0, 1.0, 5.2, 2.2, 35.0, 85.0,
                "Sprouted Green Moong, Fresh Pomegranate Arils, Fresh Cucumber, Fresh Lemon Juice, Fresh Lemon Zest, Fresh Coriander, Roasted Cumin Powder",
                "Sprouted green moong provides plant-based protein, fibre and some non-heme iron. Pomegranate and fresh lemon add antioxidants and vitamin C, which may help improve the absorption of plant-based iron. This fibre-rich salad can be part of a balanced diet.",
                "Diet Type: Vegetarian / Vegan | Cook sprouts thoroughly until steaming hot | Approximate nutritional values per serving",
                "1. Wash the sprouted green moong thoroughly under clean running water.\n2. Steam or cook the sprouts until fully tender and steaming hot throughout. Do not rely on only three minutes of steaming as a guaranteed food-safety measure.\n3. Allow the cooked sprouts to cool slightly.\n4. Add fresh pomegranate arils, finely chopped cucumber and fresh coriander.\n5. Add fresh lemon juice, a little lemon zest and roasted cumin powder.\n6. Mix gently and serve fresh.",
                "Anemia (contains some plant-based iron, and vitamin C from lemon may support non-heme iron absorption; not a treatment for anemia); Hypertension (can fit into a low-sodium eating pattern when prepared without added salt); Obesity (fibre and protein can contribute to a balanced, calorie-conscious diet; portion size still matters); Diabetes (contains carbohydrates from moong and pomegranate; use appropriate portions and consider individual blood glucose response)",
                "Anemia (can contribute some plant-based iron as part of an iron-conscious diet; does not treat anemia); PCOS (can fit into a balanced, fibre-rich eating pattern; does not balance hormones, regulate menstrual cycles or treat PCOS)",
                10
        );

        updateCuratedRecipeIdempotent(
                "LOWER(title) LIKE '%ginger-tulsi herbal tea with 2 soaked walnuts%'",
                "LOWER(recipe_title) LIKE '%ginger-tulsi herbal tea with 2 soaked walnuts%'",
                "Ginger-Tulsi Herbal Tea with 2 Soaked Walnuts",
                "Unsweetened strained herbal infusion of 6 fresh tulsi leaves and crushed ginger simmered in 200 ml water, served warm with 2 soaked whole walnut kernels (4 halves; peeling optional).",
                "Approximate nutritional values per serving. Actual values may vary depending on ingredient quantities, walnut size and preparation method.",
                105.0, 2.6, 6.0, 8.2, 1.1, 0.4, 15.0, 12.0,
                "Fresh Tulsi Leaves – 6 leaves, Fresh Ginger – 1 small measured piece, Water – 200 ml, Walnuts – 2 whole kernels (4 halves), soaked, No added sugar",
                "Ginger and tulsi are traditionally used in Ayurvedic herbal preparations and provide aromatic plant compounds. Walnuts provide ALA, a plant-based omega-3 fatty acid, along with unsaturated fats and small amounts of protein. This combination can be included as part of a balanced diet but does not treat thyroid or hormonal conditions.",
                "Diet Type: Vegetarian / Vegan | Tree-nut warning (Walnuts) | Not a substitute for prescribed medication | Approximate values per serving",
                "1. Wash 6 fresh tulsi leaves and a small piece of fresh ginger thoroughly.\n2. Lightly crush the tulsi leaves and ginger.\n3. Add them to 200 ml water and simmer gently for approximately 5 minutes.\n4. Cover briefly and strain into a cup.\n5. Serve warm with 2 soaked whole walnut kernels (4 halves).",
                "Thyroid (general dietary suitability only; does not treat thyroid disorders or regulate thyroid hormones); High Cholesterol (walnuts contain unsaturated fats and ALA for a heart-conscious dietary pattern; does not directly lower cholesterol); Immunity (tulsi and ginger contain plant compounds; does not boost immunity or treat infections); Hypertension (can fit into a low-sodium dietary pattern without added salt; does not lower blood pressure)",
                "PCOS (can be included in a balanced diet; does not regulate hormones, treat PCOS or improve ovarian function); Menopause (walnuts provide unsaturated fats and ALA; can be enjoyed as part of a balanced diet, not a treatment for menopause symptoms)",
                10
        );

        updateCuratedRecipeIdempotent(
                "LOWER(title) LIKE '%roasted chana sattu cooler%'",
                "LOWER(recipe_title) LIKE '%roasted chana sattu cooler%'",
                "Roasted Chana Sattu Cooler with Roasted Jeera",
                "Nutritious unsweetened beverage prepared by whisking 2 tablespoons (30 g) roasted chana sattu into 250 ml clean drinking water with roasted cumin powder, chopped fresh mint and optional lemon juice.",
                "Approximate nutritional values per serving. Actual values may vary depending on ingredient quantities, serving size and preparation method.",
                135.0, 7.2, 21.0, 2.0, 4.8, 2.1, 32.0, 40.0,
                "Roasted Chana Sattu – 2 tablespoons (30 g), Drinking Water – 250 ml, Roasted Cumin Powder – ¼ teaspoon, Fresh Lemon Juice – 1 teaspoon (5 ml, optional), Fresh Mint Leaves – 5–6 leaves (3 g), No refined sugar",
                "Roasted chana sattu provides plant-based protein, dietary fibre and complex carbohydrates. It can contribute to fullness and provide a convenient nutritious beverage. Lemon adds vitamin C, while roasted cumin and mint provide flavour. Its suitability depends on portion size and individual digestive and blood glucose responses.",
                "Diet Type: Vegetarian / Vegan (Beverage) | Gluten-Free & Dairy-Free | Optional lemon for GERD tolerance | Approximate values per serving",
                "1. Add 2 tablespoons (30 g) of roasted chana sattu to 250 ml of clean, room-temperature drinking water.\n2. Whisk thoroughly until smooth and free of lumps.\n3. Add \u00bc teaspoon roasted cumin powder, finely chopped fresh mint and fresh lemon juice (omit lemon if you experience acidity or reflux).\n4. Mix well and serve immediately without refined sugar.",
                "Diabetes (sattu contains carbohydrates; consider serving size and individual blood glucose response — do not claim it stabilizes blood sugar or prevents glucose dips); Obesity (protein and fibre may contribute to fullness; suitability depends on overall calorie intake and portion size); GERD (lemon juice may trigger acidity or reflux in some individuals; lemon is optional and may be omitted); Hypertension (can fit into a low-sodium dietary pattern when prepared without added salt; does not lower blood pressure)",
                "PCOS (can be included in a balanced, fibre-rich dietary pattern; does not treat PCOS or balance hormones); Menopause (provides plant-based protein and fibre as part of a balanced diet; does not treat menopause symptoms or regulate hormones)",
                5
        );

        updateCuratedRecipeIdempotent(
                "LOWER(title) LIKE '%fresh guava (amrood) slices%'",
                "LOWER(recipe_title) LIKE '%fresh guava (amrood) slices%'",
                "Fresh Guava (Amrood) Slices with Cinnamon & Black Salt",
                "One medium ripe fresh guava (140 g edible weight) washed, sliced, and lightly sprinkled with Ceylon cinnamon powder and optional kala namak (black salt).",
                "Approximate nutritional values per serving. Actual values may vary depending on guava size, edible weight and ingredient quantities.",
                95.0, 2.6, 19.0, 0.9, 7.5, 0.6, 26.0, 35.0,
                "Fresh Ripe Guava (Amrood) – 1 medium guava (140 g edible weight), Ceylon Cinnamon Powder – small pinch (~0.3 g), Kala Namak (Black Salt) – tiny pinch (~0.3 g, optional; contains sodium)",
                "Fresh guava provides dietary fibre, vitamin C and plant-based antioxidants. Its fibre contributes to digestive health and can be part of a balanced diet for blood glucose and cholesterol management. Vitamin C may improve the absorption of non-heme iron from plant-based foods consumed in the same meal.",
                "Diet Type: Vegetarian / Vegan | Gluten-Free & Dairy-Free | Kala namak contains sodium (omit to restrict sodium) | Approximate values per serving",
                "1. Wash one medium ripe guava thoroughly under clean running water.\n2. Remove damaged portions and slice into bite-sized pieces.\n3. Lightly sprinkle a small pinch of Ceylon cinnamon powder.\n4. Add a tiny pinch of kala namak, or omit it if sodium intake needs to be restricted.\n5. Serve fresh and chew thoroughly.",
                "Diabetes (guava contains carbohydrates and dietary fibre; consider portion size and individual blood glucose response — do not claim guava guarantees lower post-meal glucose); Anemia (vitamin C may support absorption of non-heme iron from plant-based foods eaten alongside guava; not an iron treatment and does not cure anemia); Constipation (dietary fibre can support regular bowel movements when accompanied by adequate fluid intake); High Cholesterol (dietary fibre can contribute to a heart-conscious dietary pattern; does not independently lower cholesterol)",
                "Anemia (vitamin C may help improve absorption of plant-based iron consumed alongside guava; do not describe guava as an anemia treatment); PCOS (can fit into a balanced, fibre-rich eating pattern; does not regulate hormones, improve ovarian function or treat PCOS)",
                5
        );

        updateCuratedRecipeIdempotent(
                "LOWER(title) LIKE '%boiled kala chana%'",
                "LOWER(recipe_title) LIKE '%boiled kala chana%'",
                "Boiled Kala Chana (Black Chickpea) Chaat with Coriander",
                "Thoroughly cooked boiled black chickpeas (100 g cooked weight) tossed with diced fresh tomato and cucumber, finely chopped coriander, roasted cumin powder and fresh lemon juice.",
                "Approximate nutritional values per serving. Actual values may vary depending on ingredient quantities, cooked serving size and preparation method.",
                150.0, 8.4, 24.0, 2.2, 6.8, 3.1, 45.0, 78.0,
                "Black Chickpeas (Kala Chana) – 100 g cooked weight, Fresh Coriander – 8 g, Roasted Cumin Powder – ¼ teaspoon, Fresh Lemon Juice – 1 teaspoon (5 ml), Fresh Tomato – 30 g, Fresh Cucumber – 30 g, Water (for soaking & cooking), Salt – optional small pinch",
                "Boiled black chickpeas provide plant-based protein, dietary fibre and some non-heme iron. Fibre and protein can contribute to fullness as part of a balanced diet. Fresh lemon adds vitamin C, which may help improve the absorption of plant-based iron. The chickpeas also provide carbohydrates, so portion size matters for blood glucose management.",
                "Diet Type: Vegetarian / Vegan | Gluten-Free & Dairy-Free | Digestive tolerance: start with smaller portions if sensitive to bloating | Approximate values per serving",
                "1. Soak black chickpeas overnight in sufficient clean drinking water.\n2. Discard the soaking water, rinse the chickpeas thoroughly and pressure-cook in fresh water until completely soft and fully cooked.\n3. Drain the cooked chickpeas and allow them to cool slightly.\n4. Add finely chopped fresh coriander, diced tomato and cucumber.\n5. Sprinkle roasted cumin powder and add fresh lemon juice.\n6. Mix gently and serve fresh.",
                "Anemia (black chickpeas provide some non-heme iron and lemon vitamin C may improve absorption; does not treat anemia or guarantee increased hemoglobin); Diabetes (chickpeas contain carbohydrates and fibre; consider cooked serving size and individual blood glucose response — does not prevent glucose crashes or control diabetes); Obesity (protein and fibre can contribute to fullness as part of a calorie-controlled diet; portion size matters); PCOS (can fit into a balanced, fibre-rich dietary pattern; does not treat PCOS or balance hormones)",
                "Anemia (provides some plant-based iron and lemon may support non-heme iron absorption; not an anemia treatment); PCOS (provides plant protein and fibre as part of a balanced diet; does not regulate hormones or treat PCOS); Menstruation (can contribute plant-based iron and protein to the diet; does not treat menstrual blood loss, menstrual disorders or anemia)",
                15
        );
    }

    private double[] computeWeightedIfctMacros(String[] codes, double[][] fallbackIfct) {
        double cal = 0, prot = 0, carbs = 0, fat = 0, fib = 0, iron = 0, calc = 0, fol = 0;
        for (int idx = 0; idx < codes.length; idx++) {
            double retention = fallbackIfct[idx].length > 9 ? fallbackIfct[idx][9] : 1.0;
            double fiberRetention = fallbackIfct[idx].length > 10 ? fallbackIfct[idx][10] : retention;
            double f = (fallbackIfct[idx][0] / 100.0) * retention;
            double fibF = (fallbackIfct[idx][0] / 100.0) * fiberRetention;
            RawFoodComposition row = rawFoodRepository.findByFoodCode(codes[idx]).orElse(null);
            cal += (row != null && row.getEnergyKcal() != null ? row.getEnergyKcal() : fallbackIfct[idx][1]) * f;
            prot += (row != null && row.getProteinGrams() != null ? row.getProteinGrams() : fallbackIfct[idx][2]) * f;
            carbs += (row != null && row.getCarbsGrams() != null ? row.getCarbsGrams() : fallbackIfct[idx][3]) * f;
            fat += (row != null && row.getFatGrams() != null ? row.getFatGrams() : fallbackIfct[idx][4]) * f;
            fib += (row != null && row.getFiberGrams() != null ? row.getFiberGrams() : fallbackIfct[idx][5]) * fibF;
            iron += (row != null && row.getIronMg() != null ? row.getIronMg() : fallbackIfct[idx][6]) * f;
            calc += (row != null && row.getCalciumMg() != null ? row.getCalciumMg() : fallbackIfct[idx][7]) * f;
            fol += (row != null && row.getFolateMcg() != null ? row.getFolateMcg() : fallbackIfct[idx][8]) * f;
        }
        return new double[]{
                Math.round(cal * 10.0) / 10.0,
                Math.round(prot * 10.0) / 10.0,
                Math.round(carbs * 10.0) / 10.0,
                Math.round(fat * 10.0) / 10.0,
                Math.round(fib * 10.0) / 10.0,
                Math.round(iron * 10.0) / 10.0,
                Math.round(calc * 10.0) / 10.0,
                Math.round(fol * 10.0) / 10.0
        };
    }

    private void updateCuratedRecipeIdempotent(
            String recipeWhereClause,
            String itemWhereClause,
            String title,
            String description,
            String plannedPortion,
            double calories,
            double protein,
            double carbs,
            double fat,
            double fiber,
            double ironMg,
            double calciumMg,
            double folateMcg,
            String keyIngredientsCsv,
            String rationale,
            String ayurProps,
            String instructions,
            String diseases,
            String womensHealth,
            int prepTimeMins) {
        try {
            jdbcTemplate.update(
                    "UPDATE recipes SET title = ?, description = ?, prep_time_mins = ?, calories = ?, protein_grams = ?, carbs_grams = ?, fat_grams = ?, iron_mg = ?, instructions = ?, suitable_disease_conditions = ?, suitable_womens_health_stage = ? WHERE " + recipeWhereClause,
                    title, description, prepTimeMins, calories, protein, carbs, fat, ironMg, instructions, diseases, womensHealth
            );
        } catch (Exception ignored) {}

        try {
            List<Long> affectedPlanIds = jdbcTemplate.queryForList(
                    "SELECT DISTINCT meal_plan_id FROM meal_plan_items WHERE " + itemWhereClause + " AND meal_plan_id IS NOT NULL",
                    Long.class
            );
            jdbcTemplate.update(
                    "UPDATE meal_plan_items SET recipe_title = ?, recipe_description = ?, planned_portion = ?, item_calories = ?, protein = ?, carbs = ?, fat = ?, fiber = ?, iron_mg = ?, calcium_mg = ?, folate_mcg = ?, key_ingredients_csv = ?, why_recommended = ?, ayurvedic_properties = ? WHERE " + itemWhereClause,
                    title, description, plannedPortion, calories, protein, carbs, fat, fiber, ironMg, calciumMg, folateMcg,
                    keyIngredientsCsv, rationale, ayurProps
            );
            for (Long planId : affectedPlanIds) {
                jdbcTemplate.update(
                        "UPDATE meal_plans SET total_daily_calories = (SELECT COALESCE(SUM(item_calories), 0) / GREATEST(COALESCE(duration_days, 1), 1) FROM meal_plan_items WHERE meal_plan_id = ?) WHERE id = ?",
                        planId, planId
                );
            }
        } catch (Exception ignored) {}
    }

    private void relaxLegacyMealTypeCheckConstraints() {
        String[] alterStatements = {
                "ALTER TABLE RECIPES ALTER COLUMN SUITABLE_DISEASE_CONDITIONS VARCHAR(1000)",
                "ALTER TABLE RECIPES ALTER COLUMN SUITABLE_WOMENS_HEALTH_STAGE VARCHAR(1000)",
                "ALTER TABLE MEAL_PLAN_ITEMS ALTER COLUMN KEY_INGREDIENTS_CSV VARCHAR(4000)",
                "ALTER TABLE MEAL_PLAN_ITEMS ALTER COLUMN AYURVEDIC_PROPERTIES VARCHAR(4000)",
                "ALTER TABLE MEAL_PLAN_ITEMS ALTER COLUMN RECIPE_TITLE VARCHAR(500)",
                "ALTER TABLE MEAL_PLAN_ITEMS ALTER COLUMN PLANNED_PORTION VARCHAR(500)",
                "ALTER TABLE MEAL_PLAN_ITEMS ALTER COLUMN ACTUAL_FOOD_TITLE VARCHAR(500)"
        };
        for (String sql : alterStatements) {
            try {
                jdbcTemplate.execute(sql);
            } catch (Exception ignored) {}
        }
        try {
            List<String> constraints = jdbcTemplate.queryForList(
                    "SELECT CONSTRAINT_NAME FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS " +
                    "WHERE UPPER(TABLE_NAME) IN ('MEAL_PLAN_ITEMS', 'RECIPES') AND CONSTRAINT_TYPE = 'CHECK'",
                    String.class
            );
            for (String cname : constraints) {
                try {
                    jdbcTemplate.execute("ALTER TABLE MEAL_PLAN_ITEMS DROP CONSTRAINT IF EXISTS \"" + cname + "\"");
                } catch (Exception ignored) {}
                try {
                    jdbcTemplate.execute("ALTER TABLE RECIPES DROP CONSTRAINT IF EXISTS \"" + cname + "\"");
                } catch (Exception ignored) {}
            }
        } catch (Exception ignored) {
            // Non-H2 or already clean
        }
    }

    private void saveIfctItemIfAbsent(String code, String name, String category, String serving,
                                     Double kcal, Double p, Double c, Double f, Double fiber,
                                     Double fe, Double ca, Double b12, Double d, Double folate, Double vitC,
                                     String sanskrit, String rasa, String virya, String vipaka,
                                     String dosha, String seasons, String textRef) {
        if (rawFoodRepository.findByFoodCode(code).isPresent()) {
            return;
        }

        String ifctSource = "ICMR-NIN Indian Food Composition Tables (IFCT 2017)";

        RawFoodComposition raw = RawFoodComposition.builder()
                .foodCode(code)
                .foodName(name)
                .category(category)
                .datasetSource(ifctSource)
                .servingSize(serving)
                .energyKcal(kcal)
                .proteinGrams(p)
                .carbsGrams(c)
                .fatGrams(f)
                .fiberGrams(fiber)
                .ironMg(fe)
                .calciumMg(ca)
                .vitaminB12Mcg(b12)
                .vitaminDIu(d)
                .folateMcg(folate)
                .vitaminCMg(vitC)
                .build();

        if (sanskrit != null || rasa != null) {
            AyurvedicFoodProfile ayur = AyurvedicFoodProfile.builder()
                    .rawFood(raw)
                    .sanskritName(sanskrit)
                    .rasa(rasa)
                    .virya(virya)
                    .vipaka(vipaka)
                    .doshaEffect(dosha)
                    .suitableRituSeasons(seasons)
                    .classicalTextReference(textRef)
                    .build();
            raw.setAyurvedicProfile(ayur);
        }

        rawFoodRepository.save(raw);
    }

    private void seedNormalizedIfctDatasetIdempotent() {
        String classicalText = "Bhavaprakasha Nighantu & Charaka Samhita";

        // 1. CEREALS & MILLETS
        saveIfctItemIfAbsent("IFCT-A001", "Whole Wheat (Atta)", "Cereal", "100g", 346.0, 11.8, 71.2, 1.5, 12.5, 5.3, 41.0, 0.0, 0.0, 36.6, 0.0, "Godhuma", "Sweet (Madhura)", "Cooling (Shita)", "Sweet (Madhura)", "V- P- K+", "Hemanta, Shishira", classicalText);
        saveIfctItemIfAbsent("IFCT-A002", "Parboiled Basmati Rice", "Cereal", "100g", 350.0, 7.5, 78.2, 0.5, 2.8, 1.0, 10.0, 0.0, 0.0, 8.0, 0.0, "Shali Dhanya", "Sweet (Madhura)", "Cooling (Shita)", "Sweet (Madhura)", "V= P- K=", "Varsha, Sharad", classicalText);
        saveIfctItemIfAbsent("IFCT-A003", "Pearl Millet (Bajra)", "Cereal", "100g", 361.0, 11.6, 67.5, 5.0, 11.5, 8.0, 42.0, 0.0, 0.0, 45.5, 0.0, "Nali / Bajra", "Sweet/Astringent", "Heating (Ushna)", "Pungent (Katu)", "V- P+ K-", "Hemanta, Shishira", classicalText);
        saveIfctItemIfAbsent("IFCT-A004", "Sorghum (Jowar)", "Cereal", "100g", 349.0, 10.4, 72.6, 1.9, 10.2, 4.1, 25.0, 0.0, 0.0, 20.0, 0.0, "Yavanala", "Sweet/Astringent", "Cooling (Shita)", "Pungent (Katu)", "V+ P- K-", "Grishma, Sharad", classicalText);
        saveIfctItemIfAbsent("IFCT-A005", "Finger Millet (Ragi)", "Cereal", "100g", 336.0, 7.3, 72.0, 1.3, 11.5, 3.9, 344.0, 0.0, 0.0, 18.3, 0.0, "Ragi / Rajika", "Sweet/Astringent", "Cooling (Shita)", "Sweet (Madhura)", "V- P- K+", "Vasanta, Hemanta", classicalText);
        saveIfctItemIfAbsent("IFCT-A008", "Barley (Jav)", "Cereal", "100g", 354.0, 12.5, 73.5, 2.3, 17.3, 3.6, 33.0, 0.0, 0.0, 19.0, 0.0, "Yava", "Sweet/Astringent", "Cooling (Shita)", "Pungent (Katu)", "V+ P- K-", "Vasanta, Grishma", classicalText);
        saveIfctItemIfAbsent("IFCT-A009", "Rolled Oats (Dry)", "Cereal", "100g", 379.0, 13.5, 68.7, 5.9, 10.4, 4.3, 46.0, 0.0, 0.0, 32.0, 0.0, "Yavika / Oats", "Sweet (Madhura)", "Warming (Sama)", "Sweet (Madhura)", "V- P= K-", "Hemanta, Vasanta", classicalText);
        saveIfctItemIfAbsent("IFCT-A010", "Red Rice Flakes (Poha / Chivda)", "Cereal", "100g", 350.0, 7.4, 77.3, 1.2, 3.5, 4.5, 9.0, 0.0, 0.0, 10.0, 0.0, "Prithuka", "Sweet (Madhura)", "Cooling (Shita)", "Sweet (Madhura)", "V= P- K=", "Sharad, Grishma", classicalText);
        saveIfctItemIfAbsent("IFCT-A011", "Quinoa (Dry Seeds)", "Cereal/Pseudocereal", "100g", 368.0, 14.1, 64.2, 6.1, 7.0, 4.6, 47.0, 0.0, 0.0, 184.0, 0.0, "Quinoa", "Sweet (Madhura)", "Neutral (Sama)", "Sweet (Madhura)", "V= P= K=", "All Seasons", classicalText);
        saveIfctItemIfAbsent("IFCT-A012", "Unpolished Brown Rice", "Cereal", "100g", 354.0, 7.9, 76.0, 2.2, 3.5, 1.5, 12.0, 0.0, 0.0, 20.0, 0.0, "Rakta/Shali Tandula", "Sweet (Madhura)", "Neutral (Sama)", "Sweet (Madhura)", "V= P= K=", "All Seasons", classicalText);

        // 2. PULSES & LEGUMES
        saveIfctItemIfAbsent("IFCT-B001", "Yellow Moong Dal (Split)", "Pulse", "100g", 348.0, 24.5, 59.9, 1.2, 8.2, 3.9, 75.0, 0.0, 0.0, 140.0, 0.0, "Mudga", "Sweet/Astringent", "Cooling (Shita)", "Sweet (Madhura)", "V= P- K-", "Varsha, Sharad, Vasanta", classicalText);
        saveIfctItemIfAbsent("IFCT-B002", "Bengal Gram (Chana)", "Pulse", "100g", 360.0, 17.1, 60.9, 5.3, 25.2, 4.6, 56.0, 0.0, 0.0, 186.0, 0.0, "Chanaka", "Sweet/Astringent", "Cooling (Shita)", "Pungent (Katu)", "V+ P- K-", "Vasanta, Grishma", classicalText);
        saveIfctItemIfAbsent("IFCT-B003", "Black Gram (Urad Dal)", "Pulse", "100g", 341.0, 25.2, 59.6, 1.4, 18.3, 7.5, 130.0, 0.0, 0.0, 132.0, 0.0, "Masha", "Sweet (Madhura)", "Heating (Ushna)", "Sweet (Madhura)", "V- P+ K+", "Hemanta, Shishira", classicalText);
        saveIfctItemIfAbsent("IFCT-B004", "Red Gram (Tur Dal)", "Pulse", "100g", 335.0, 22.3, 62.1, 1.7, 15.0, 5.2, 73.0, 0.0, 0.0, 103.0, 0.0, "Adhaki", "Sweet/Astringent", "Cooling (Shita)", "Katu (Pungent)", "V+ P- K-", "Vasanta, Sharad", classicalText);
        saveIfctItemIfAbsent("IFCT-B005", "Kidney Beans (Rajma)", "Pulse", "100g", 346.0, 22.9, 60.6, 1.3, 24.9, 5.1, 138.0, 0.0, 0.0, 394.0, 0.0, "Rajamasha", "Sweet/Astringent", "Cooling (Shita)", "Sweet (Madhura)", "V+ P- K+", "Hemanta", classicalText);
        saveIfctItemIfAbsent("IFCT-B006", "Besan (Bengal Gram / Chickpea Flour)", "Pulse", "100g", 329.0, 21.6, 46.7, 5.3, 15.2, 6.1, 46.0, 0.0, 0.0, 182.0, 0.0, "Chanaka Churna", "Sweet/Astringent", "Cooling (Shita)", "Pungent (Katu)", "V+ P- K-", "Vasanta, Grishma", classicalText);
        saveIfctItemIfAbsent("IFCT-B007", "Sprouted Moong (Mung Bean Sprouts)", "Pulse", "100g", 30.0, 3.0, 5.9, 0.2, 1.8, 0.9, 13.0, 0.0, 0.0, 61.0, 13.2, "Ankurita Mudga", "Sweet/Astringent", "Cooling (Shita)", "Sweet (Madhura)", "V= P- K-", "Varsha, Vasanta", classicalText);

        // 3. GREEN LEAFY VEGETABLES
        saveIfctItemIfAbsent("IFCT-C001", "Fenugreek Leaves (Methi)", "Green Leafy Veg", "100g", 49.0, 4.4, 6.0, 0.9, 4.9, 6.5, 395.0, 0.0, 0.0, 84.0, 52.0, "Methika", "Bitter (Tikta)", "Heating (Ushna)", "Pungent (Katu)", "V- P+ K-", "Hemanta, Shishira", classicalText);
        saveIfctItemIfAbsent("IFCT-C002", "Spinach (Palak)", "Green Leafy Veg", "100g", 26.0, 2.0, 2.9, 0.7, 2.5, 1.1, 73.0, 0.0, 0.0, 142.0, 28.0, "Palankya", "Astringent/Bitter", "Cooling (Shita)", "Pungent (Katu)", "V+ P- K-", "Vasanta, Hemanta", classicalText);
        saveIfctItemIfAbsent("IFCT-C003", "Coriander Leaves", "Green Leafy Veg", "100g", 31.0, 3.3, 3.7, 0.6, 4.4, 1.4, 91.0, 0.0, 0.0, 95.0, 135.0, "Dhaniyaka Patra", "Astringent/Sweet", "Cooling (Shita)", "Sweet (Madhura)", "V- P- K-", "Grishma, Sharad", classicalText);
        saveIfctItemIfAbsent("IFCT-C004", "Mint Leaves (Pudina)", "Green Leafy Veg", "100g", 44.0, 3.3, 4.9, 0.6, 5.9, 8.6, 200.0, 0.0, 0.0, 114.0, 27.0, "Pudina", "Pungent/Sweet", "Cooling (Shita)", "Pungent (Katu)", "V- P- K-", "Grishma, Sharad", classicalText);
        saveIfctItemIfAbsent("IFCT-C006", "Fresh Tulsi Leaves (Holy Basil)", "Herbal Leaf", "100g", 23.0, 3.2, 2.7, 0.6, 1.6, 3.2, 177.0, 0.0, 0.0, 68.0, 18.0, "Tulasi", "Pungent/Bitter", "Heating (Ushna)", "Pungent (Katu)", "V- P+ K-", "Hemanta, Shishira", classicalText);
        saveIfctItemIfAbsent("IFCT-C007", "Curry Leaves (Murraya koenigii)", "Herbal Leaf", "100g", 64.0, 7.4, 4.5, 1.1, 16.8, 0.9, 659.0, 0.0, 0.0, 93.0, 4.0, "Surabhinimba / Kaidarya", "Astringent/Bitter", "Cooling (Shita)", "Pungent (Katu)", "V= P- K-", "Varsha, Sharad", classicalText);

        // 4. OTHER VEGETABLES
        saveIfctItemIfAbsent("IFCT-C005", "Bottle Gourd (Lauki)", "Vegetable", "100g", 15.0, 0.6, 3.4, 0.1, 0.6, 0.2, 26.0, 0.0, 0.0, 6.0, 10.1, "Alabu", "Sweet (Madhura)", "Cooling (Shita)", "Sweet (Madhura)", "V= P- K-", "Grishma, Varsha", classicalText);
        saveIfctItemIfAbsent("IFCT-C009", "Bitter Gourd (Karela)", "Vegetable", "100g", 17.0, 1.0, 3.7, 0.1, 2.8, 0.4, 19.0, 0.0, 0.0, 72.0, 84.0, "Karavella", "Bitter (Tikta)", "Heating (Ushna)", "Pungent (Katu)", "V+ P- K-", "Varsha, Sharad", classicalText);
        saveIfctItemIfAbsent("IFCT-C010", "Fresh Cucumber (Kheera)", "Vegetable", "100g", 15.0, 0.7, 3.6, 0.1, 0.5, 0.3, 16.0, 0.0, 0.0, 7.0, 2.8, "Trapusha", "Sweet (Madhura)", "Cooling (Shita)", "Sweet (Madhura)", "V= P- K=", "Grishma, Sharad", classicalText);
        saveIfctItemIfAbsent("IFCT-C012", "Beetroot", "Vegetable", "100g", 43.0, 1.6, 9.6, 0.2, 2.8, 0.8, 16.0, 0.0, 0.0, 109.0, 4.9, "Palandu-Vesha", "Sweet (Madhura)", "Cooling (Shita)", "Sweet (Madhura)", "V- P= K+", "Hemanta, Shishira", classicalText);
        saveIfctItemIfAbsent("IFCT-C015", "Carrot (Gajar)", "Vegetable", "100g", 48.0, 0.9, 10.6, 0.2, 4.4, 1.0, 34.0, 0.0, 0.0, 19.0, 3.0, "Gunjana", "Sweet/Pungent", "Heating (Ushna)", "Madhura", "V- P+ K-", "Hemanta, Shishira", classicalText);
        saveIfctItemIfAbsent("IFCT-C016", "Fresh Green Peas (Matar)", "Vegetable", "100g", 81.0, 7.3, 11.9, 0.4, 6.3, 1.5, 25.0, 0.0, 0.0, 65.0, 40.0, "Kalaya / Harenuka", "Sweet/Astringent", "Cooling (Shita)", "Sweet (Madhura)", "V= P- K=", "Hemanta, Shishira", classicalText);
        saveIfctItemIfAbsent("IFCT-C017", "Ash Gourd (White Pumpkin)", "Vegetable", "100g", 13.0, 0.4, 3.0, 0.1, 1.1, 0.4, 19.0, 0.0, 0.0, 5.0, 13.0, "Kushmanda", "Sweet (Madhura)", "Cooling (Shita)", "Sweet (Madhura)", "V- P- K=", "Grishma, Sharad", classicalText);

        // 5. FRUITS
        saveIfctItemIfAbsent("IFCT-D001", "Pomegranate (Anar)", "Fruit", "100g", 83.0, 1.7, 18.7, 1.2, 4.0, 0.3, 10.0, 0.0, 0.0, 38.0, 10.2, "Dadima", "Sweet/Sour", "Cooling (Shita)", "Sweet (Madhura)", "V- P- K-", "Sharad, Vasanta", classicalText);
        saveIfctItemIfAbsent("IFCT-D004", "Indian Gooseberry (Amla)", "Fruit", "100g", 44.0, 0.9, 10.1, 0.6, 4.3, 1.2, 25.0, 0.0, 0.0, 6.0, 600.0, "Amalaki", "Sour/5-Tastes", "Cooling (Shita)", "Sweet (Madhura)", "V- P- K-", "Hemanta, Shishira", classicalText);
        saveIfctItemIfAbsent("IFCT-D007", "Raw Papaya", "Fruit", "100g", 32.0, 0.6, 7.2, 0.1, 2.6, 0.4, 24.0, 0.0, 0.0, 37.0, 57.0, "Erandakarkati", "Pungent/Bitter", "Heating (Ushna)", "Pungent (Katu)", "V- P+ K-", "Vasanta", classicalText);
        saveIfctItemIfAbsent("IFCT-D010", "Soaked Black Raisins", "Fruit", "100g", 299.0, 3.1, 79.0, 0.5, 3.7, 1.9, 50.0, 0.0, 0.0, 5.0, 2.3, "Draksha", "Sweet (Madhura)", "Cooling (Shita)", "Sweet (Madhura)", "V- P- K=", "Grishma, Sharad", classicalText);
        saveIfctItemIfAbsent("IFCT-D011", "Tender Coconut Water", "Fruit/Beverage", "100ml", 18.0, 0.3, 4.2, 0.0, 0.0, 0.1, 24.0, 0.0, 0.0, 3.0, 2.4, "Narikela Jala", "Sweet (Madhura)", "Cooling (Shita)", "Sweet (Madhura)", "V- P- K=", "Grishma, Sharad", classicalText);
        saveIfctItemIfAbsent("IFCT-D012", "Fresh Lemon Juice", "Fruit", "100ml", 22.0, 0.4, 6.9, 0.2, 0.3, 0.1, 6.0, 0.0, 0.0, 20.0, 48.2, "Nimbuka", "Sour (Amla)", "Cooling (Shita)", "Sweet (Madhura)", "V- P= K-", "Grishma, Sharad", classicalText);

        // 6. NUTS & SEEDS
        saveIfctItemIfAbsent("IFCT-G001", "White Sesame Seeds (Til)", "Nut/Seed", "100g", 573.0, 17.7, 23.4, 49.7, 11.8, 14.6, 975.0, 0.0, 0.0, 97.0, 0.0, "Tila", "Sweet/Bitter", "Heating (Ushna)", "Sweet (Madhura)", "V- P+ K+", "Hemanta, Shishira", classicalText);
        saveIfctItemIfAbsent("IFCT-G002", "Almonds (Soaked)", "Nut/Seed", "100g", 579.0, 21.2, 21.6, 49.9, 12.5, 3.7, 269.0, 0.0, 0.0, 44.0, 0.0, "Vatama", "Sweet (Madhura)", "Heating (Ushna)", "Sweet (Madhura)", "V- P= K+", "Hemanta, Shishira", classicalText);
        saveIfctItemIfAbsent("IFCT-G004", "Peanuts (Groundnut)", "Nut/Seed", "100g", 567.0, 25.8, 16.1, 49.2, 8.5, 4.6, 92.0, 0.0, 0.0, 240.0, 0.0, "Mundabi", "Sweet (Madhura)", "Heating (Ushna)", "Sweet (Madhura)", "V- P+ K+", "Hemanta", classicalText);
        saveIfctItemIfAbsent("IFCT-G005", "Sweet Basil (Sabja) Seeds", "Nut/Seed", "100g", 442.0, 14.8, 42.0, 5.5, 38.0, 15.0, 620.0, 0.0, 0.0, 30.0, 0.0, "Barbari / Sabja", "Sweet (Madhura)", "Cooling (Shita)", "Sweet (Madhura)", "V= P- K=", "Grishma, Sharad", classicalText);
        saveIfctItemIfAbsent("IFCT-G006", "Walnuts (Akhrot)", "Nut/Seed", "100g", 671.0, 14.9, 10.1, 64.3, 5.4, 2.9, 98.0, 0.0, 0.0, 98.0, 1.3, "Akshota", "Sweet (Madhura)", "Heating (Ushna)", "Sweet (Madhura)", "V- P+ K+", "Hemanta, Shishira", classicalText);
        saveIfctItemIfAbsent("IFCT-G007", "Pumpkin Seeds (Unsalted Pepitas)", "Nut/Seed", "100g", 574.0, 29.8, 14.7, 49.0, 6.5, 8.1, 52.0, 0.0, 0.0, 57.0, 1.9, "Kushmanda Bija", "Sweet (Madhura)", "Neutral (Sama)", "Sweet (Madhura)", "V- P= K=", "Sharad, Hemanta", classicalText);

        // 7. MILK & DAIRY
        saveIfctItemIfAbsent("IFCT-E001", "Whole Cow Milk", "Milk Product", "100g", 72.0, 3.2, 4.4, 4.1, 0.0, 0.1, 118.0, 0.4, 40.0, 5.0, 1.5, "Ksheera / Gavyam", "Sweet (Madhura)", "Cooling (Shita)", "Sweet (Madhura)", "V- P- K+", "Hemanta, Shishira, Grishma", classicalText);
        saveIfctItemIfAbsent("IFCT-E003", "Fresh Curd (Dahi)", "Milk Product", "100g", 98.0, 3.5, 4.7, 4.3, 0.0, 0.1, 121.0, 0.4, 10.0, 7.0, 0.5, "Dahi / Dadhi", "Sour (Amla)", "Heating (Ushna)", "Sour (Amla)", "V- P+ K+", "Hemanta, Shishira", classicalText);
        saveIfctItemIfAbsent("IFCT-E005", "Paneer (Cottage Cheese)", "Milk Product", "100g", 265.0, 18.3, 3.2, 20.8, 0.0, 0.2, 480.0, 0.8, 0.0, 12.0, 0.0, "Takrapindaka", "Sweet (Madhura)", "Cooling (Shita)", "Sweet (Madhura)", "V- P= K+", "Hemanta", classicalText);
        saveIfctItemIfAbsent("IFCT-E006", "Unsweetened Fortified Almond Milk", "Plant Milk", "100ml", 15.0, 0.6, 0.6, 1.2, 0.2, 0.3, 187.5, 0.5, 41.7, 0.0, 0.0, "Vatama Ksheera", "Sweet (Madhura)", "Neutral (Sama)", "Sweet (Madhura)", "V- P- K=", "All Seasons", classicalText);
        saveIfctItemIfAbsent("IFCT-E007", "Egg White (Raw)", "Egg/Animal", "100g", 52.0, 10.9, 0.7, 0.2, 0.0, 0.1, 7.0, 0.09, 0.0, 4.0, 0.0, "Anda Shweta", "Sweet (Madhura)", "Warming (Sama)", "Sweet (Madhura)", "V- P= K=", "All Seasons", classicalText);

        // 8. OIL & FATS
        saveIfctItemIfAbsent("IFCT-F001", "Cow Milk Ghee", "Oil/Fat", "100g", 899.0, 0.0, 0.0, 99.5, 0.0, 0.0, 2.0, 0.0, 15.0, 0.0, 0.0, "Ghrita", "Sweet (Madhura)", "Cooling (Shita)", "Sweet (Madhura)", "V- P- K=", "Sharad, Hemanta, Grishma", classicalText);
        saveIfctItemIfAbsent("IFCT-F002", "Sesame Oil", "Oil/Fat", "100g", 884.0, 0.0, 0.0, 100.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, "Tila Taila", "Sweet/Bitter", "Heating (Ushna)", "Sweet (Madhura)", "V- P+ K=", "Hemanta, Shishira", classicalText);
        saveIfctItemIfAbsent("IFCT-F003", "Mustard Oil", "Oil/Fat", "100g", 884.0, 0.0, 0.0, 100.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, "Sarshapa Taila", "Pungent (Katu)", "Heating (Ushna)", "Pungent (Katu)", "V- P+ K-", "Hemanta, Shishira", classicalText);

        // 9. SPICES & CONDIMENTS
        saveIfctItemIfAbsent("IFCT-H001", "Cumin Seeds (Jeera)", "Spice", "100g", 375.0, 17.8, 44.2, 22.3, 10.5, 66.4, 931.0, 0.0, 0.0, 10.0, 7.7, "Jiraka", "Pungent (Katu)", "Heating (Ushna)", "Pungent (Katu)", "V- P= K-", "Varsha, Sharad", classicalText);
        saveIfctItemIfAbsent("IFCT-H002", "Coriander Seeds (Dhania)", "Spice", "100g", 298.0, 12.4, 54.9, 17.8, 41.9, 16.3, 709.0, 0.0, 0.0, 0.0, 21.0, "Dhaniyaka", "Sweet/Astringent", "Cooling (Shita)", "Sweet (Madhura)", "V- P- K-", "Grishma, Sharad", classicalText);
        saveIfctItemIfAbsent("IFCT-H003", "Fennel Seeds (Saunf)", "Spice", "100g", 345.0, 15.8, 52.3, 14.9, 39.8, 18.5, 1196.0, 0.0, 0.0, 0.0, 21.0, "Shatapushpa", "Sweet/Pungent", "Cooling (Shita)", "Sweet (Madhura)", "V- P- K-", "Grishma, Sharad", classicalText);
        saveIfctItemIfAbsent("IFCT-H004", "Turmeric Powder (Haldi)", "Spice", "100g", 349.0, 7.8, 69.9, 9.9, 21.1, 41.4, 183.0, 0.0, 0.0, 0.0, 25.9, "Haridra", "Bitter/Pungent", "Heating (Ushna)", "Pungent (Katu)", "V- P= K-", "Hemanta, Shishira", classicalText);
        saveIfctItemIfAbsent("IFCT-H005", "Fresh Ginger (Adrak)", "Spice", "100g", 67.0, 2.3, 12.3, 0.9, 2.4, 3.5, 20.0, 0.0, 0.0, 11.0, 6.0, "Ardraka", "Pungent (Katu)", "Heating (Ushna)", "Madhura", "V- P+ K-", "Hemanta, Shishira", classicalText);
        saveIfctItemIfAbsent("IFCT-H006", "Raw Jaggery (Gur)", "Sweetener", "100g", 383.0, 0.4, 98.0, 0.1, 0.0, 11.0, 80.0, 0.0, 0.0, 1.0, 0.0, "Guda", "Sweet (Madhura)", "Heating (Ushna)", "Sweet (Madhura)", "V- P+ K+", "Hemanta, Shishira", classicalText);
        saveIfctItemIfAbsent("IFCT-H007", "Pure Raw Honey", "Sweetener", "100g", 304.0, 0.3, 82.4, 0.0, 0.2, 0.4, 6.0, 0.0, 0.0, 2.0, 0.5, "Madhu", "Sweet/Astringent", "Heating (Ushna)", "Pungent (Katu)", "V= P= K-", "Vasanta, Varsha", classicalText);
        saveIfctItemIfAbsent("IFCT-H008", "Ajwain / Carom Seeds (Omum)", "Spice", "100g", 357.0, 15.9, 24.5, 21.1, 20.6, 12.5, 1420.0, 0.0, 0.0, 0.0, 0.0, "Yavani", "Pungent/Bitter", "Heating (Ushna)", "Pungent (Katu)", "V- P+ K-", "Hemanta, Shishira", classicalText);
        saveIfctItemIfAbsent("IFCT-H009", "Mustard Seeds (Rai)", "Spice", "100g", 510.0, 19.5, 16.8, 40.2, 14.1, 13.5, 402.0, 0.0, 0.0, 162.0, 0.0, "Rajika / Sarshapa", "Pungent (Katu)", "Heating (Ushna)", "Pungent (Katu)", "V- P+ K-", "Hemanta, Shishira", classicalText);
        saveIfctItemIfAbsent("IFCT-H010", "Green Cardamom (Elaichi)", "Spice", "100g", 311.0, 10.8, 68.5, 6.7, 28.0, 14.0, 383.0, 0.0, 0.0, 0.0, 21.0, "Ela", "Pungent/Sweet", "Cooling (Shita)", "Sweet (Madhura)", "V- P- K-", "Grishma, Sharad", classicalText);
        saveIfctItemIfAbsent("IFCT-H011", "Sambar Spice Blend", "Spice", "100g", 340.0, 12.5, 50.0, 14.0, 25.0, 20.0, 450.0, 0.0, 0.0, 15.0, 5.0, "Vyanjana Churna", "Pungent (Katu)", "Heating (Ushna)", "Pungent (Katu)", "V- P+ K-", "All Seasons", classicalText);
        saveIfctItemIfAbsent("IFCT-H012", "Hing (Asafoetida)", "Spice", "100g", 297.0, 4.0, 67.8, 1.1, 4.1, 39.4, 690.0, 0.0, 0.0, 0.0, 0.0, "Hingu", "Pungent (Katu)", "Heating (Ushna)", "Pungent (Katu)", "V- P+ K-", "Hemanta, Varsha", classicalText);
        saveIfctItemIfAbsent("IFCT-H013", "Black Pepper (Kali Mirch)", "Spice", "100g", 251.0, 10.4, 64.0, 3.3, 25.3, 9.7, 443.0, 0.0, 0.0, 17.0, 0.0, "Maricha", "Pungent (Katu)", "Heating (Ushna)", "Pungent (Katu)", "V- P+ K-", "Hemanta, Shishira", classicalText);
    }

    private void seedFoodItems() {
        List<FoodItem> items = List.of(
                buildFood("Warm Cow Milk", "Cow Milk,Fresh Milk,Milk,Doodh,Ksheera,Warm Milk", "Dairy and Milk Products", "Dairy",
                        "Madhura (Sweet)", "Guru (Heavy), Snigdha", "Shita (Cooling)", "Madhura", "V- P- K+",
                        "IFCT 2017 / 100ml: ~67 kcal, 3.2g protein, 4.1g fat, 120mg calcium", "Milk protein allergen; contains lactose"),
                buildFood("Curd", "Yogurt,Yoghurt,Dahi,Dadhi,Plain Curd", "Dairy and Milk Products", "Fermented Dairy",
                        "Amla (Sour), Madhura", "Guru (Heavy), Abhishyandi", "Ushna (Heating)", "Amla", "V- P+ K+",
                        "IFCT 2017 / 100g: ~60 kcal, 3.1g protein, 149mg calcium, probiotics", "Dairy milk protein allergen"),
                buildFood("Paneer", "Cottage Cheese,Chenna,Panir", "Dairy and Milk Products", "Fresh Dairy Cheese",
                        "Madhura", "Guru, Snigdha", "Shita (Cooling)", "Madhura", "V- P- K+",
                        "IFCT 2017 / 100g: ~265 kcal, 18g protein, 208mg calcium", "Dairy milk protein allergen"),
                buildFood("Banana", "Ripe Banana,Kela,Kadali,Bananas", "Fruits", "Fruit",
                        "Madhura, Kashaya", "Guru, Picchila", "Shita (Cooling)", "Amla / Madhura", "V- P- K+",
                        "IFCT 2017 / 100g: ~110 kcal, potassium 358mg, vitamin B6", "None commonly flagged"),
                buildFood("Mango", "Ripe Mango,Aam,Amra,Mangoes", "Fruits", "Fruit",
                        "Madhura", "Guru, Snigdha", "Ushna (Mild Warming when ripe)", "Madhura", "V- P= K+",
                        "IFCT 2017 / 100g: ~60 kcal, beta-carotene, vitamin C", "None commonly flagged"),
                buildFood("Orange", "Santra,Citrus Orange,Mosambi,Oranges", "Fruits", "Citrus Fruit",
                        "Amla, Madhura", "Laghu", "Ushna / Mild", "Amla", "V- P+ K-",
                        "IFCT 2017 / 100g: vitamin C ~53mg, folate", "None commonly flagged"),
                buildFood("Lemon", "Nimbu,Lime,Lemon Juice,Lemons", "Fruits", "Citrus Condiment",
                        "Amla (Sour)", "Laghu, Tikshna", "Ushna", "Amla", "V- P+ K-",
                        "IFCT 2017 / 100g: vitamin C ~39mg, citric acid", "None commonly flagged"),
                buildFood("Dates", "Date,Khajoor,Kharjura,Dry Dates", "Fruits", "Dried Fruit",
                        "Madhura", "Guru, Snigdha", "Shita (Cooling)", "Madhura", "V- P- K+",
                        "IFCT 2017 / 100g: ~277 kcal, potassium 656mg, iron 1.0mg", "None commonly flagged"),
                buildFood("Rice", "Cooked Rice,White Rice,Steamed Rice,Bhat,Chawal", "Cereals and Grains", "Cereal Grain",
                        "Madhura", "Laghu, Snigdha", "Shita (Cooling)", "Madhura", "V- P- K=",
                        "IFCT 2017 / 100g raw: ~350 kcal, methionine-containing starch", "Naturally gluten-free"),
                buildFood("Wheat", "Whole Wheat,Atta,Gehun", "Cereals and Grains", "Cereal Grain",
                        "Madhura", "Guru, Snigdha", "Shita", "Madhura", "V- P- K+",
                        "IFCT 2017 / 100g: ~320 kcal, 11g protein, dietary fiber", "Contains wheat gluten"),
                buildFood("Chapati", "Roti,Phulka,Wheat Flatbread,Chapatti,Chappati", "Cereals and Grains", "Whole-Wheat Flatbread Dish",
                        "Madhura", "Guru to Balanced", "Shita", "Madhura", "V- P- K=",
                        "1 whole wheat roti: ~85 kcal, 3g protein, fiber", "Contains wheat gluten"),
                buildFood("Dal", "Daal,Dhal,Toor Dal,Arhar Dal,Masoor Dal,Lentils,Cooked Dal", "Pulses and Legumes", "Legume / Dal",
                        "Madhura, Kashaya", "Laghu to Moderate, Ruksha", "Balanced", "Madhura", "V= P- K-",
                        "IFCT 2017 / 100g dry: ~330 kcal, 22-24g lysine-rich protein", "Legume family"),
                buildFood("Yellow Moong Dal", "Moong Dal,Mung Bean,Mudga", "Pulses and Legumes", "Plant-Based Pulse",
                        "Madhura, Kashaya", "Laghu (Light), Ruksha", "Shita (Cooling)", "Madhura", "V= P- K-",
                        "IFCT 2017 / 100g raw: ~325 kcal, 24g protein, 3.5mg iron", "Legume family"),
                buildFood("Urad Dal", "Black Gram,Masha,Split Black Lentil", "Pulses and Legumes", "Heavy Legume",
                        "Madhura", "Guru (Very Heavy), Snigdha", "Ushna (Heating)", "Madhura", "V- P+ K+",
                        "IFCT 2017 / 100g raw: ~340 kcal, 24g protein, calcium", "Fermentable oligosaccharides"),
                buildFood("Freshwater Fish", "Fish,Matsya,River Fish,Rohu,Sea Fish", "Fish and Seafood", "Animal Protein (Seafood)",
                        "Madhura, Lavana", "Guru, Snigdha", "Ushna (Heating)", "Madhura", "V- P+ K+",
                        "IFCT 2017 / 100g: ~110 kcal, 19g protein, omega-3 EPA/DHA", "Major finfish allergen"),
                buildFood("Chicken", "Poultry,Kukkuta,Cooked Chicken", "Meat and Poultry", "Poultry",
                        "Madhura", "Guru, Snigdha", "Ushna (Heating)", "Madhura", "V- P+ K+",
                        "IFCT 2017 / 100g: ~165 kcal, 25g protein, niacin", "Cook to >=74C per WHO food safety"),
                buildFood("Pure Raw Honey", "Honey,Madhu,Raw Honey,Shahad", "Sweeteners", "Natural Sweetener",
                        "Madhura, Kashaya", "Laghu, Ruksha", "Ushna / Yogavahi", "Katu / Madhura", "V= P= K-",
                        "IFCT 2017 / 100g: ~304 kcal, fructose/glucose polyphenols", "Avoid raw honey in infants <12 months"),
                buildFood("A2 Cow Ghee", "Ghee,Ghrita,Clarified Butter,Cow Ghee", "Oils and Fats", "Dairy Fat",
                        "Madhura", "Snigdha, Mridu", "Shita (Cooling)", "Madhura", "V- P- K=",
                        "IFCT 2017 / 100g: ~900 kcal, butyrate, fat-soluble vitamins A/E", "Trace dairy proteins"),
                buildFood("Almonds", "Almond,Badam,Soaked Almonds", "Nuts and Seeds", "Tree Nut",
                        "Madhura", "Guru, Snigdha", "Ushna", "Madhura", "V- P= K+",
                        "IFCT 2017 / 100g: vitamin E 25mg, protein 21g, monounsaturated fat", "Major tree nut allergen"),
                buildFood("Cucumber", "Kheera,Khira,Kakdi,Cucumbers", "Vegetables", "Hydrating Vegetable",
                        "Madhura", "Laghu, Snigdha", "Shita (Cooling)", "Madhura", "V= P- K+",
                        "IFCT 2017 / 100g: 95% water, potassium 147mg", "None commonly flagged"),
                buildFood("Tomato", "Tamatar,Tomatoes,Cooked Tomato", "Vegetables", "Culinary Vegetable",
                        "Amla, Madhura", "Laghu", "Ushna / Balanced", "Amla", "V- P+ K=",
                        "IFCT 2017 / 100g: lycopene, vitamin C 27mg", "None commonly flagged"),
                buildFood("Fresh Spinach (Palak)", "Spinach,Palak,Palakya", "Vegetables", "Leafy Vegetable",
                        "Kashaya, Tikta", "Laghu, Ruksha", "Shita (Cooling)", "Katu", "V+ P- K-",
                        "IFCT 2017 / 100g: 2.7mg non-heme iron, folate, oxalates", "Contains dietary oxalates"),
                buildFood("Tea", "Chai,Black Tea,Green Tea,Masala Chai", "Beverages", "Caffeinated Beverage",
                        "Kashaya, Tikta", "Laghu, Ruksha", "Ushna", "Katu", "V+ P+ K-",
                        "Polyphenol catechins, tannins & caffeine", "Tannins inhibit dietary non-heme iron uptake"),
                buildFood("Radish", "Mooli,Muli,Mulaka", "Vegetables", "Root Vegetable",
                        "Katu, Tikta", "Tikshna, Ruksha", "Ushna (Heating)", "Katu", "V- P+ K-",
                        "IFCT 2017 / 100g: vitamin C, glucosinolates, fiber", "None commonly flagged"),
                buildFood("Boiled Warm Water", "Hot Water,Boiling Water,Ushnodaka", "Beverages", "Beverage",
                        "Avyakta", "Laghu", "Ushna (Thermal Heat)", "Madhura", "V- P= K-",
                        "0 kcal hydration medium", "None")
        );
        foodItemRepository.saveAll(items);
    }

    private FoodItem buildFood(String name, String altNames, String category, String foodType,
                               String rasa, String guna, String virya, String vipaka, String dosha,
                               String nutrition, String allergen) {
        return FoodItem.builder()
                .name(name)
                .alternativeNames(altNames)
                .category(category)
                .foodType(foodType)
                .rasa(rasa)
                .guna(guna)
                .virya(virya)
                .vipaka(vipaka)
                .doshaEffect(dosha)
                .nutritionalInfo(nutrition)
                .allergenInfo(allergen)
                .dataSource("Charaka Samhita & ICMR-NIN IFCT 2017 / Dietary Guidelines 2024")
                .build();
    }

    private void seedViruddhaCombinations() {
        FoodItem milk = foodItemRepository.findByNameIgnoreCase("Warm Cow Milk").orElse(null);
        FoodItem fish = foodItemRepository.findByNameIgnoreCase("Freshwater Fish").orElse(null);
        FoodItem honey = foodItemRepository.findByNameIgnoreCase("Pure Raw Honey").orElse(null);
        FoodItem ghee = foodItemRepository.findByNameIgnoreCase("A2 Cow Ghee").orElse(null);
        FoodItem hotWater = foodItemRepository.findByNameIgnoreCase("Boiled Warm Water").orElse(null);
        FoodItem banana = foodItemRepository.findByNameIgnoreCase("Banana").orElse(null);
        FoodItem dates = foodItemRepository.findByNameIgnoreCase("Dates").orElse(null);
        FoodItem almonds = foodItemRepository.findByNameIgnoreCase("Almonds").orElse(null);
        FoodItem spinach = foodItemRepository.findByNameIgnoreCase("Fresh Spinach (Palak)").orElse(null);
        FoodItem lemon = foodItemRepository.findByNameIgnoreCase("Lemon").orElse(null);
        FoodItem tea = foodItemRepository.findByNameIgnoreCase("Tea").orElse(null);
        FoodItem rice = foodItemRepository.findByNameIgnoreCase("Rice").orElse(null);
        FoodItem dal = foodItemRepository.findByNameIgnoreCase("Dal").orElse(null);
        FoodItem curd = foodItemRepository.findByNameIgnoreCase("Curd").orElse(null);
        FoodItem cucumber = foodItemRepository.findByNameIgnoreCase("Cucumber").orElse(null);
        FoodItem tomato = foodItemRepository.findByNameIgnoreCase("Tomato").orElse(null);
        FoodItem chapati = foodItemRepository.findByNameIgnoreCase("Chapati").orElse(null);

        saveRule(milk, fish, "Samyoga Viruddha & Virya Viruddha", "NO_ESTABLISHED_HARM",
                "Charaka Samhita lists Shita milk with Ushna fish as Viruddha Ahara; modern clinical research establishes no universal chemical toxin outside individual fish/milk allergies.",
                "Allergens: cow milk protein and finfish are major allergens.",
                "Separate dairy milk and fish into different meals or use coconut milk in fish curries.",
                "Charaka Samhita", "Sutra Sthana, Chapter 26", "https://www.carakasamhitaonline.com/index.php/Viruddha_Ahara");
        saveRule(milk, banana, "Samyoga & Guru Viruddha Caution", "NO_ESTABLISHED_HARM",
                "Traditionally avoided chilled together for mucus/Kapha heaviness; harmless and nutritious (potassium, calcium, protein) in modern nutrition if lactose-tolerant.",
                "Digestive heaviness in lactose intolerance or weak Agni.",
                "Use almond milk or spices (cardamom/ginger), or eat bananas and milk separately.",
                "Charaka Samhita & ICMR-NIN", "Sutra Sthana Ch. 26", "https://www.carakasamhitaonline.com/index.php/Viruddha_Ahara");
        saveRule(milk, dates, "Compatible (Brimhana Rasayana)", "COMPLEMENTARY_BENEFIT",
                "Both share Shita Virya and Madhura sweet properties classically prized for strength; supplies potassium, fiber, calcium, and protein.",
                "Moderate date count in diabetes; milk contains lactose.",
                "Simmer 2-3 pitted dates in warm milk with cardamom.",
                "Bhavaprakasha & ICMR-NIN", "Phala-Ksheera Context", "https://ccras.nic.in/services/literary-research/");
        saveRule(milk, almonds, "Compatible (Badam-Ksheera Tonic)", "COMPLEMENTARY_BENEFIT",
                "Nourishing traditional Vata-Pitta tonic; milk lipids support fat-soluble Vitamin E absorption from almonds.",
                "Major allergens: tree nuts (almond) and cow milk.",
                "Soak overnight and peel almonds before blending into warm milk.",
                "Bhavaprakasha & IFCT 2017", "Dietary Rasayana", "https://www.nin.res.in/dietaryguidelines/");
        saveRule(spinach, lemon, "Compatible (Digestive Balance)", "COMPLEMENTARY_BENEFIT",
                "Vitamin C and citric acid in fresh lemon juice significantly increase plant non-heme iron absorption from spinach.",
                "High dietary oxalates in spinach for stone-prone individuals.",
                "Squeeze fresh lemon over cooked spinach right before eating.",
                "ICMR-NIN Dietary Guidelines", "Nutrient Bioavailability (2024)", "https://www.nin.res.in/dietaryguidelines/");
        saveRule(tea, spinach, "No Classical Samhita Rule", "ESTABLISHED_CONCERN",
                "Tea polyphenolic tannins strongly chelate non-heme iron from leafy vegetables, lowering iron absorption by 50-60%.",
                "Preventable reduction in dietary iron bioavailability.",
                "Maintain a 45-60 minute gap between tea/coffee and iron-rich meals.",
                "ICMR-NIN Dietary Guidelines", "Tea/Coffee & Anemia Prevention (2024)", "https://www.nin.res.in/dietaryguidelines/");
        saveRule(rice, dal, "Compatible (Pathya Staple)", "COMPLEMENTARY_BENEFIT",
                "Cereal methionine complements pulse lysine to provide a complete essential amino acid profile alongside gentle digestibility.",
                "Minimal concerns; add lemon/greens for iron bioavailability.",
                "Pre-soak dal briefly and temper with cumin and ginger.",
                "Charaka Samhita & ICMR-NIN", "Balanced Meal Plate (2024)", "https://www.nin.res.in/dietaryguidelines/");
        saveRule(chapati, dal, "Compatible (Balanced Staple)", "COMPLEMENTARY_BENEFIT",
                "Whole-wheat flatbread and cooked lentils deliver balanced complex carbohydrates, fiber, and complete protein complementarity.",
                "Wheat contains gluten (avoid in celiac disease).",
                "Serve with cucumber/tomato salad and lemon.",
                "ICMR-NIN Dietary Guidelines", "Cereal + Pulse Ratio (2024)", "https://www.nin.res.in/dietaryguidelines/");
        saveRule(rice, curd, "Compatible (Daytime Probiotic Meal)", "COMPLEMENTARY_BENEFIT",
                "Soothing probiotic and carbohydrate staple traditionally preferred during daytime meals with ginger/mustard tempering.",
                "Avoid heavy cold curd late at night if prone to nasal congestion.",
                "Enjoy fresh at lunch tempered with ginger and curry leaves.",
                "Ashtanga Hridaya & ICMR-NIN", "Dadhi Varga", "https://ccras.nic.in/services/literary-research/");
        saveRule(cucumber, tomato, "Compatible (Fresh Hydrating Salad)", "COMPLEMENTARY_BENEFIT",
                "Both are safe, low-calorie hydrating vegetables supplying lycopene, vitamin C, potassium, and fiber; no classical Viruddha exists.",
                "Eat fresh rather than chilled late at night for sensitive Vata digestion.",
                "Season lightly with lemon and black pepper at lunch.",
                "ICMR-NIN Dietary Guidelines", "Daily Vegetables Guidance (2024)", "https://www.nin.res.in/dietaryguidelines/");
        saveRule(curd, cucumber, "Compatible (Cooling Summer Raita)", "COMPLEMENTARY_BENEFIT",
                "Hydrating cucumber plus probiotic yogurt supplies potassium, electrolytes, and live cultures when taken fresh during daytime.",
                "Dairy protein allergen applies; avoid late-night chilled servings if Kapha-prone.",
                "Season with roasted cumin and mint at lunch.",
                "Ashtanga Hridaya & ICMR-NIN", "Dadhi Context", "https://www.nin.res.in/dietaryguidelines/");
        saveRule(honey, hotWater, "Samskara Viruddha & Paka Viruddha", "LIMITED_OR_EMERGING",
                "Heating raw honey degrades natural enzymes and elevates hydroxymethylfurfural (HMF), flagged in both Ayurveda and honey quality chemistry.",
                "Avoid boiling honey; never give honey to infants <12 months.",
                "Allow boiled water to cool to lukewarm (~40C) before stirring in honey.",
                "Charaka Samhita", "Sutra Sthana, Chapter 26", "https://www.carakasamhitaonline.com/index.php/Viruddha_Ahara");
        saveRule(honey, ghee, "Matra Viruddha (Strictly Equal Weight)", "INSUFFICIENT_EVIDENCE",
                "Charaka Samhita prohibits honey and ghee ONLY in equal weight ratios (Samamatra); unequal ratios are compatible traditionally, and clinical toxicity is unproven.",
                "Applies strictly to 1:1 equal weight mixtures.",
                "Use clearly unequal portions at room/lukewarm temperature.",
                "Charaka Samhita", "Sutra Sthana, Chapter 26", "https://www.carakasamhitaonline.com/index.php/Viruddha_Ahara");
    }

    private void saveRule(FoodItem a, FoodItem b, String ayurClass, String modernClass,
                          String explanation, String concerns, String precautions,
                          String sourceName, String section, String url) {
        if (a == null || b == null) return;
        ViruddhaCombination combo = ViruddhaCombination.builder()
                .foodA(a)
                .foodB(b)
                .incompatibilityType(ayurClass)
                .ayurvedicClassification(ayurClass)
                .modernEvidenceClassification(modernClass)
                .healthHazardReason(explanation)
                .explanation(explanation)
                .potentialConcerns(concerns)
                .antidoteRecommendation(precautions)
                .precautions(precautions)
                .evidenceConfidence("Curated reference rule")
                .sourceName(sourceName)
                .sourceChapterSection(section)
                .referenceUrl(url)
                .lastVerifiedDate("2026-12-03")
                .reviewerStatus("VERIFIED")
                .build();
        viruddhaCombinationRepository.save(combo);
    }

    private void seedRecipes() {
        Recipe khichdi = Recipe.builder()
                .title("Tridoshic Moong Dal Khichdi with Steamed Lauki & Cow Ghee")
                .description("A traditional khichdi prepared with equal parts (by dry weight) split yellow moong dal and aged parboiled rice cooked with bottle gourd (lauki), cumin seeds, turmeric, hing, limited rock salt, and measured A2 cow ghee.")
                .mealType(MealType.LUNCH)
                .suitableDosha(DoshaType.TRIDOSHA)
                .suitableSeason(RituSeason.VARSHA)
                .prepTimeMins(25)
                .costPerServingInr(45.0)
                .calories(371.3)
                .proteinGrams(13.8)
                .carbsGrams(60.1)
                .fatGrams(8.7)
                .ironMg(3.6)
                .instructions("1. Measure equal parts by dry weight of split yellow moong dal (40 g) and aged parboiled rice (40 g), then wash thoroughly in clean water.\n"
                        + "2. Warm 1 tsp (5 g) A2 cow ghee in a pot; temper cumin seeds (1.5 g), a small pinch of hing (0.2 g), and turmeric (1 g).\n"
                        + "3. Stir in diced or grated bottle gourd (lauki, 100 g), washed split yellow moong dal, aged parboiled rice, limited rock salt (1 g), and 650 ml (~2.75 cups) water.\n"
                        + "4. Pressure cook 3\u20134 whistles until soft and thoroughly cooked; top with 1/2 tsp (2.5 g) A2 cow ghee and serve warm.")
                .suitableDiseaseConditions("Suitable: Hypertension (can fit into a balanced lower-sodium diet when added salt is limited) | Conditional: GERD (a mild preparation may be tolerated, but ghee and individual food triggers should be considered); IBS (individual tolerance to moong dal and portion sizes varies); Diabetes (rice contributes carbohydrates, so serving size and blood glucose response must be considered); Digestive Recovery (soft texture may be suitable during some recovery periods, depending on the underlying condition and dietary requirements)")
                .suitableWomensHealthStage("Primary: Pregnancy (conditional on food hygiene and individual nutritional needs); Postpartum (as part of a varied balanced diet); Menstruation (as a general balanced meal) | Conditional: Anemia (moong provides some non-heme iron, but this recipe should not be marketed as an anemia treatment or a particularly iron-rich meal)")
                .build();

        Recipe ragiPorridge = Recipe.builder()
                .title("Calcium-Rich Warm Ragi (Finger Millet) Porridge")
                .description("Freshly prepared sprouted finger millet cooked gently with water or unsweetened fortified almond milk, aromatic green cardamom and soaked almonds.")
                .mealType(MealType.BREAKFAST)
                .suitableDosha(DoshaType.VATA)
                .suitableSeason(RituSeason.HEMANTA)
                .prepTimeMins(15)
                .costPerServingInr(25.0)
                .calories(218.7)
                .proteinGrams(5.8)
                .carbsGrams(25.5)
                .fatGrams(10.8)
                .ironMg(2.3)
                .instructions("1. Whisk 3 tablespoons of sprouted ragi flour in \u00bc cup water to create a lump-free slurry.\n"
                        + "2. Bring 1 cup of water or unsweetened fortified almond milk to a gentle boil with crushed green cardamom.\n"
                        + "3. Slowly add the ragi slurry while continuously whisking.\n"
                        + "4. Cook for 6\u20137 minutes on low heat until smooth, glossy and fully cooked.\n"
                        + "5. Top with sliced soaked and peeled almonds.\n"
                        + "6. Serve warm.")
                .suitableDiseaseConditions("Hypertension; Anemia (as a supplementary source of nutrients); Bone Health; Diabetes (with portion and carbohydrate monitoring)")
                .suitableWomensHealthStage("Pregnancy \u2013 Balanced breakfast option (does not treat pregnancy deficiencies); Menopause \u2013 Calcium & magnesium dietary support; Anemia \u2013 Supplementary iron source; PCOS \u2013 Portion-monitored whole-grain breakfast.")
                .build();

        Recipe herbalTea = Recipe.builder()
                .title("CCF Tea (Cumin, Coriander, Fennel)")
                .description("Ayurvedic digestive elixir that balances all 3 doshas and promotes detox.")
                .mealType(MealType.EVENING_SNACK)
                .suitableDosha(DoshaType.TRIDOSHA)
                .suitableSeason(RituSeason.GRISHMA)
                .prepTimeMins(10)
                .costPerServingInr(10.0)
                .calories(15.0)
                .proteinGrams(0.2)
                .carbsGrams(2.0)
                .fatGrams(0.1)
                .ironMg(1.1)
                .instructions("1. Boil 1/2 tsp each of whole cumin, coriander, and fennel seeds in 3 cups water for 5 minutes.\n2. Strain and sip warm.")
                .suitableDiseaseConditions("GERD, IBS, Thyroid")
                .suitableWomensHealthStage("PCOS, Menstruation")
                .build();

        recipeRepository.saveAll(List.of(khichdi, ragiPorridge, herbalTea));
    }

    private void seedDemoUser() {
        User demoUser = User.builder()
                .email("demo@ayurwell.com")
                .password(passwordEncoder.encode("Password123!"))
                .fullName("AyurWell Demo Practitioner")
                .role("ROLE_USER")
                .active(true)
                .build();

        User savedUser = userRepository.save(demoUser);

        UserProfile profile = UserProfile.builder()
                .user(savedUser)
                .age(28)
                .gender("FEMALE")
                .weightKg(62.0)
                .heightCm(165.0)
                .activityLevel("Moderately Active")
                .budgetPerDayInr(250.0)
                .primaryHealthGoal("Immunity & Hormonal Balance")
                .primaryDosha(DoshaType.PITTA)
                .digestiveFireAgni(com.ayurwell.enums.AgniType.SAMA)
                .targetDiseaseCondition("GERD")
                .profileCompleted(true)
                .build();

        userProfileRepository.save(profile);

        // Seed Demo Dosha Assessment
        DoshaAssessment assessment = DoshaAssessment.builder()
                .user(savedUser)
                .vataScore(4)
                .pittaScore(7)
                .kaphaScore(3)
                .primaryPrakriti(DoshaType.PITTA)
                .secondaryPrakriti(DoshaType.VATA)
                .build();
        doshaAssessmentRepository.save(assessment);

        // Seed Demo Meal Plan
        MealPlan plan = MealPlan.builder()
                .user(savedUser)
                .planName("GERD & Pitta Pacifying Ayurvedic Diet")
                .targetDisease("GERD")
                .season("VASANTA")
                .womensHealthStage("NONE")
                .totalDailyBudgetInr(160.0)
                .totalDailyCalories(1850.0)
                .ayurvedicNutritionScore(92)
                .build();
        mealPlanRepository.save(plan);

        // Seed Default Reminders
        Reminder r1 = Reminder.builder()
                .user(savedUser)
                .title("Ushapan (Morning Warm Water)")
                .reminderTime(LocalTime.of(7, 0))
                .category("HYDRATION")
                .description("Sip 2 glasses of warm water stored in a copper vessel to stimulate Agni.")
                .enabled(true)
                .build();

        Reminder r2 = Reminder.builder()
                .user(savedUser)
                .title("Mid-Day Pitta-Pacifying Meal")
                .reminderTime(LocalTime.of(12, 30))
                .category("MEAL")
                .description("Eat your primary meal when the sun and digestive fire (Agni) are strongest.")
                .enabled(true)
                .build();

        Reminder r3 = Reminder.builder()
                .user(savedUser)
                .title("Evening Herbal CCF Tea")
                .reminderTime(LocalTime.of(17, 30))
                .category("HERBAL_TEA")
                .description("Sip warm cumin-coriander-fennel tea to clear evening metabolic toxins.")
                .enabled(true)
                .build();

        reminderRepository.saveAll(List.of(r1, r2, r3));
    }
}
