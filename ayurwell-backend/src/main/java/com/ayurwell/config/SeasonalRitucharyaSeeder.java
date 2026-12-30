package com.ayurwell.config;

import com.ayurwell.entity.*;
import com.ayurwell.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class SeasonalRitucharyaSeeder implements CommandLineRunner {

    private final SeasonProfileRepository seasonRepo;
    private final SeasonalFoodRepository foodRepo;
    private final SeasonalRecipeRepository recipeRepo;
    private final SeasonalLifestyleRepository lifestyleRepo;
    private final SeasonalYogaRepository yogaRepo;
    private final SeasonalDrinkRepository drinkRepo;
    private final SeasonalTipRepository tipRepo;

    @Override
    public void run(String... args) {
        if (seasonRepo.count() >= 6 && foodRepo.count() > 0) {
            backfillFoodMetadataIfMissing();
            return;
        }
        seedSeasons();
        seedFoods();
        seedRecipes();
        seedLifestyle();
        seedYoga();
        seedDrinks();
        seedTips();
        log.info("SeasonalRitucharyaSeeder initialized 6 Ritus, foods, recipes, lifestyle, yoga, drinks, and tips.");
    }

    private void seedSeasons() {
        List<SeasonProfile> seasons = List.of(
            SeasonProfile.builder().seasonCode("VASANTA").name("Vasanta (Spring)").englishName("Spring")
                .approximateMonths("March – April (Approx.)").dominantDosha("Kapha Aggravation")
                .agniState("Manda / Variable Agni (Sluggish as stored Kapha melts)")
                .climateCharacteristics("Mild warmth, blossoming flora, rising afternoon heat after winter.")
                .heroImageUrl("/images/barley_vegetable_upma.jpg")
                .overviewSummary("As solar warmth melts winter-accumulated Kapha, Vasanta favors light, warm, bitter-pungent-astringent foods, barley, moong, and brisk morning movement.").build(),
            SeasonProfile.builder().seasonCode("GRISHMA").name("Grishma (Summer)").englishName("Summer")
                .approximateMonths("May – June (Approx.)").dominantDosha("Pitta Accumulation & Vata Rise")
                .agniState("Mild Agni (Heat disperses digestive strength)")
                .climateCharacteristics("High ambient heat, dry winds, rapid fluid & electrolyte loss.")
                .heroImageUrl("/images/coconut_water_sabja.jpg")
                .overviewSummary("Grishma calls for cooling, hydrating, sweet (Madhura) and unctuous foods, water-rich seasonal produce, and avoiding midday heat.").build(),
            SeasonProfile.builder().seasonCode("VARSHA").name("Varsha (Monsoon)").englishName("Monsoon")
                .approximateMonths("July – August (Approx.)").dominantDosha("Vata Aggravation & Pitta Sanchaya")
                .agniState("Weakened Agni (Mandagni due to high humidity)")
                .climateCharacteristics("High humidity, cloud cover, lowered digestive resilience and waterborne risk.")
                .heroImageUrl("/images/moong_dal_khichdi.jpg")
                .overviewSummary("During Varsha, freshly cooked, warm, hygienically prepared meals, boiled/filtered water, and gentle carminative spices protect weakened Agni.").build(),
            SeasonProfile.builder().seasonCode("SHARAD").name("Sharad (Autumn)").englishName("Autumn")
                .approximateMonths("September – October (Approx.)").dominantDosha("Pitta Aggravation (Pitta Prakopa)")
                .agniState("Recovering / Moderate-Sharp Agni")
                .climateCharacteristics("Clear skies, sharp October heat following monsoon rains.")
                .heroImageUrl("/images/phulka_dal_karela_thali.jpg")
                .overviewSummary("Sharad balances aggravated Pitta with sweet, bitter, and astringent foods such as Amla, bottle gourd, rice, green moong, and A2 cow ghee in moderation.").build(),
            SeasonProfile.builder().seasonCode("HEMANTA").name("Hemanta (Early Winter)").englishName("Early Winter")
                .approximateMonths("November – December (Approx.)").dominantDosha("Kapha Sanchaya & Strong Agni")
                .agniState("Prabala / Strongest Agni (High digestive capacity)")
                .climateCharacteristics("Crisp mornings, cool dry air; body retains internal heat.")
                .heroImageUrl("/images/bajra_palak_dal_carrot.jpg")
                .overviewSummary("Hemanta features peak digestive fire, making nourishing grains, pulses, sesame, nuts, warm spiced milk, and Abhyanga oil massage ideal.").build(),
            SeasonProfile.builder().seasonCode("SHISHIRA").name("Shishira (Late Winter)").englishName("Late Winter")
                .approximateMonths("January – February (Approx.)").dominantDosha("Vata-Kapha Balance")
                .agniState("Strong Agni with Cold-Dry Vata Tendency")
                .climateCharacteristics("Peak cold, dry winds, chilly mornings and nights.")
                .heroImageUrl("/images/warm_ragi_porridge.jpg")
                .overviewSummary("Shishira continues warm, unctuous, nutrient-dense winter nourishment with millets, soups, sesame, ginger, and morning sunlight.").build()
        );
        for (SeasonProfile s : seasons) {
            if (seasonRepo.findBySeasonCode(s.getSeasonCode()).isEmpty()) {
                seasonRepo.save(s);
            }
        }
    }

    private void seedFoods() {
        java.util.Set<String> existingKeys = foodRepo.findAll().stream()
                .map(f -> (f.getSeasonCode() + "|" + f.getFoodName()).toLowerCase())
                .collect(java.util.stream.Collectors.toSet());
        List<SeasonalFood> list = List.of(
            // ==================== VASANTA (Spring) ====================
            food("VASANTA", "Barley (Jav)", "Cereals & Grains", "/images/barley_vegetable_upma.jpg", "1 cooked cup (150g)", 193, 3.6, 44.3, 6.0, 0.7, "Beta-glucan, Selenium, Magnesium", "Kashaya-Madhura, Laghu, Rooksha, Shita", "Kapha, Pitta", "Gluten", "Vegetarian", true, "Light, drying grain traditionally favored in Spring to balance Kapha.", false, null, null),
            food("VASANTA", "Red Rice Poha", "Cereals & Grains", "/images/red_rice_poha.jpg", "1 bowl (150g)", 185, 4.1, 39.0, 3.2, 1.4, "Iron, B Vitamins, Manganese", "Madhura-Kashaya, Laghu", "Kapha, Pitta", "None", "Vegan", true, "Light fermented-flake cereal ideal for mild Spring Agni.", false, null, null),
            food("VASANTA", "Green Moong Dal", "Pulses & Legumes", "/images/moong_dal_cheela.jpg", "1 cooked bowl (150g)", 158, 10.6, 28.5, 7.6, 0.6, "Folate, Iron, Potassium", "Madhura-Kashaya, Laghu, Tridoshic", "Vata, Pitta, Kapha", "None", "Vegan", true, "Easily digestible plant protein suitable when Agni is sluggish in Spring.", false, null, null),
            food("VASANTA", "Masoor Dal (Red Lentils)", "Pulses & Legumes", "/images/moong_dal_soup_rice.jpg", "1 cooked bowl (150g)", 172, 11.4, 29.5, 6.8, 0.6, "Iron, Folate, Zinc", "Madhura-Kashaya, Laghu", "Kapha, Pitta", "None", "Vegan", true, "Light warming lentil that balances Spring heaviness.", false, null, null),
            food("VASANTA", "Bitter Gourd (Karela)", "Seasonal Vegetables", "/images/phulka_dal_karela_thali.jpg", "1 cup cooked (100g)", 34, 2.1, 7.0, 2.8, 0.2, "Vitamin C, Folate, Zinc", "Tikta-Katu, Laghu, Ushna", "Kapha, Pitta", "None", "Vegan", true, "Bitter taste clears Spring Kapha congestion and supports glycemic balance.", false, null, null),
            food("VASANTA", "Fenugreek Leaves (Methi) & Spinach", "Seasonal Vegetables", "/images/besan_lauki_missi_roti.jpg", "1 cooked cup (120g)", 48, 3.8, 6.4, 3.6, 0.8, "Iron, Vitamin K, Folate", "Tikta-Katu, Laghu", "Kapha, Vata", "None", "Vegan", true, "Bitter-astringent spring greens that stimulate digestion.", false, null, null),
            food("VASANTA", "Pomegranate (Dadima)", "Seasonal Fruits", "/images/pomegranate_cumin.jpg", "1 cup arils (150g)", 125, 2.5, 28.0, 6.0, 1.8, "Vitamin C, Polyphenols, Potassium", "Madhura-Kashaya-Amla, Laghu", "Tridoshic", "None", "Vegan", true, "Refreshing astringent-sweet fruit providing antioxidants without heaviness.", false, null, null),
            food("VASANTA", "Fresh Guava & Jamun", "Seasonal Fruits", "/images/guava_cinnamon_slices.jpg", "1 medium (150g)", 78, 2.6, 17.5, 6.5, 0.9, "Vitamin C, Fibre, Potassium", "Kashaya-Madhura, Laghu", "Kapha, Pitta", "None", "Vegan", true, "Astringent-sweet spring fruit supporting glycemic and gut health.", false, null, null),
            food("VASANTA", "Pumpkin Seeds", "Nuts & Seeds", "/images/soaked_munakka_almonds.jpg", "1 tbsp (15g)", 86, 4.5, 1.6, 0.9, 7.3, "Zinc, Magnesium, Iron", "Madhura, Snigdha", "Vata, Kapha", "Seeds", "Vegan", true, "Light mineral-rich seed option compared to heavy winter nuts.", false, null, null),
            food("VASANTA", "Roasted Flax & Sunflower Seeds", "Nuts & Seeds", "/images/sprouted_moong_pomegranate_salad.jpg", "1 tbsp (12g)", 68, 2.4, 2.8, 2.2, 5.4, "Omega-3 ALA, Vitamin E, Selenium", "Madhura, Ushna, Laghu", "Kapha, Vata", "Seeds", "Vegan", true, "Light seed blend providing essential fats without Kapha congestion.", false, null, null),
            food("VASANTA", "Spiced Buttermilk (Takra)", "Dairy & Alternatives", "/images/mint_masala_chaas.jpg", "1 glass (200ml)", 52, 2.8, 4.2, 0.0, 2.2, "Calcium, Probiotics, Vitamin B12", "Kashaya-Amla, Laghu, Deepana", "Kapha, Vata", "Dairy", "Vegetarian", true, "Diluted churned buttermilk with cumin aids Spring digestion.", false, null, null),
            food("VASANTA", "Dry Ginger & Black Pepper", "Herbs & Spices", "/images/ccf_digestive_tea.jpg", "1/2 tsp (2g)", 6, 0.2, 1.3, 0.3, 0.1, "Manganese, Gingerol", "Katu, Ushna, Laghu", "Kapha, Vata", "None", "Vegan", true, "Gentle warming spices kindle Spring Agni without excess heaviness.", false, null, null),
            food("VASANTA", "Warm Honey-Ginger Water", "Traditional Beverages", "/images/methi_herbal_water.jpg", "1 glass (220ml)", 24, 0.1, 6.2, 0.0, 0.0, "Trace Antioxidants, Hydration", "Madhura-Kashaya, Laghu", "Kapha", "None", "Vegetarian", true, "Lukewarm water with ginger and raw honey (never heated) clears Spring Kapha.", false, null, null),
            food("VASANTA", "Heavy Cold Curd / Yogurt", "Dairy & Alternatives", "/images/mint_masala_chaas.jpg", "1 bowl (150g)", 98, 5.2, 7.0, 0.0, 5.0, "Calcium, Vitamin B12", "Amla, Guru, Abhishyandi", "Vata", "Dairy", "Vegetarian", true, "", true, "Diluted spiced buttermilk (Takra) at lunch", "Thick cold curd can increase Kapha heaviness in Spring for sensitive individuals."),
            food("VASANTA", "Deep-Fried Sweet Pastries", "Seasonal Fruits", "/images/guava_cinnamon_slices.jpg", "1 piece (80g)", 320, 4.0, 42.0, 1.2, 15.0, "Refined carbs", "Guru, Ati-Snigdha", "None", "Gluten, Dairy", "Vegetarian", true, "", true, "Fresh Guava or Pomegranate with cinnamon", "Heavy oily sweets can feel sluggish when Spring Agni is mild."),

            // ==================== GRISHMA (Summer) ====================
            food("GRISHMA", "Shali / White & Red Rice", "Cereals & Grains", "/images/coconut_rice_porridge.jpg", "1 cooked cup (150g)", 175, 3.5, 38.0, 1.2, 0.4, "B Vitamins, Manganese", "Madhura, Shita, Laghu", "Pitta, Vata", "None", "Vegan", true, "Cooling, light grain that is gentle on summer digestion.", false, null, null),
            food("GRISHMA", "Jowar (Sorghum) Bhakri", "Cereals & Grains", "/images/jowar_bhakri_moong_usal.jpg", "1 bhakri (70g)", 168, 4.8, 34.5, 4.6, 1.2, "Iron, Magnesium, Potassium", "Madhura-Kashaya, Shita", "Pitta, Kapha", "None", "Vegan", true, "Naturally cooling millet roti ideal for hot summer afternoons.", false, null, null),
            food("GRISHMA", "Roasted Chana Sattu", "Pulses & Legumes", "/images/sattu_cooler_jeera.jpg", "2 tbsp (30g)", 115, 6.4, 18.5, 4.2, 1.6, "Iron, Plant Protein, Fibre", "Madhura-Kashaya, Shita", "Pitta, Kapha", "None", "Vegan", true, "Traditional cooling Indian protein source for summer stamina.", false, null, null),
            food("GRISHMA", "Split Green Moong Soup", "Pulses & Legumes", "/images/lauki_moong_soup.jpg", "1 bowl (180g)", 132, 8.6, 22.4, 5.4, 0.6, "Folate, Potassium, Magnesium", "Madhura, Shita, Laghu", "Tridoshic", "None", "Vegan", true, "Light, non-heating pulse broth for summer meals.", false, null, null),
            food("GRISHMA", "Cucumber & Bottle Gourd", "Seasonal Vegetables", "/images/lauki_moong_soup.jpg", "1.5 cups (180g)", 28, 1.2, 5.8, 1.8, 0.2, "Vitamin K, Vitamin C, Water (95%)", "Madhura, Shita, Laghu", "Pitta, Kapha", "None", "Vegan", true, "High-water cooling vegetables that calm summer heat.", false, null, null),
            food("GRISHMA", "Ridge Gourd (Turai) & Pumpkin", "Seasonal Vegetables", "/images/curry_brown_rice_turai.jpg", "1 bowl cooked (150g)", 44, 1.5, 8.4, 2.6, 0.4, "Beta-Carotene, Vitamin C, Potassium", "Madhura, Shita, Laghu", "Pitta, Vata", "None", "Vegan", true, "Sweet cooling summer gourds that soothe Pitta.", false, null, null),
            food("GRISHMA", "Watermelon & Muskmelon", "Seasonal Fruits", "/images/sprouted_moong_pomegranate_salad.jpg", "1 bowl (200g)", 62, 1.2, 15.2, 1.0, 0.3, "Lycopene, Vitamin A, Vitamin C", "Madhura, Shita", "Pitta", "None", "Vegan", true, "Hydrating seasonal fruit best eaten separately between meals.", false, null, null),
            food("GRISHMA", "Ripe Mango (Moderation) & Papaya", "Seasonal Fruits", "/images/guava_cinnamon_slices.jpg", "1 cup cubes (150g)", 92, 1.1, 22.8, 2.6, 0.5, "Vitamin A, Vitamin C, Folate", "Madhura, Snigdha", "Vata, Pitta", "None", "Vegan", true, "Sweet ripe summer fruits; pair mango with a pinch of cardamom.", false, null, null),
            food("GRISHMA", "Soaked Almonds (Peeled)", "Nuts & Seeds", "/images/soaked_munakka_almonds.jpg", "5 almonds (7g)", 40, 1.5, 1.4, 0.8, 3.5, "Vitamin E, Magnesium", "Madhura, Snigdha", "Vata, Pitta", "Tree Nuts", "Vegan", true, "Peeled soaked almonds provide cooling nourishment without heat.", false, null, null),
            food("GRISHMA", "Sabja (Sweet Basil) Seeds", "Nuts & Seeds", "/images/coconut_sabja_cooler.jpg", "1 tsp soaked (5g)", 22, 0.8, 2.1, 2.0, 1.1, "Calcium, Iron, Soluble Fibre", "Madhura, Shita", "Pitta, Vata", "Seeds", "Vegan", true, "Traditional cooling mucilaginous seeds for summer drinks.", false, null, null),
            food("GRISHMA", "Fresh Mint & Rose Lassi (Diluted)", "Dairy & Alternatives", "/images/mint_masala_chaas.jpg", "1 glass (200ml)", 78, 3.4, 9.2, 0.2, 2.6, "Calcium, Probiotics, Vitamin B12", "Madhura, Shita", "Pitta, Vata", "Dairy", "Vegetarian", true, "Lightly diluted sweet or mint buttermilk cools summer Pitta.", false, null, null),
            food("GRISHMA", "Fennel (Saunf), Coriander & Mint", "Herbs & Spices", "/images/amla_mint_detox.jpg", "1 tsp (4g)", 12, 0.4, 2.1, 1.0, 0.3, "Antioxidants, Potassium", "Madhura-Tikta, Shita", "Pitta, Tridoshic", "None", "Vegan", true, "Cooling aromatic herbs that aid digestion without raising body heat.", false, null, null),
            food("GRISHMA", "Tender Coconut Water", "Traditional Beverages", "/images/coconut_water_sabja.jpg", "1 glass (240ml)", 46, 1.7, 9.0, 2.6, 0.5, "Potassium, Magnesium, Electrolytes", "Madhura, Shita, Laghu", "Pitta, Vata", "None", "Vegan", true, "Natural electrolyte replenishment during hot summer afternoons.", false, null, null),
            food("GRISHMA", "Very Spicy Chili & Pickles", "Herbs & Spices", "/images/amla_mint_detox.jpg", "1 tbsp (15g)", 35, 0.4, 2.0, 0.5, 2.8, "Sodium (High)", "Ati-Ushna, Tikshna", "Kapha", "None", "Vegan", true, "", true, "Fresh Mint, Coriander & Fennel chutney", "Excessive chili and salt can aggravate Pitta heat and thirst in Summer."),

            // ==================== VARSHA (Monsoon) ====================
            food("VARSHA", "Yellow Moong Dal Khichdi", "Cereals & Grains", "/images/moong_dal_khichdi.jpg", "1 warm bowl (220g)", 245, 9.8, 41.0, 5.2, 4.5, "Folate, Iron, B Vitamins", "Madhura, Laghu, Tridoshic", "Vata, Pitta, Kapha", "None", "Vegetarian", true, "Freshly cooked warm khichdi supports weakened Monsoon Agni.", false, null, null),
            food("VARSHA", "Aged Rice & Barley Dalia", "Cereals & Grains", "/images/warm_dalia_carrot_porridge.jpg", "1 warm bowl (180g)", 190, 5.2, 38.0, 4.8, 1.2, "B Vitamins, Magnesium, Iron", "Madhura, Laghu, Deepana", "Vata, Kapha", "Gluten", "Vegan", true, "Old/aged grains are lighter and drier for humid Monsoon digestion.", false, null, null),
            food("VARSHA", "Toor Dal & Green Moong", "Pulses & Legumes", "/images/moong_dal_soup_rice.jpg", "1 warm bowl (150g)", 165, 10.2, 27.5, 6.2, 1.0, "Folate, Iron, Potassium", "Madhura-Kashaya, Laghu", "Tridoshic", "None", "Vegan", true, "Well-cooked lentils tempered with hing and cumin prevent Monsoon gas.", false, null, null),
            food("VARSHA", "Steamed Horse Gram (Kulthi) Soup", "Pulses & Legumes", "/images/palak_moong_broth_jowar_bhakri.jpg", "1 cup (180ml)", 138, 9.4, 21.0, 5.5, 0.8, "Iron, Calcium, Polyphenols", "Kashaya, Ushna, Laghu", "Kapha, Vata", "None", "Vegan", true, "Warming pulse broth ideal for damp rainy days.", false, null, null),
            food("VARSHA", "Ridge Gourd (Turai) & Lauki", "Seasonal Vegetables", "/images/turai_curry_ragi_roti.jpg", "1 bowl cooked (150g)", 45, 1.6, 8.2, 2.4, 0.6, "Vitamin C, Potassium", "Madhura, Laghu", "Tridoshic", "None", "Vegan", true, "Light, well-cooked gourds avoid monsoon digestive heaviness.", false, null, null),
            food("VARSHA", "Pointed Gourd (Parwal) & Pumpkin", "Seasonal Vegetables", "/images/curry_brown_rice_turai.jpg", "1 bowl cooked (150g)", 52, 1.8, 9.6, 2.8, 0.5, "Vitamin A, Vitamin C, Zinc", "Madhura-Tikta, Laghu", "Tridoshic", "None", "Vegan", true, "Cleanly washed and cooked seasonal gourds safe during Monsoon.", false, null, null),
            food("VARSHA", "Steamed Pears & Pomegranate", "Seasonal Fruits", "/images/guava_cinnamon_slices.jpg", "1 medium (150g)", 85, 0.8, 21.0, 4.5, 0.2, "Vitamin C, Soluble Fibre", "Madhura-Kashaya", "Vata, Pitta", "None", "Vegan", true, "Cleanly washed seasonal fruits gentle on humid-season digestion.", false, null, null),
            food("VARSHA", "Jamun & Fresh Plum (Aloo Bukhara)", "Seasonal Fruits", "/images/pomegranate_cumin.jpg", "1 cup (120g)", 68, 0.9, 16.5, 3.2, 0.3, "Anthocyanins, Vitamin C, Iron", "Kashaya-Madhura, Laghu", "Kapha, Pitta", "None", "Vegan", true, "Antioxidant-rich Monsoon fruit washed thoroughly in clean water.", false, null, null),
            food("VARSHA", "Soaked Almonds & Roasted Walnuts", "Nuts & Seeds", "/images/soaked_munakka_almonds.jpg", "15g", 94, 2.6, 2.2, 1.4, 8.5, "Vitamin E, Omega-3, Magnesium", "Madhura, Ushna, Snigdha", "Vata", "Tree Nuts", "Vegan", true, "Small dry-roasted portions balance Monsoon Vata aggravation.", false, null, null),
            food("VARSHA", "Warm Boiled Milk with Turmeric", "Dairy & Alternatives", "/images/golden_turmeric_milk.jpg", "1 cup (200ml)", 132, 6.2, 10.5, 0.3, 6.2, "Calcium, Vitamin B12", "Madhura, Ushna, Snigdha", "Vata, Pitta", "Dairy", "Vegetarian", true, "Freshly boiled warm milk with turmeric/ginger is gentler than cold curd.", false, null, null),
            food("VARSHA", "Cumin, Ginger & Ajwain", "Herbs & Spices", "/images/ccf_digestive_tea.jpg", "1 tsp mix (4g)", 14, 0.5, 2.2, 0.8, 0.5, "Antioxidants, Iron", "Katu, Ushna, Deepana", "Vata, Kapha", "None", "Vegan", true, "Carminative spices support sluggish monsoon digestion and reduce bloating.", false, null, null),
            food("VARSHA", "CCF (Cumin-Coriander-Fennel) Boiled Water", "Traditional Beverages", "/images/ccf_digestive_tea.jpg", "1 cup (240ml)", 8, 0.2, 1.4, 0.2, 0.1, "Hydration, Digestive Polyphenols", "Deepana, Pachana", "Tridoshic", "None", "Vegan", true, "Boiled herbal-spiced water protects gut hygiene in Monsoon.", false, null, null),
            food("VARSHA", "Uncooked Street Salads / Cut Fruit", "Seasonal Vegetables", "/images/sprouted_moong_pomegranate_salad.jpg", "1 bowl (120g)", 45, 1.8, 8.5, 2.5, 0.4, "Fibre", "Rooksha, Shita", "None", "None", "Vegan", false, "", true, "Freshly steamed/sauteed seasonal vegetables", "High monsoon humidity increases microbial contamination risk in raw pre-cut foods."),

            // ==================== SHARAD (Autumn) ====================
            food("SHARAD", "Whole Wheat Phulka & Brown Rice", "Cereals & Grains", "/images/phulka_dal_karela_thali.jpg", "2 phulkas (70g)", 175, 5.8, 35.0, 5.2, 1.1, "B Vitamins, Iron, Fibre", "Madhura, Shita", "Pitta, Vata", "Gluten", "Vegan", true, "Balanced complex carbohydrates calm Autumn Pitta heat.", false, null, null),
            food("SHARAD", "Sona Masoori / Red Rice & Quinoa", "Cereals & Grains", "/images/quinoa_moong_poha.jpg", "1 cooked cup (150g)", 182, 5.4, 34.0, 3.6, 1.8, "Magnesium, Iron, B Vitamins", "Madhura, Shita, Laghu", "Pitta, Vata", "None", "Vegan", true, "Light, sweet-natured grains suited for Sharad Pitta balance.", false, null, null),
            food("SHARAD", "Green Moong & Masoor Dal", "Pulses & Legumes", "/images/moong_dal_cheela.jpg", "1 cooked bowl (150g)", 162, 10.8, 28.0, 7.2, 0.7, "Folate, Iron, Potassium", "Madhura-Kashaya, Shita", "Pitta, Kapha", "None", "Vegan", true, "Cooling, easily digestible pulses that do not provoke Pitta.", false, null, null),
            food("SHARAD", "Split Chickpea (Chana Dal) with Lauki", "Pulses & Legumes", "/images/jowar_bhakri_moong_usal.jpg", "1 bowl (150g)", 178, 9.5, 30.2, 6.5, 1.6, "Folate, Zinc, Iron", "Madhura-Kashaya, Shita", "Pitta, Kapha", "None", "Vegan", true, "Balanced plant protein paired with cooling bottle gourd.", false, null, null),
            food("SHARAD", "Bottle Gourd & Spinach (Cooked)", "Seasonal Vegetables", "/images/lauki_moong_soup.jpg", "1 bowl (150g)", 42, 2.5, 6.2, 2.8, 0.5, "Iron, Folate, Vitamin K", "Madhura-Tikta, Shita", "Pitta, Kapha", "None", "Vegan", true, "Cooling leafy and gourd vegetables ideal for Sharad.", false, null, null),
            food("SHARAD", "Ash Gourd (Petha) & Snake Gourd", "Seasonal Vegetables", "/images/brown_rice_pumpkin_dal_rasam.jpg", "1 bowl cooked (150g)", 38, 1.4, 7.2, 2.4, 0.3, "Vitamin C, Potassium, Riboflavin", "Madhura, Shita, Laghu", "Pitta, Vata", "None", "Vegan", true, "Classical Sharad cooling vegetable that calms Pitta Prakopa.", false, null, null),
            food("SHARAD", "Amla (Indian Gooseberry)", "Seasonal Fruits", "/images/amla_mint_detox.jpg", "2 fresh fruits (70g)", 31, 0.6, 7.2, 3.0, 0.2, "Vitamin C (Very High), Polyphenols", "Pancha-Rasa (minus Lavana), Shita", "Tridoshic (Best for Pitta)", "None", "Vegan", true, "Prime autumn rasayana fruit that cools Pitta and aids iron absorption.", false, null, null),
            food("SHARAD", "Sweet Apple, Pear & Pomegranate", "Seasonal Fruits", "/images/pomegranate_cumin.jpg", "1 bowl (150g)", 96, 1.2, 23.0, 4.4, 0.4, "Vitamin C, Quercetin, Potassium", "Madhura-Kashaya, Shita", "Pitta, Vata", "None", "Vegan", true, "Sweet-astringent autumn fruits that soothe internal heat.", false, null, null),
            food("SHARAD", "Soaked Raisins (Munakka) & Almonds", "Nuts & Seeds", "/images/soaked_munakka_almonds.jpg", "10 raisins + 5 almonds (22g)", 78, 1.8, 11.2, 1.6, 3.6, "Iron, Potassium, Vitamin E", "Madhura, Shita, Snigdha", "Pitta, Vata", "Tree Nuts", "Vegan", true, "Cooling soaked dry fruits that nourish blood without aggravating Pitta.", false, null, null),
            food("SHARAD", "A2 Cow Ghee (Moderation)", "Dairy & Alternatives", "/images/moong_dal_khichdi.jpg", "1 tsp (5g)", 45, 0.0, 0.0, 0.0, 5.0, "Vitamin A, Butyrate", "Madhura, Shita, Snigdha", "Vata, Pitta", "Dairy", "Vegetarian", true, "Small culinary amounts soothe Pitta warmth in Autumn (adjust for lipid profile).", false, null, null),
            food("SHARAD", "Coriander, Cardamom & Fennel", "Herbs & Spices", "/images/ccf_digestive_tea.jpg", "1 tsp (4g)", 11, 0.4, 2.0, 0.9, 0.3, "Manganese, Antioxidants", "Madhura-Tikta, Shita", "Pitta, Tridoshic", "None", "Vegan", true, "Cooling aromatic spices that pacify Autumn Pitta.", false, null, null),
            food("SHARAD", "Amla-Mint Cooling Infusion", "Traditional Beverages", "/images/amla_mint_detox.jpg", "1 glass (220ml)", 18, 0.3, 4.2, 0.6, 0.1, "Vitamin C, Electrolytes", "Madhura-Kashaya, Shita", "Pitta", "None", "Vegan", true, "Refreshing Pitta-calming autumn beverage.", false, null, null),
            food("SHARAD", "Deep-Fried / Fermented Spicy Food", "Seasonal Vegetables", "/images/kala_chana_chaat.jpg", "1 plate (150g)", 290, 6.0, 34.0, 3.0, 14.0, "Sodium", "Amla-Katu, Ushna", "None", "None", "Vegan", true, "", true, "Lightly spiced Moong Usal or Steamed Lauki", "Sour, fermented, and greasy spicy foods can flare Pitta acidity in Sharad."),

            // ==================== HEMANTA (Early Winter) ====================
            food("HEMANTA", "Pearl Millet (Bajra) & Whole Wheat", "Cereals & Grains", "/images/bajra_palak_dal_carrot.jpg", "2 rotis (90g)", 240, 7.2, 46.0, 6.8, 2.8, "Iron, Magnesium, Phosphorus", "Madhura, Ushna, Balya", "Vata, Kapha", "None", "Vegan", true, "Warming, iron-rich millet matched to Hemanta's strong Agni.", false, null, null),
            food("HEMANTA", "Oats & Broken Wheat (Dalia)", "Cereals & Grains", "/images/warm_dalia_carrot_porridge.jpg", "1 warm bowl (200g)", 215, 6.8, 39.0, 6.2, 3.1, "Beta-glucan, Iron, Zinc", "Madhura, Guru, Snigdha", "Vata, Pitta", "Gluten", "Vegan", true, "Hearty winter breakfast grain that sustains warmth and energy.", false, null, null),
            food("HEMANTA", "Black Chickpeas (Kala Chana)", "Pulses & Legumes", "/images/kala_chana_chaat.jpg", "1 cooked bowl (150g)", 210, 11.2, 34.0, 8.8, 3.2, "Iron, Folate, Zinc", "Madhura-Kashaya", "Kapha, Pitta", "None", "Vegan", true, "Protein-dense pulse well digested when winter Agni is high.", false, null, null),
            food("HEMANTA", "Black Gram (Urad) & Rajma", "Pulses & Legumes", "/images/red_rice_rajma_beans.jpg", "1 cooked bowl (150g)", 205, 11.8, 32.5, 8.2, 1.8, "Iron, Folate, Potassium", "Madhura, Guru, Balya", "Vata", "None", "Vegan", true, "Nourishing winter legumes ideal when digestive fire is peak.", false, null, null),
            food("HEMANTA", "Carrots, Spinach & Sweet Potato", "Seasonal Vegetables", "/images/warm_dalia_carrot_porridge.jpg", "1 bowl (160g)", 98, 2.8, 20.5, 4.2, 0.4, "Beta-Carotene, Iron, Potassium", "Madhura, Ushna", "Vata, Pitta", "None", "Vegan", true, "Nutrient-dense winter roots and greens.", false, null, null),
            food("HEMANTA", "Mustard Greens (Sarson) & Beetroot", "Seasonal Vegetables", "/images/egg_spinach_bhurji_toast.jpg", "1 bowl cooked (150g)", 64, 3.4, 11.2, 4.0, 0.6, "Folate, Iron, Vitamin K, Nitrates", "Katu-Tikta, Ushna", "Vata, Kapha", "None", "Vegan", true, "Traditional early winter greens that support circulation and warmth.", false, null, null),
            food("HEMANTA", "Oranges, Amla & Sweet Lime", "Seasonal Fruits", "/images/guava_cinnamon_slices.jpg", "1 large fruit (160g)", 76, 1.5, 18.2, 3.8, 0.2, "Vitamin C, Flavonoids, Potassium", "Madhura-Amla", "Vata, Pitta", "None", "Vegan", true, "Winter citrus fruits supporting immunity and iron absorption.", false, null, null),
            food("HEMANTA", "Dates (Khajoor) & Figs (Anjeer)", "Seasonal Fruits", "/images/soaked_munakka_almonds.jpg", "3 dates (24g)", 68, 0.6, 17.5, 1.8, 0.1, "Iron, Potassium, Magnesium", "Madhura, Ushna, Balya", "Vata, Pitta", "None", "Vegan", true, "Natural warming winter fruit energy.", false, null, null),
            food("HEMANTA", "Sesame Seeds & Walnuts", "Nuts & Seeds", "/images/ginger_tulsi_tea_walnuts.jpg", "1 tbsp + 2 halves (20g)", 125, 3.5, 3.2, 2.0, 11.2, "Calcium, Omega-3 ALA, Zinc", "Madhura, Ushna, Snigdha", "Vata", "Tree Nuts, Sesame", "Vegan", true, "Supports joint lubrication, warmth, and bone minerals in Early Winter.", false, null, null),
            food("HEMANTA", "Warm Saffron-Cardamom Milk", "Dairy & Alternatives", "/images/golden_turmeric_milk.jpg", "1 cup (200ml)", 142, 6.6, 11.5, 0.2, 7.2, "Calcium, Vitamin B12, Vitamin A", "Madhura, Ushna, Balya", "Vata, Pitta", "Dairy", "Vegetarian", true, "Nourishing warm dairy or fortified almond milk for winter strength.", false, null, null),
            food("HEMANTA", "Cinnamon, Clove & Dry Ginger", "Herbs & Spices", "/images/ccf_digestive_tea.jpg", "1/2 tsp (2g)", 7, 0.1, 1.6, 0.6, 0.1, "Manganese, Polyphenols", "Katu-Madhura, Ushna", "Vata, Kapha", "None", "Vegan", true, "Warming aromatic spices that complement winter meals.", false, null, null),
            food("HEMANTA", "Warm Ginger-Cinnamon Brew", "Traditional Beverages", "/images/ginger_tulsi_tea_walnuts.jpg", "1 cup (220ml)", 12, 0.2, 2.4, 0.2, 0.1, "Warming Hydration, Antioxidants", "Katu, Ushna, Deepana", "Vata, Kapha", "None", "Vegan", true, "Warm winter beverage that keeps circulation comfortable.", false, null, null),
            food("HEMANTA", "Iced Beverages & Cold Desserts", "Traditional Beverages", "/images/coconut_water_sabja.jpg", "1 glass (200ml)", 140, 2.0, 28.0, 0.0, 2.5, "Added sugars", "Ati-Shita", "None", "Dairy", "Vegetarian", true, "", true, "Warm Turmeric-Cardamom Milk or Ginger Infusion", "Very cold foods blunt winter warmth and stiffen Vata-Kapha."),

            // ==================== SHISHIRA (Late Winter) ====================
            food("SHISHIRA", "Finger Millet (Ragi)", "Cereals & Grains", "/images/warm_ragi_porridge.jpg", "1 warm bowl (200g)", 215, 5.2, 42.0, 5.8, 2.4, "Calcium (High), Iron, Amino Acids", "Madhura-Kashaya", "Pitta, Kapha", "None", "Vegan", true, "Warming calcium-rich grain nourishing bones in Late Winter.", false, null, null),
            food("SHISHIRA", "Makki (Cornmeal) & Bajra Roti", "Cereals & Grains", "/images/bajra_palak_dal_carrot.jpg", "2 rotis (90g)", 232, 6.4, 45.0, 6.2, 2.6, "Iron, Magnesium, Lutein", "Madhura, Ushna", "Vata, Kapha", "None", "Vegan", true, "Warming coarse winter cereals that sustain cold-weather stamina.", false, null, null),
            food("SHISHIRA", "Pigeon Pea (Toor) & Moong Soup", "Pulses & Legumes", "/images/moong_dal_soup_rice.jpg", "1 warm bowl (180g)", 172, 10.6, 29.0, 6.8, 1.2, "Folate, Iron, Potassium", "Madhura-Kashaya, Ushna", "Tridoshic", "None", "Vegan", true, "Warming protein-rich dal tempered with cumin and garlic.", false, null, null),
            food("SHISHIRA", "Whole Horse Gram & Chickpea Curry", "Pulses & Legumes", "/images/kala_chana_chaat.jpg", "1 bowl (150g)", 198, 10.8, 32.0, 8.0, 2.8, "Iron, Zinc, Calcium", "Kashaya-Madhura, Ushna", "Vata, Kapha", "None", "Vegan", true, "Hearty late-winter legume supporting muscle and iron stores.", false, null, null),
            food("SHISHIRA", "Green Peas, Carrots & Bathua", "Seasonal Vegetables", "/images/barley_vegetable_upma.jpg", "1 bowl cooked (150g)", 78, 4.2, 13.5, 4.6, 0.5, "Vitamin C, Vitamin K, Iron", "Madhura, Ushna", "Vata, Kapha", "None", "Vegan", true, "Fresh late-winter peas and leafy greens.", false, null, null),
            food("SHISHIRA", "Radish (Mooli) & Turnip (Cooked)", "Seasonal Vegetables", "/images/turai_curry_ragi_roti.jpg", "1 bowl cooked (150g)", 42, 1.4, 8.6, 2.8, 0.2, "Vitamin C, Potassium, Folate", "Katu-Madhura, Ushna", "Kapha, Vata", "None", "Vegan", true, "Cooked winter root vegetables with cumin and ghee.", false, null, null),
            food("SHISHIRA", "Guava (Amrood) & Citrus", "Seasonal Fruits", "/images/guava_cinnamon_slices.jpg", "1 medium fruit (150g)", 84, 3.0, 18.0, 7.2, 1.1, "Vitamin C, Dietary Fibre, Potassium", "Madhura-Kashaya", "Tridoshic", "None", "Vegan", true, "Late winter Vitamin C and high-fibre fruit.", false, null, null),
            food("SHISHIRA", "Pomegranate & Kinnow", "Seasonal Fruits", "/images/pomegranate_cumin.jpg", "1 bowl (150g)", 102, 1.8, 24.0, 4.5, 0.8, "Vitamin C, Polyphenols, Potassium", "Madhura-Amla", "Tridoshic", "None", "Vegan", true, "Juicy late-winter fruits supporting immunity.", false, null, null),
            food("SHISHIRA", "Roasted Makhana (Foxnuts)", "Nuts & Seeds", "/images/roasted_phool_makhana.jpg", "1 cup (35g)", 122, 3.4, 24.0, 2.1, 1.2, "Calcium, Magnesium", "Madhura, Laghu", "Tridoshic", "None", "Vegan", true, "Crisp light winter snack when roasted with a pinch of turmeric.", false, null, null),
            food("SHISHIRA", "Almonds, Pistachios & Sesame", "Nuts & Seeds", "/images/soaked_munakka_almonds.jpg", "15g", 92, 3.2, 2.6, 1.6, 8.1, "Calcium, Vitamin E, Magnesium", "Madhura, Ushna, Snigdha", "Vata", "Tree Nuts, Sesame", "Vegan", true, "Nutrient-dense nuts and seeds to counter late-winter dryness.", false, null, null),
            food("SHISHIRA", "Warm Golden Turmeric Milk", "Dairy & Alternatives", "/images/golden_turmeric_milk.jpg", "1 cup (200ml)", 135, 6.4, 11.0, 0.4, 6.8, "Calcium, Vitamin B12, Curcumin", "Madhura, Ushna, Snigdha", "Vata, Pitta", "Dairy", "Vegetarian", true, "Soothing warm nourishment before sleep (use fortified almond milk if dairy-free).", false, null, null),
            food("SHISHIRA", "Black Pepper, Nutmeg & Ginger", "Herbs & Spices", "/images/ccf_digestive_tea.jpg", "1/2 tsp (2g)", 6, 0.2, 1.3, 0.3, 0.1, "Antioxidants, Manganese", "Katu, Ushna, Deepana", "Vata, Kapha", "None", "Vegan", true, "Warming spices that support winter circulation and digestion.", false, null, null),
            food("SHISHIRA", "Cumin-Fennel Warm Digestive Water", "Traditional Beverages", "/images/methi_herbal_water.jpg", "1 cup (240ml)", 8, 0.2, 1.4, 0.2, 0.1, "Hydration, Carminatives", "Ushna, Deepana", "Vata, Kapha", "None", "Vegan", true, "Gentle warm hydration between late-winter meals.", false, null, null),
            food("SHISHIRA", "Dry Stale / Refrigerated Leftovers", "Cereals & Grains", "/images/red_rice_poha.jpg", "1 bowl (150g)", 180, 3.5, 36.0, 1.5, 2.0, "Low fresh micronutrients", "Rooksha, Shita", "None", "None", "Vegan", true, "", true, "Freshly cooked warm Ragi porridge or Moong soup", "Cold dry leftovers aggravate Late Winter Vata dryness.")
        );
        List<SeasonalFood> missing = list.stream()
                .filter(f -> !existingKeys.contains((f.getSeasonCode() + "|" + f.getFoodName()).toLowerCase()))
                .toList();
        if (!missing.isEmpty()) {
            foodRepo.saveAll(missing);
        }
    }

    private SeasonalFood food(String season, String name, String cat, String img, String serving, int cal,
                              double p, double c, double fib, double f, String vit, String ayur, String doshas,
                              String allergens, String diet, boolean pregSafe, String reason,
                              boolean isLimit, String alt, String limitReason) {
        String focus = p >= 8.0 ? "Protein" : (vit.contains("Iron") ? "Iron & Folate" : (vit.contains("Calcium") ? "Calcium" : (fib >= 4.0 ? "High Fibre" : (vit.contains("Vitamin C") ? "Vitamin C" : "Balanced Energy"))));
        double price = cat.contains("Nuts") ? 35.0 : (cat.contains("Dairy") ? 28.0 : (cat.contains("Fruits") ? 30.0 : 20.0));
        return SeasonalFood.builder()
                .seasonCode(season).foodName(name).category(cat).imageUrl(img).servingSize(serving)
                .calories(cal).proteinG(p).carbsG(c).fiberG(fib).fatG(f)
                .vitaminsMinerals(vit).ayurvedicProperties(ayur).suitableDoshas(doshas)
                .allergens(allergens).dietaryType(diet).pregnancySafe(pregSafe)
                .reasonForRecommendation(reason).isFoodsToLimit(isLimit)
                .alternativeFood(alt).limitReason(limitReason)
                .estimatedPriceInr(price)
                .nutrientFocus(focus)
                .sourceName("CCRAS Ritucharya & ICMR-NIN Dietary Guidelines for Indians 2024")
                .sourceUrl("https://ccras.nic.in/wp-content/uploads/2024/06/RITU-CHARYA-Title-Changed.pdf")
                .sourceSection("Shad Ritu Regimen & Tasyashiteeya Adhyaya")
                .evidenceType("Traditional Ayurvedic guidance + Modern nutritional guidance")
                .lastReviewedDate("2026-12-29")
                .build();
    }

    private void backfillFoodMetadataIfMissing() {
        List<SeasonalFood> all = foodRepo.findAll();
        boolean changed = false;
        for (SeasonalFood f : all) {
            if (f.getSourceName() == null || f.getNutrientFocus() == null) {
                String vit = f.getVitaminsMinerals() != null ? f.getVitaminsMinerals() : "";
                double p = f.getProteinG() != null ? f.getProteinG() : 0.0;
                double fib = f.getFiberG() != null ? f.getFiberG() : 0.0;
                f.setNutrientFocus(p >= 8.0 ? "Protein" : (vit.contains("Iron") ? "Iron & Folate" : (vit.contains("Calcium") ? "Calcium" : (fib >= 4.0 ? "High Fibre" : (vit.contains("Vitamin C") ? "Vitamin C" : "Balanced Energy")))));
                f.setEstimatedPriceInr(f.getCategory().contains("Nuts") ? 35.0 : (f.getCategory().contains("Dairy") ? 28.0 : (f.getCategory().contains("Fruits") ? 30.0 : 20.0)));
                f.setSourceName("CCRAS Ritucharya & ICMR-NIN Dietary Guidelines for Indians 2024");
                f.setSourceUrl("https://ccras.nic.in/wp-content/uploads/2024/06/RITU-CHARYA-Title-Changed.pdf");
                f.setSourceSection("Shad Ritu Regimen & Tasyashiteeya Adhyaya");
                f.setEvidenceType("Traditional Ayurvedic guidance + Modern nutritional guidance");
                f.setLastReviewedDate("2026-12-29");
                changed = true;
            }
        }
        if (changed) {
            foodRepo.saveAll(all);
        }
    }

    private void seedRecipes() {
        if (recipeRepo.count() > 0) return;
        List<SeasonalRecipe> recipes = List.of(
            // VASANTA
            recipe("VASANTA", "Breakfast", "Steamed Barley Vegetable Upma", "/images/barley_vegetable_upma.jpg", 10, 15, "1 bowl (220g)",
                "Barley (Jav): 60g|Carrots & Peas: 60g|Ginger & Cumin: 1 tsp|Olive Oil: 1 tsp|Curry Leaves: 6 leaves",
                "Soak washed barley 20 mins and drain.|Temper cumin, ginger, and curry leaves in oil.|Saute vegetables 3 mins, add barley and 1.5 cups water.|Simmer covered 12 mins until tender.",
                275, 7.8, 49.0, 7.2, 5.2, "Beta-glucan, Manganese, Vitamin A", "Kapha, Pitta", "Gluten", "Vegan", true),
            recipe("VASANTA", "Mid-Morning", "Pomegranate & Roasted Cumin Bowl", "/images/pomegranate_cumin.jpg", 5, 0, "1 small bowl (140g)",
                "Fresh Pomegranate Arils: 130g|Roasted Cumin Powder: 1/4 tsp|Pinch of Black Salt: 1 pinch",
                "Combine fresh pomegranate arils in a bowl.|Sprinkle roasted cumin and a light pinch of black salt.|Serve fresh at room temperature.",
                118, 2.4, 26.5, 5.5, 1.4, "Vitamin C, Potassium, Polyphenols", "Tridoshic", "None", "Vegan", true),
            recipe("VASANTA", "Lunch", "Jowar Bhakri with Sprouted Moong Usal", "/images/jowar_bhakri_moong_usal.jpg", 15, 20, "2 bhakris + 1 bowl",
                "Jowar Flour: 80g|Sprouted Green Moong: 100g|Tomato & Onion: 60g|Turmeric & Cumin: 1 tsp|Cold-pressed Oil: 1 tsp",
                "Knead jowar flour with warm water and roast bhakris on hot tawa.|Cook sprouted moong with turmeric and cumin.|Simmer in light tomato-onion masala 10 mins and serve warm.",
                420, 16.5, 72.0, 12.4, 6.5, "Iron, Folate, Magnesium, Plant Protein", "Kapha, Pitta", "None", "Vegan", true),
            recipe("VASANTA", "Evening Snack", "Roasted Phool Makhana with Turmeric", "/images/roasted_phool_makhana.jpg", 2, 8, "1 cup (35g)",
                "Phool Makhana (Foxnuts): 35g|A2 Ghee or Olive Oil: 1/2 tsp|Turmeric & Black Pepper: 1/4 tsp",
                "Dry roast makhana on low flame 6 mins until crisp.|Toss with oil, turmeric, and cracked black pepper.|Cool slightly and enjoy.",
                138, 3.5, 24.0, 2.2, 3.0, "Calcium, Magnesium", "Tridoshic", "None", "Vegan", true),
            recipe("VASANTA", "Dinner", "Clear Palak & Moong Broth with Ragi Roti", "/images/palak_moong_broth_jowar_bhakri.jpg", 10, 15, "1 bowl + 1 roti",
                "Yellow Moong Dal: 40g|Chopped Spinach: 70g|Garlic & Cumin: 1 tsp|Ragi Flour: 45g",
                "Boil moong dal with turmeric until soft.|Fold in chopped spinach and cumin-garlic tempering.|Serve hot alongside 1 soft ragi roti.",
                310, 13.0, 52.0, 8.8, 4.5, "Iron, Calcium, Folate", "Kapha, Pitta", "None", "Vegan", true),

            // GRISHMA
            recipe("GRISHMA", "Breakfast", "Cooling Coconut Rice Porridge", "/images/coconut_rice_porridge.jpg", 5, 15, "1 bowl (240g)",
                "Soft White/Red Rice: 60g|Thin Coconut Milk: 120ml|Cardamom Powder: 1/4 tsp|Peeled Almonds: 4",
                "Simmer washed rice in water until very soft.|Stir in thin coconut milk and cardamom off the heat.|Top with sliced peeled almonds.",
                295, 6.2, 48.0, 2.5, 8.5, "Manganese, Vitamin E, Electrolytes", "Pitta, Vata", "Tree Nuts", "Vegan", true),
            recipe("GRISHMA", "Mid-Morning", "Tender Coconut Water with Sabja", "/images/coconut_water_sabja.jpg", 10, 0, "1 tall glass (250ml)",
                "Fresh Tender Coconut Water: 240ml|Pre-soaked Sabja (Basil) Seeds: 1 tsp|Fresh Lime: 1/2 tsp",
                "Soak sabja seeds in water for 10 mins until translucent.|Stir into chilled/room-temp coconut water with lime.|Drink fresh.",
                62, 1.8, 11.5, 3.2, 0.8, "Potassium, Magnesium, Soluble Fibre", "Pitta, Vata", "None", "Vegan", true),
            recipe("GRISHMA", "Lunch", "Phulka with Tur Dal, Karela & Cucumber", "/images/phulka_dal_karela_thali.jpg", 15, 25, "2 phulkas + 1 bowl dal",
                "Whole Wheat Flour: 70g|Tur Dal: 50g|Karela / Cucumber: 120g|Coriander & Cumin: 1 tsp|Cow Ghee: 1 tsp",
                "Cook tur dal with turmeric and mild cumin tempering.|Saute thinly sliced karela lightly.|Serve with 2 soft phulkas and fresh cucumber slices.",
                445, 15.2, 76.0, 11.0, 7.8, "Folate, Iron, Vitamin C", "Pitta, Vata", "Gluten, Dairy", "Vegetarian", true),
            recipe("GRISHMA", "Evening Snack", "Roasted Chana Sattu Jeera Cooler", "/images/sattu_cooler_jeera.jpg", 5, 0, "1 glass (250ml)",
                "Roasted Chana Sattu: 25g|Cool Water: 230ml|Roasted Cumin & Mint: 1/2 tsp|Lemon Juice: 1 tsp",
                "Whisk sattu smoothly into water to avoid lumps.|Add roasted cumin, crushed mint, and lemon juice.|Serve immediately.",
                105, 5.8, 16.5, 3.8, 1.4, "Plant Protein, Iron, Vitamin C", "Pitta, Kapha", "None", "Vegan", true),
            recipe("GRISHMA", "Dinner", "Light Bottle Gourd & Moong Soup", "/images/lauki_moong_soup.jpg", 10, 15, "1 warm bowl (260ml)",
                "Peeled Bottle Gourd (Lauki): 150g|Yellow Moong Dal: 35g|Coriander Leaves: 1 tbsp|Cumin: 1/2 tsp",
                "Pressure cook diced lauki and moong dal with 2 cups water.|Blend lightly for a silky broth, season with cumin and coriander.|Serve warm.",
                215, 9.5, 36.0, 5.8, 2.8, "Potassium, Folate, Vitamin C", "Tridoshic", "None", "Vegan", true),

            // VARSHA
            recipe("VARSHA", "Breakfast", "Moong & Oats Chilla with Mint Chutney", "/images/moong_dal_cheela.jpg", 10, 12, "2 chillas (190g)",
                "Yellow Moong Dal (soaked): 60g|Rolled Oats: 25g|Ginger & Cumin: 1 tsp|Olive Oil: 1 tsp",
                "Grind soaked moong, oats, and ginger into a smooth batter.|Pour onto hot non-stick tawa and cook crisp with minimal oil.|Serve hot with fresh mint chutney.",
                315, 14.5, 45.0, 7.8, 7.5, "Folate, Iron, Soluble Fibre", "Tridoshic", "None", "Vegan", true),
            recipe("VARSHA", "Mid-Morning", "Warm Ginger-Tulsi Infusion & Walnuts", "/images/ginger_tulsi_tea_walnuts.jpg", 5, 5, "1 cup + 2 walnuts",
                "Fresh Crushed Ginger: 1/2 tsp|Fresh Tulsi Leaves: 4|Water: 200ml|Walnut Halves: 2",
                "Boil water with ginger and tulsi for 4 mins.|Strain into a cup and pair with 2 walnut halves.",
                52, 1.2, 2.0, 0.6, 4.5, "Omega-3 ALA, Gingerol", "Vata, Kapha", "Tree Nuts", "Vegan", false),
            recipe("VARSHA", "Lunch", "Tridoshic Moong Dal Khichdi with Lauki", "/images/moong_dal_khichdi.jpg", 10, 20, "1 bowl (260g)",
                "Basmati Rice: 55g|Yellow Moong Dal: 45g|Diced Bottle Gourd: 80g|Turmeric, Cumin & Hing: 1 tsp|A2 Ghee or Oil: 1 tsp",
                "Wash rice and dal thoroughly.|Temper cumin and hing in ghee/oil, add lauki, rice, dal, and 3 cups water.|Cook until soft and porridge-like.",
                365, 13.8, 62.0, 6.8, 6.5, "Folate, Potassium, Easily Digestible Protein", "Tridoshic", "Dairy", "Vegetarian", true),
            recipe("VARSHA", "Evening Snack", "Boiled Kala Chana Chaat (Warm)", "/images/kala_chana_chaat.jpg", 10, 15, "1 bowl (150g)",
                "Boiled Kala Chana: 120g|Finely Chopped Tomato & Ginger: 30g|Lemon & Roasted Cumin: 1 tsp",
                "Warm freshly boiled kala chana.|Toss with ginger, tomato, cumin, and lemon juice.|Eat freshly prepared.",
                195, 10.2, 31.0, 8.2, 2.8, "Iron, Folate, Zinc", "Kapha, Pitta", "None", "Vegan", true),
            recipe("VARSHA", "Dinner", "Steamed Turai Curry with 1 Ragi Roti", "/images/turai_curry_ragi_roti.jpg", 10, 15, "1 bowl + 1 roti",
                "Ridge Gourd (Turai): 160g|Yellow Moong Dal: 30g|Ragi Flour: 45g|Cumin & Turmeric: 1/2 tsp",
                "Cook diced turai with moong dal and turmeric.|Prepare 1 soft ragi roti on tawa.|Serve warm for light monsoon dinner.",
                275, 10.5, 48.0, 7.5, 3.8, "Calcium, Iron, Vitamin C", "Tridoshic", "None", "Vegan", true),

            // SHARAD
            recipe("SHARAD", "Breakfast", "Vegetable Quinoa & Sprouted Moong Poha", "/images/quinoa_moong_poha.jpg", 10, 12, "1 bowl (210g)",
                "Flattened Rice / Quinoa: 65g|Sprouted Moong: 45g|Peas & Carrots: 50g|Curry Leaves & Lemon: 1 tsp",
                "Rinse poha/cooked quinoa.|Temper mustard seeds and curry leaves, add veggies and sprouts.|Fold in poha, steam 3 mins, finish with lemon.",
                325, 12.2, 54.0, 7.0, 6.0, "Iron, Folate, Vitamin C", "Pitta, Kapha", "None", "Vegan", true),
            recipe("SHARAD", "Mid-Morning", "Fresh Amla & Mint Detox Infusion", "/images/amla_mint_detox.jpg", 5, 0, "1 glass (220ml)",
                "Fresh Amla Juice: 20ml|Fresh Mint Leaves: 6|Water: 200ml|Roasted Cumin: 1/4 tsp",
                "Dilute fresh amla juice in room-temperature water.|Add crushed mint and roasted cumin.|Drink mid-morning.",
                24, 0.4, 5.2, 1.0, 0.1, "Vitamin C, Antioxidants", "Pitta, Kapha", "None", "Vegan", true),
            recipe("SHARAD", "Lunch", "Red Rice with Rajma & French Beans", "/images/red_rice_rajma_beans.jpg", 15, 25, "1 bowl rice + 1 katori curry",
                "Cooked Red Rice: 130g|Kidney Beans (Rajma): 100g|Steamed French Beans: 70g|Coriander & Cumin: 1 tsp",
                "Simmer pre-soaked rajma in mild tomato-coriander gravy.|Serve with steamed red rice and crisp French beans.",
                445, 17.5, 78.0, 13.5, 6.8, "Complete Amino Acids, Iron, Folate", "Pitta, Vata", "None", "Vegan", true),
            recipe("SHARAD", "Evening Snack", "Sprouted Moong & Pomegranate Salad", "/images/sprouted_moong_pomegranate_salad.jpg", 10, 0, "1 bowl (160g)",
                "Steamed Sprouted Moong: 90g|Pomegranate Arils: 60g|Lemon & Mint: 1 tsp",
                "Lightly steam sprouts 3 mins and cool.|Toss with pomegranate arils, mint, and lemon.",
                165, 9.2, 29.0, 6.5, 1.2, "Vitamin C, Folate, Plant Protein", "Pitta, Kapha", "None", "Vegan", true),
            recipe("SHARAD", "Dinner", "Brown Rice, Pumpkin Dal & Rasam", "/images/brown_rice_pumpkin_dal_rasam.jpg", 10, 20, "1 bowl (260g)",
                "Brown Rice: 60g|Red Pumpkin: 80g|Yellow Moong Dal: 40g|Coriander & Pepper: 1/2 tsp",
                "Cook brown rice and pumpkin-moong dal softly.|Prepare light coriander rasam and serve warm together.",
                345, 11.8, 64.0, 7.2, 4.2, "Beta-Carotene, Potassium, Folate", "Pitta, Vata", "None", "Vegan", true),

            // HEMANTA
            recipe("HEMANTA", "Breakfast", "Warm Broken Wheat & Carrot Porridge", "/images/warm_dalia_carrot_porridge.jpg", 5, 15, "1 bowl (230g)",
                "Broken Wheat (Dalia): 60g|Grated Carrot: 60g|Milk or Almond Milk: 150ml|Cardamom & 4 Almonds: 10g",
                "Roast dalia lightly, boil in water 10 mins with grated carrot.|Add warm milk and cardamom, simmer 4 mins.|Top with almonds.",
                335, 10.5, 56.0, 7.4, 7.5, "Beta-Carotene, Calcium, Fibre", "Vata, Pitta", "Gluten, Dairy, Tree Nuts", "Vegetarian", true),
            recipe("HEMANTA", "Mid-Morning", "Soaked Munakka & Peeled Almonds", "/images/soaked_munakka_almonds.jpg", 5, 0, "10 raisins + 4 almonds",
                "Soaked Black Raisins (Munakka): 10 pcs|Peeled Soaked Almonds: 4 pcs",
                "Soak overnight in clean water.|Peel almonds and eat together mid-morning.",
                88, 2.0, 14.5, 1.6, 2.8, "Iron, Vitamin E, Potassium", "Vata, Pitta", "Tree Nuts", "Vegan", true),
            recipe("HEMANTA", "Lunch", "Bajra Roti with Palak Dal & Carrot", "/images/bajra_palak_dal_carrot.jpg", 15, 20, "2 rotis + 1 bowl dal",
                "Bajra (Pearl Millet) Flour: 80g|Spinach & Tur Dal: 150g|A2 Ghee: 1 tsp|Carrot Salad: 60g",
                "Prepare warm bajra rotis.|Cook spinach-dal tadka with garlic and cumin.|Serve hot with a drizzle of ghee and carrot salad.",
                465, 16.0, 76.0, 12.2, 10.5, "Iron, Magnesium, Folate, Vitamin A", "Vata, Kapha", "Dairy", "Vegetarian", true),
            recipe("HEMANTA", "Evening Snack", "Spiced CCF Tea with Roasted Chana", "/images/ccf_digestive_tea.jpg", 5, 5, "1 cup + 30g chana",
                "Cumin, Coriander, Fennel Seeds: 1 tsp|Roasted Chana: 30g|Water: 220ml",
                "Simmer CCF seeds in water 5 mins and strain.|Pair with crisp roasted chana.",
                115, 6.2, 18.0, 4.5, 1.8, "Iron, Plant Protein, Fibre", "Tridoshic", "None", "Vegan", true),
            recipe("HEMANTA", "Dinner", "Paneer / Tofu & Zucchini Quinoa Bowl", "/images/paneer_zucchini_quinoa_bowl.jpg", 10, 15, "1 warm bowl (260g)",
                "Grilled Paneer or Tofu: 90g|Cooked Quinoa: 120g|Zucchini & Bell Peppers: 90g|Cumin & Olive Oil: 1 tsp",
                "Saute zucchini and peppers with cumin.|Toss with grilled paneer/tofu and warm jeera quinoa.",
                395, 21.5, 38.0, 6.2, 16.5, "Protein, Calcium, Iron", "Vata, Pitta", "Dairy, Soy", "Vegetarian", true),

            // SHISHIRA
            recipe("SHISHIRA", "Breakfast", "Calcium-Rich Warm Ragi Porridge", "/images/warm_ragi_porridge.jpg", 5, 12, "1 warm bowl (230g)",
                "Finger Millet (Ragi) Flour: 50g|Milk or Fortified Almond Milk: 180ml|Date/Jaggery: 1 tsp|Sesame Seeds: 1 tsp",
                "Whisk ragi flour in cold water to a smooth slurry.|Cook stirring 6 mins until glossy, add warm milk and date/jaggery.|Top with toasted sesame seeds.",
                315, 8.8, 52.0, 6.2, 7.2, "Calcium, Iron, Amino Acids", "Vata, Pitta", "Dairy, Sesame", "Vegetarian", true),
            recipe("SHISHIRA", "Mid-Morning", "Fresh Guava Slices with Cinnamon", "/images/guava_cinnamon_slices.jpg", 5, 0, "1 medium fruit (150g)",
                "Ripe Guava: 150g|Cinnamon Powder: 1/4 tsp|Black Salt: 1 pinch",
                "Slice fresh guava.|Dust lightly with cinnamon and black salt.",
                86, 3.0, 18.2, 7.2, 1.1, "Vitamin C, Dietary Fibre", "Tridoshic", "None", "Vegan", true),
            recipe("SHISHIRA", "Lunch", "Millet Pulao with Roasted Chana & Raita", "/images/millet_pulao_raita.jpg", 15, 20, "1 bowl (280g)",
                "Foxtail Millet: 75g|Mixed Winter Veggies: 100g|Roasted Chana Dal: 25g|Ginger & Cumin: 1 tsp",
                "Cook millet with sauteed winter vegetables, ginger, and roasted chana dal.|Serve warm.",
                420, 13.5, 71.0, 10.2, 8.5, "Iron, Magnesium, B Vitamins", "Vata, Kapha", "None", "Vegan", true),
            recipe("SHISHIRA", "Evening Snack", "Warm Methi & Oats Idli with Sambar", "/images/methi_oats_idli.jpg", 10, 15, "2 idlis + 1 cup sambar",
                "Oats & Sooji Batter: 120g|Fresh Methi Leaves: 30g|Vegetable Sambar: 120ml",
                "Steam fenugreek-oats idlis 10 mins.|Serve hot with lentil-vegetable sambar.",
                265, 10.2, 44.0, 6.8, 4.8, "Soluble Fibre, Iron, Folate", "Vata, Kapha", "Gluten", "Vegan", true),
            recipe("SHISHIRA", "Dinner", "Warm Red Rice Kanji with Turai", "/images/red_rice_kanji_turai.jpg", 10, 20, "1 warm bowl (270g)",
                "Red Rice: 55g|Ridge Gourd: 120g|Ginger & Cumin: 1/2 tsp|A2 Ghee: 1/2 tsp",
                "Simmer red rice into a warm soothing kanji gruel.|Serve with lightly spiced steamed ridge gourd.",
                285, 6.8, 54.0, 4.8, 4.2, "B Vitamins, Potassium, Hydration", "Vata, Pitta", "Dairy", "Vegetarian", true)
        );
        recipeRepo.saveAll(recipes);
    }

    private SeasonalRecipe recipe(String season, String slot, String name, String img, int prep, int cook, String serving,
                                  String ings, String steps, int cal, double p, double c, double fib, double f,
                                  String micro, String doshas, String allergens, String diet, boolean pregSafe) {
        return SeasonalRecipe.builder()
                .seasonCode(season).mealSlot(slot).recipeName(name).imageUrl(img)
                .prepTimeMins(prep).cookTimeMins(cook).servingSize(serving)
                .ingredientsText(ings).instructionsText(steps)
                .calories(cal).proteinG(p).carbsG(c).fiberG(fib).fatG(f)
                .micronutrients(micro).suitableDoshas(doshas).allergens(allergens)
                .dietaryType(diet).pregnancySafe(pregSafe).build();
    }

    private void seedLifestyle() {
        if (lifestyleRepo.count() > 0) return;
        String[] seasons = {"VASANTA", "GRISHMA", "VARSHA", "SHARAD", "HEMANTA", "SHISHIRA"};
        for (String s : seasons) {
            boolean isHot = "GRISHMA".equals(s) || "SHARAD".equals(s);
            boolean isCold = "HEMANTA".equals(s) || "SHISHIRA".equals(s);
            boolean isMonsoon = "VARSHA".equals(s);
            List<SeasonalLifestyle> items = List.of(
                life(s, 1, "06:00 AM", "Wake-up & Mindful Rising",
                    isCold ? "Wake gently around sunrise after adequate restorative sleep." : "Wake around Brahma Muhurta / sunrise in fresh morning air.",
                    "Aligns circadian cortisol rhythm and supports smooth bowel evacuation.", "Adjust wake time flexibly for shift work, pregnancy, or recovery."),
                life(s, 2, "06:20 AM", "Morning Hydration (Ushapan)",
                    isCold || isMonsoon ? "Sip 1 glass of warm plain or cumin-boiled water." : "Drink 1 glass of room-temperature water.",
                    "Gently awakens peristalsis without shocking Agni.", "Avoid ice-cold water first thing in the morning."),
                life(s, 3, "06:45 AM", "Bathing & Personal Hygiene",
                    isCold ? "Warm sesame oil massage (Abhyanga) followed by a warm bath." : "Refresh with a comfortable lukewarm or cool bath.",
                    "Supports circulation, skin barrier, and sensory clarity.", "Skip vigorous oil massage during fever or acute indigestion."),
                life(s, 4, "07:30 AM", "Morning Movement & Yoga",
                    isHot ? "Gentle morning yoga and breathing before peak heat." : "Brisk walk, Surya Namaskar, or mobility flow in morning light.",
                    "Stimulates metabolism and lymph flow matched to seasonal climate.", "Modify intensity during pregnancy, menstruation, or joint pain."),
                life(s, 5, "08:30 AM", "Breakfast Timing",
                    "Eat a freshly prepared, season-aligned breakfast within 2 hours of waking.",
                    "Stabilizes blood glucose and honors morning Agni.", "Avoid skipping breakfast during strong winter Agni or pregnancy."),
                life(s, 6, "01:00 PM", "Main Midday Meal & Brief Rest",
                    isHot ? "Have a balanced lunch and rest in a cool, shaded space (avoid heavy sleep if Kapha)." : "Enjoy your largest, nutrient-dense meal at midday when Agni peaks.",
                    "Digestive enzymes peak around solar noon.", "Wait at least 2 hours after eating before lying flat."),
                life(s, 7, "07:30 PM", "Light Early Dinner & Wind-Down",
                    "Eat a warm, easily digestible dinner 2–3 hours before bed; take a slow 10-minute stroll.",
                    "Prevents overnight Ama (sluggish digestion) and supports deep sleep.", "Include a light bedtime snack if clinically needed (e.g., pregnancy/diabetes)."),
                life(s, 8, "10:00 PM", "Restorative Sleep Routine",
                    "Dim screens 30 mins prior; practice 5 mins of slow diaphragmatic breathing.",
                    "Promotes cellular repair and Vata-Pitta nervous system calm.", "Keep room comfortable and well-ventilated.")
            );
            lifestyleRepo.saveAll(items);
        }
    }

    private SeasonalLifestyle life(String s, int order, String time, String title, String desc, String rat, String caution) {
        return SeasonalLifestyle.builder().seasonCode(s).sortOrder(order).timeSlot(time)
                .activityTitle(title).description(desc).ayurvedicRationale(rat).cautionNote(caution).build();
    }

    private void seedYoga() {
        if (yogaRepo.count() > 0) return;
        List<SeasonalYoga> list = List.of(
            yoga("VASANTA", "Brisk Morning Walk & Surya Namaskar", "Walking", "/images/yoga/bhujangasana.jpg", 25, "Moderate", "Walk briskly for 15 mins followed by 4–6 mindful rounds of Sun Salutations.", "Supports circulation and helps counter Spring Kapha sluggishness.", "Replace deep backbends with gentle cat-cow during pregnancy.", false, false),
            yoga("VASANTA", "Bharadvajasana (Gentle Seated Twist)", "Yoga", "/images/yoga/bharadvajasana.jpg", 10, "Gentle", "Sit tall with legs swept to one side; lengthen spine on inhale and twist gently on exhale.", "Encourages thoracic mobility and digestive comfort.", "Avoid deep abdominal compression during pregnancy or acute back pain.", true, false),
            yoga("VASANTA", "Bhramari Pranayama (Humming Breath)", "Breathing", "/images/yoga/bhramari.jpg", 8, "Gentle", "Inhale calmly and exhale with a soft humming sound for 6–8 rounds.", "Promotes parasympathetic relaxation and mental clarity.", "Keep breath effortless without straining.", true, false),

            yoga("GRISHMA", "Moonlight Evening Walk & Stretching", "Walking", "/images/yoga/ananda-balasana.jpg", 20, "Gentle", "Take a relaxed 20-minute walk after sunset followed by gentle hamstring/hip stretches.", "Maintains fitness safely while avoiding daytime heat exhaustion.", "Avoid outdoor exercise between 11 AM and 4 PM in extreme summer heat.", true, true),
            yoga("GRISHMA", "Baddha Konasana (Butterfly Pose)", "Yoga", "/images/yoga/baddha-konasana.jpg", 10, "Gentle", "Bring soles of feet together, sit tall on a folded blanket, and breathe smoothly.", "Gently opens hips and supports pelvic relaxation.", "Support knees with cushions if tight or pregnant.", true, false),
            yoga("GRISHMA", "Diaphragmatic Cooling Breath", "Breathing", "/images/yoga/diaphragmatic-breathing.jpg", 10, "Gentle", "Place one hand on belly, inhale slowly through nose, exhale longer than inhale.", "Calms Pitta irritability and lowers perceived heat stress.", "Practice in a cool ventilated room.", true, false),

            yoga("VARSHA", "Indoor Joint Mobility & Cat-Cow Flow", "Stretching", "/images/yoga/balasana.jpg", 15, "Gentle", "Alternate gentle spinal flexion and extension on hands and knees for 8–10 slow breaths.", "Keeps joints supple when humid monsoon weather limits outdoor walks.", "Use a cushioned mat for knees.", true, false),
            yoga("VARSHA", "Ardha Matsyendrasana (Modified Twist)", "Yoga", "/images/yoga/ardha-matsyendrasana.jpg", 10, "Moderate", "Sit with one leg extended, twist gently toward bent knee while keeping spine long.", "Supports abdominal circulation and digestive comfort.", "Use open-twist variation during pregnancy.", false, false),
            yoga("VARSHA", "Dirga Pranayama (Three-Part Breath)", "Breathing", "/images/yoga/dirga-pranayama.jpg", 10, "Gentle", "Breathe smoothly into abdomen, ribs, and upper chest in 3 sequential stages.", "Calms Vata restlessness common on rainy days.", "Avoid breath-holding during pregnancy or hypertension.", true, false),

            yoga("SHARAD", "Janu Sirsasana (Seated Forward Fold)", "Yoga", "/images/yoga/janu-sirsasana.jpg", 12, "Gentle", "Extend one leg, fold forward gently from hips without rounding the lower back.", "Cools and settles Autumn Pitta agitation.", "Keep belly spacious and use a strap if pregnant.", true, false),
            yoga("SHARAD", "Evening Leisure Walk", "Walking", "/images/yoga/adho-mukha-svanasana.jpg", 25, "Gentle", "Walk at a steady, comfortable pace in evening cool air.", "Supports cardiovascular health and post-dinner glycemic balance.", "Stay hydrated in warm September afternoons.", true, true),
            yoga("SHARAD", "Bhramari Relaxation", "Relaxation", "/images/yoga/bhramari.jpg", 10, "Gentle", "Sit comfortably with eyes closed and practice 8 calm humming exhalations.", "Soothes nervous tension and promotes restful sleep.", "Safe for all stages when practiced gently.", true, false),

            yoga("HEMANTA", "Active Morning Mobility & Bhujangasana", "Yoga", "/images/yoga/bhujangasana.jpg", 25, "Active", "Warm up joints 5 mins, then practice gentle Cobra lifts and standing lunges.", "Builds warmth and muscular strength during crisp Early Winter.", "Skip prone belly poses in 2nd/3rd trimester pregnancy.", false, false),
            yoga("HEMANTA", "Gomukhasana (Shoulder & Hip Opener)", "Stretching", "/images/yoga/gomukhasana.jpg", 10, "Moderate", "Cross knees comfortably and reach arms gently behind back using a strap if needed.", "Relieves cold-weather shoulder and hip stiffness.", "Use a cushion under hips for comfort.", true, false),
            yoga("HEMANTA", "Mindful Diaphragmatic Breathing", "Breathing", "/images/yoga/diaphragmatic-breathing.jpg", 10, "Gentle", "Slow nasal breathing to warm and steady the breath.", "Balances Vata dryness and supports focus.", "Keep breath smooth.", true, false),

            yoga("SHISHIRA", "Morning Sunlight Walk & Stretching", "Walking", "/images/yoga/ardha-ustrasana.jpg", 25, "Moderate", "Walk 20 mins in morning sunlight followed by gentle chest-opening stretches.", "Supports Vitamin D synthesis and winter joint warmth.", "Warm up indoors first on freezing mornings.", true, false),
            yoga("SHISHIRA", "Balasana (Restorative Child's Pose)", "Relaxation", "/images/yoga/balasana.jpg", 10, "Gentle", "Kneel with big toes touching, knees wide, and rest forehead on mat or bolster.", "Gently relaxes lower back and calms Vata.", "Widen knees generously during pregnancy.", true, false),
            yoga("SHISHIRA", "Dirga Pranayama", "Breathing", "/images/yoga/dirga-pranayama.jpg", 10, "Gentle", "Practice 8–10 deep, unhurried three-part breaths.", "Maintains lung capacity and calm focus.", "Avoid breath retention if pregnant.", true, false)
        );
        yogaRepo.saveAll(list);
    }

    private SeasonalYoga yoga(String season, String name, String type, String img, int dur, String diff,
                              String inst, String ben, String safety, boolean pregSafe, boolean heatSens) {
        return SeasonalYoga.builder().seasonCode(season).activityName(name).activityType(type)
                .imageUrl(img).durationMins(dur).difficultyLevel(diff).instructions(inst)
                .benefits(ben).safetyPrecautions(safety).pregnancySafe(pregSafe).heatSensitive(heatSens).build();
    }

    private void seedDrinks() {
        if (drinkRepo.count() > 0) return;
        List<SeasonalDrink> list = List.of(
            drink("VASANTA", "Warm Cumin-Coriander Infused Water", "/images/ccf_digestive_tea.jpg", "Roasted cumin 1/2 tsp, coriander seeds 1/2 tsp, warm water 250ml", "Steep lightly crushed seeds in hot water 5 mins, strain and sip warm.", "1 cup (250ml)", 8, "Trace potassium & antioxidants", "None", "Suitable for most adults; consult clinician if taking concentrated herbs.", true),
            drink("VASANTA", "Fresh Pomegranate Cooler", "/images/pomegranate_cumin.jpg", "Fresh pomegranate juice 120ml, water 100ml, pinch roasted cumin", "Dilute fresh juice with water and add a pinch of cumin.", "1 glass (220ml)", 75, "Vitamin C, Potassium, Polyphenols", "None", "Moderate portion for diabetes/GDM.", true),

            drink("GRISHMA", "Tender Coconut Water with Sabja", "/images/coconut_water_sabja.jpg", "Tender coconut water 240ml, soaked sabja seeds 1 tsp", "Soak sabja seeds 10 mins and stir into fresh coconut water.", "1 glass (250ml)", 60, "Potassium (450mg), Magnesium, Soluble Fibre", "None", "Monitor potassium in chronic kidney disease.", true),
            drink("GRISHMA", "Roasted Chana Sattu Cooler", "/images/sattu_cooler_jeera.jpg", "Roasted chana sattu 25g, water 230ml, roasted jeera, lemon", "Whisk sattu into cool water with jeera and fresh lemon.", "1 glass (250ml)", 105, "5.8g Protein, Iron, Vitamin C", "None", "Drink fresh; avoid excess salt in hypertension.", true),
            drink("GRISHMA", "Mint Masala Buttermilk (Chaas)", "/images/mint_masala_chaas.jpg", "Fresh low-fat curd 50g, water 180ml, mint, roasted cumin", "Churn curd and water smoothly; garnish with mint and cumin.", "1 glass (230ml)", 48, "Probiotics, Calcium, Electrolytes", "Dairy", "Skip if dairy-allergic or lactose-intolerant.", true),

            drink("VARSHA", "Boiled & Cooled Ajwain-Cumin Water", "/images/methi_herbal_water.jpg", "Water 250ml, cumin 1/4 tsp, ajwain pinch", "Boil water thoroughly 5 mins with cumin, cool to warm, strain.", "1 cup (250ml)", 5, "Hygienic hydration", "None", "Boiled/filtered water is essential during monsoon.", true),
            drink("VARSHA", "Light Bottle Gourd & Moong Broth", "/images/lauki_moong_soup.jpg", "Lauki, yellow moong, water, coriander", "Simmer strained vegetable-moong broth and sip warm.", "1 mug (220ml)", 85, "Potassium, Folate, Amino Acids", "None", "Safe and gentle on monsoon digestion.", true),

            drink("SHARAD", "Amla & Fresh Mint Water", "/images/amla_mint_detox.jpg", "Fresh amla juice 15ml, water 220ml, crushed mint", "Dilute fresh amla juice in water with crushed mint leaves.", "1 glass (235ml)", 20, "Vitamin C, Polyphenols", "None", "Avoid on an empty stomach if sensitive to acidity.", true),
            drink("SHARAD", "Coconut & Sabja Cooling Elixir", "/images/coconut_sabja_cooler.jpg", "Coconut water 200ml, soaked sabja 1 tsp", "Combine soaked sabja with tender coconut water.", "1 glass (210ml)", 52, "Electrolytes, Soluble Fibre", "None", "Monitor potassium in kidney conditions.", true),

            drink("HEMANTA", "Warm Golden Turmeric Milk (Haldi Doodh)", "/images/golden_turmeric_milk.jpg", "Pasteurized milk or almond milk 200ml, turmeric 1/4 tsp, cardamom", "Simmer milk gently with culinary pinch of turmeric and cardamom.", "1 cup (200ml)", 130, "Calcium, Vitamin B12, Protein", "Dairy", "Use fortified almond/soy milk if lactose-intolerant; culinary pinch only in pregnancy.", true),
            drink("HEMANTA", "Warm Ginger-Tulsi Infusion (Non-Pregnancy)", "/images/ginger_tulsi_tea_walnuts.jpg", "Fresh ginger 1/2 tsp, 4 tulsi leaves, water 220ml", "Simmer 4 mins and strain warm.", "1 cup (220ml)", 6, "Warming hydration", "None", "Avoid concentrated herbal infusions during pregnancy without obstetric approval.", false),

            drink("SHISHIRA", "Warm Spiced Almond-Cardamom Milk", "/images/golden_turmeric_milk.jpg", "Warm fortified almond or dairy milk 200ml, cardamom, nutmeg pinch", "Warm gently and infuse with cardamom.", "1 cup (200ml)", 110, "Calcium, Vitamin D, Magnesium", "Tree Nuts, Dairy", "Choose dairy-free or nut-free milk per allergies.", true),
            drink("SHISHIRA", "Cumin-Fennel Warm Digestive Water", "/images/ccf_digestive_tea.jpg", "Cumin 1/2 tsp, fennel 1/2 tsp, warm water 250ml", "Steep 5 mins and sip warm between meals.", "1 cup (250ml)", 8, "Warm hydration", "None", "Gentle winter hydration.", true)
        );
        drinkRepo.saveAll(list);
    }

    private SeasonalDrink drink(String season, String name, String img, String ings, String prep,
                                String serving, int cal, String nut, String allergens, String prec, boolean pregSafe) {
        return SeasonalDrink.builder().seasonCode(season).drinkName(name).imageUrl(img).ingredients(ings)
                .preparationMethod(prep).servingSize(serving).calories(cal).nutritionalInfo(nut)
                .allergens(allergens).medicalPrecautions(prec).pregnancySafe(pregSafe).build();
    }

    private void seedTips() {
        if (tipRepo.count() > 0) return;
        List<SeasonalTip> tips = List.of(
            tip("VASANTA", "Favor Light, Bitter & Warming Grains", "Choose barley, sprouted moong, and fresh greens to balance Spring Kapha without feeling heavy.", "/images/barley_vegetable_upma.jpg"),
            tip("VASANTA", "Avoid Daytime Napping", "Stay active after lunch with a short walk instead of sleeping during the day in Spring.", "/images/yoga/bhujangasana.jpg"),
            tip("GRISHMA", "Hydrate Steadily Before Thirst Peaks", "Sip coconut water, sattu cooler, or room-temperature water throughout hot summer hours.", "/images/coconut_water_sabja.jpg"),
            tip("GRISHMA", "Shift Exercise to Dawn or Dusk", "Avoid strenuous outdoor workouts under harsh midday sun to protect hydration and Pitta.", "/images/yoga/diaphragmatic-breathing.jpg"),
            tip("VARSHA", "Eat Freshly Cooked Warm Meals", "Prioritize boiled/filtered water and freshly cooked moong khichdi or soups during humid monsoon days.", "/images/moong_dal_khichdi.jpg"),
            tip("VARSHA", "Skip Pre-Cut Raw Street Salads", "Wash and lightly steam vegetables in Monsoon to keep weakened Agni safe.", "/images/turai_curry_ragi_roti.jpg"),
            tip("SHARAD", "Calm Autumn Heat with Bitter & Sweet", "Pair Amla, bottle gourd, and whole grains to soothe Sharad Pitta accumulation.", "/images/amla_mint_detox.jpg"),
            tip("SHARAD", "Ease Back Into Evening Walks", "Gentle evening strolls in cool air support digestion and restful sleep.", "/images/yoga/janu-sirsasana.jpg"),
            tip("HEMANTA", "Nourish Strong Winter Agni", "Do not skip meals in Early Winter; include bajra, pulses, nuts, and seasonal vegetables.", "/images/bajra_palak_dal_carrot.jpg"),
            tip("HEMANTA", "Warm Oil Massage Before Bathing", "A gentle warm sesame oil massage supports circulation and winter skin comfort.", "/images/ayurveda_dinacharya_ritual.jpg"),
            tip("SHISHIRA", "Choose Warmth Over Refrigerated Foods", "Favor warm ragi porridge, soups, and warm water instead of iced drinks in Late Winter.", "/images/warm_ragi_porridge.jpg"),
            tip("SHISHIRA", "Get Morning Sunlight Exposure", "A 20-minute morning walk supports Vitamin D status and mood in Late Winter.", "/images/yoga/ardha-ustrasana.jpg")
        );
        tipRepo.saveAll(tips);
    }

    private SeasonalTip tip(String season, String title, String expl, String img) {
        return SeasonalTip.builder().seasonCode(season).title(title).explanation(expl).imageUrl(img).build();
    }
}
