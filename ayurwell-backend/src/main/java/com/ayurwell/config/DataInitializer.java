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

        if (!userRepository.existsByEmail("demo@ayurwell.com")) {
            seedDemoUser();
        }
    }

    private void relaxLegacyMealTypeCheckConstraints() {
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

        // 2. PULSES & LEGUMES
        saveIfctItemIfAbsent("IFCT-B001", "Yellow Moong Dal (Split)", "Pulse", "100g", 348.0, 24.5, 59.9, 1.2, 8.2, 3.9, 75.0, 0.0, 0.0, 140.0, 0.0, "Mudga", "Sweet/Astringent", "Cooling (Shita)", "Sweet (Madhura)", "V= P- K-", "Varsha, Sharad, Vasanta", classicalText);
        saveIfctItemIfAbsent("IFCT-B002", "Bengal Gram (Chana)", "Pulse", "100g", 360.0, 17.1, 60.9, 5.3, 25.2, 4.6, 56.0, 0.0, 0.0, 186.0, 0.0, "Chanaka", "Sweet/Astringent", "Cooling (Shita)", "Pungent (Katu)", "V+ P- K-", "Vasanta, Grishma", classicalText);
        saveIfctItemIfAbsent("IFCT-B003", "Black Gram (Urad Dal)", "Pulse", "100g", 341.0, 25.2, 59.6, 1.4, 18.3, 7.5, 130.0, 0.0, 0.0, 132.0, 0.0, "Masha", "Sweet (Madhura)", "Heating (Ushna)", "Sweet (Madhura)", "V- P+ K+", "Hemanta, Shishira", classicalText);
        saveIfctItemIfAbsent("IFCT-B004", "Red Gram (Tur Dal)", "Pulse", "100g", 335.0, 22.3, 62.1, 1.7, 15.0, 5.2, 73.0, 0.0, 0.0, 103.0, 0.0, "Adhaki", "Sweet/Astringent", "Cooling (Shita)", "Katu (Pungent)", "V+ P- K-", "Vasanta, Sharad", classicalText);
        saveIfctItemIfAbsent("IFCT-B005", "Kidney Beans (Rajma)", "Pulse", "100g", 346.0, 22.9, 60.6, 1.3, 24.9, 5.1, 138.0, 0.0, 0.0, 394.0, 0.0, "Rajamasha", "Sweet/Astringent", "Cooling (Shita)", "Sweet (Madhura)", "V+ P- K+", "Hemanta", classicalText);

        // 3. GREEN LEAFY VEGETABLES
        saveIfctItemIfAbsent("IFCT-C001", "Fenugreek Leaves (Methi)", "Green Leafy Veg", "100g", 49.0, 4.4, 6.0, 0.9, 4.9, 6.5, 395.0, 0.0, 0.0, 84.0, 52.0, "Methika", "Bitter (Tikta)", "Heating (Ushna)", "Pungent (Katu)", "V- P+ K-", "Hemanta, Shishira", classicalText);
        saveIfctItemIfAbsent("IFCT-C002", "Spinach (Palak)", "Green Leafy Veg", "100g", 26.0, 2.0, 2.9, 0.7, 2.5, 1.1, 73.0, 0.0, 0.0, 142.0, 28.0, "Palankya", "Astringent/Bitter", "Cooling (Shita)", "Pungent (Katu)", "V+ P- K-", "Vasanta, Hemanta", classicalText);
        saveIfctItemIfAbsent("IFCT-C003", "Coriander Leaves", "Green Leafy Veg", "100g", 31.0, 3.3, 3.7, 0.6, 4.4, 1.4, 91.0, 0.0, 0.0, 95.0, 135.0, "Dhaniyaka Patra", "Astringent/Sweet", "Cooling (Shita)", "Sweet (Madhura)", "V- P- K-", "Grishma, Sharad", classicalText);

        // 4. OTHER VEGETABLES
        saveIfctItemIfAbsent("IFCT-C005", "Bottle Gourd (Lauki)", "Vegetable", "100g", 15.0, 0.6, 3.4, 0.1, 0.6, 0.2, 26.0, 0.0, 0.0, 6.0, 10.1, "Alabu", "Sweet (Madhura)", "Cooling (Shita)", "Sweet (Madhura)", "V= P- K-", "Grishma, Varsha", classicalText);
        saveIfctItemIfAbsent("IFCT-C009", "Bitter Gourd (Karela)", "Vegetable", "100g", 17.0, 1.0, 3.7, 0.1, 2.8, 0.4, 19.0, 0.0, 0.0, 72.0, 84.0, "Karavella", "Bitter (Tikta)", "Heating (Ushna)", "Pungent (Katu)", "V+ P- K-", "Varsha, Sharad", classicalText);
        saveIfctItemIfAbsent("IFCT-C012", "Beetroot", "Vegetable", "100g", 43.0, 1.6, 9.6, 0.2, 2.8, 0.8, 16.0, 0.0, 0.0, 109.0, 4.9, "Palandu-Vesha", "Sweet (Madhura)", "Cooling (Shita)", "Sweet (Madhura)", "V- P= K+", "Hemanta, Shishira", classicalText);
        saveIfctItemIfAbsent("IFCT-C015", "Carrot (Gajar)", "Vegetable", "100g", 48.0, 0.9, 10.6, 0.2, 4.4, 1.0, 34.0, 0.0, 0.0, 19.0, 3.0, "Gunjana", "Sweet/Pungent", "Heating (Ushna)", "Madhura", "V- P+ K-", "Hemanta, Shishira", classicalText);

        // 5. FRUITS
        saveIfctItemIfAbsent("IFCT-D001", "Pomegranate (Anar)", "Fruit", "100g", 83.0, 1.7, 18.7, 1.2, 4.0, 0.3, 10.0, 0.0, 0.0, 38.0, 10.2, "Dadima", "Sweet/Sour", "Cooling (Shita)", "Sweet (Madhura)", "V- P- K-", "Sharad, Vasanta", classicalText);
        saveIfctItemIfAbsent("IFCT-D004", "Indian Gooseberry (Amla)", "Fruit", "100g", 44.0, 0.9, 10.1, 0.6, 4.3, 1.2, 25.0, 0.0, 0.0, 6.0, 600.0, "Amalaki", "Sour/5-Tastes", "Cooling (Shita)", "Sweet (Madhura)", "V- P- K-", "Hemanta, Shishira", classicalText);
        saveIfctItemIfAbsent("IFCT-D007", "Raw Papaya", "Fruit", "100g", 32.0, 0.6, 7.2, 0.1, 2.6, 0.4, 24.0, 0.0, 0.0, 37.0, 57.0, "Erandakarkati", "Pungent/Bitter", "Heating (Ushna)", "Pungent (Katu)", "V- P+ K-", "Vasanta", classicalText);
        saveIfctItemIfAbsent("IFCT-D010", "Soaked Black Raisins", "Fruit", "100g", 299.0, 3.1, 79.0, 0.5, 3.7, 1.9, 50.0, 0.0, 0.0, 5.0, 2.3, "Draksha", "Sweet (Madhura)", "Cooling (Shita)", "Sweet (Madhura)", "V- P- K=", "Grishma, Sharad", classicalText);

        // 6. NUTS & SEEDS
        saveIfctItemIfAbsent("IFCT-G001", "White Sesame Seeds (Til)", "Nut/Seed", "100g", 573.0, 17.7, 23.4, 49.7, 11.8, 14.6, 975.0, 0.0, 0.0, 97.0, 0.0, "Tila", "Sweet/Bitter", "Heating (Ushna)", "Sweet (Madhura)", "V- P+ K+", "Hemanta, Shishira", classicalText);
        saveIfctItemIfAbsent("IFCT-G002", "Almonds (Soaked)", "Nut/Seed", "100g", 579.0, 21.2, 21.6, 49.9, 12.5, 3.7, 269.0, 0.0, 0.0, 44.0, 0.0, "Vatama", "Sweet (Madhura)", "Heating (Ushna)", "Sweet (Madhura)", "V- P= K+", "Hemanta, Shishira", classicalText);
        saveIfctItemIfAbsent("IFCT-G004", "Peanuts (Groundnut)", "Nut/Seed", "100g", 567.0, 25.8, 16.1, 49.2, 8.5, 4.6, 92.0, 0.0, 0.0, 240.0, 0.0, "Mundabi", "Sweet (Madhura)", "Heating (Ushna)", "Sweet (Madhura)", "V- P+ K+", "Hemanta", classicalText);

        // 7. MILK & DAIRY
        saveIfctItemIfAbsent("IFCT-E001", "Whole Cow Milk", "Milk Product", "100g", 72.0, 3.2, 4.4, 4.1, 0.0, 0.1, 118.0, 0.4, 40.0, 5.0, 1.5, "Ksheera / Gavyam", "Sweet (Madhura)", "Cooling (Shita)", "Sweet (Madhura)", "V- P- K+", "Hemanta, Shishira, Grishma", classicalText);
        saveIfctItemIfAbsent("IFCT-E003", "Fresh Curd (Dahi)", "Milk Product", "100g", 98.0, 3.5, 4.7, 4.3, 0.0, 0.1, 121.0, 0.4, 10.0, 7.0, 0.5, "Dahi / Dadhi", "Sour (Amla)", "Heating (Ushna)", "Sour (Amla)", "V- P+ K+", "Hemanta, Shishira", classicalText);
        saveIfctItemIfAbsent("IFCT-E005", "Paneer (Cottage Cheese)", "Milk Product", "100g", 265.0, 18.3, 3.2, 20.8, 0.0, 0.2, 480.0, 0.8, 0.0, 12.0, 0.0, "Takrapindaka", "Sweet (Madhura)", "Cooling (Shita)", "Sweet (Madhura)", "V- P= K+", "Hemanta", classicalText);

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
                .title("Tridoshic Moong Dal Khichdi")
                .description("Light, nourishing, and easily digestible dish made with split yellow moong, basmati rice, and medicinal spices.")
                .mealType(MealType.LUNCH)
                .suitableDosha(DoshaType.TRIDOSHA)
                .suitableSeason(RituSeason.VARSHA)
                .prepTimeMins(25)
                .costPerServingInr(45.0)
                .calories(320.0)
                .proteinGrams(14.0)
                .carbsGrams(54.0)
                .fatGrams(6.0)
                .ironMg(4.2)
                .instructions("1. Wash equal parts moong dal and rice.\n2. Heat 1 tbsp A2 Ghee, add cumin seeds, hing, and turmeric.\n3. Add dal, rice, 4 cups water, and rock salt.\n4. Pressure cook for 4 whistles and serve warm.")
                .suitableDiseaseConditions("GERD, IBS, Diabetes, Hypertension")
                .suitableWomensHealthStage("PCOS, Pregnancy, Menstruation, Menopause, Anemia")
                .build();

        Recipe ragiPorridge = Recipe.builder()
                .title("Calcium-Rich Warm Ragi Porridge")
                .description("Finger millet cooked in milk or water with cardamom and jaggery, ideal for bone density and iron boosting.")
                .mealType(MealType.BREAKFAST)
                .suitableDosha(DoshaType.VATA)
                .suitableSeason(RituSeason.HEMANTA)
                .prepTimeMins(15)
                .costPerServingInr(25.0)
                .calories(220.0)
                .proteinGrams(7.0)
                .carbsGrams(42.0)
                .fatGrams(3.5)
                .ironMg(5.8)
                .instructions("1. Mix 3 tbsp ragi flour with water to make a smooth paste.\n2. Boil 1 cup water/milk, slowly pour the ragi paste while stirring constantly.\n3. Cook for 7 mins, sweeten with raw jaggery and cardamom.")
                .suitableDiseaseConditions("Hypertension, Osteoporosis")
                .suitableWomensHealthStage("Anemia, PCOS, Pregnancy, Menopause")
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
