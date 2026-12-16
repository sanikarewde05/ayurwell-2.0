package com.ayurwell.config;

import com.ayurwell.entity.*;
import com.ayurwell.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Component
@Order(10)
@RequiredArgsConstructor
@Slf4j
public class GlobalFoodCompatibilityDataSeeder implements CommandLineRunner {

    private final GlobalFoodRepository foodRepo;
    private final DishRepository dishRepo;
    private final DishIngredientRepository dishIngredientRepo;
    private final CompatibilityRuleRepository ruleRepo;
    private final FoodAliasRepository aliasRepo;

    @Override
    @Transactional
    public void run(String... args) {
        Map<String, GlobalFood> foods = seedFoods();
        seedAliases(foods);
        seedDishes(foods);
        seedCompatibilityRules(foods);
        log.info("GlobalFoodCompatibilityDataSeeder verified: {} foods, {} dishes, {} rules.",
                foodRepo.count(), dishRepo.count(), ruleRepo.count());
    }

    private Map<String, GlobalFood> seedFoods() {
        Map<String, GlobalFood> map = new LinkedHashMap<>();

        List<GlobalFood> curated = List.of(
            food("Milk", "Dairy", "Doodh, Ksheera, Cow Milk, Whole Milk", "Global",
                "Madhura (Sweet)", "Guru (Heavy), Snigdha (Unctuous)", "Shita (Cooling)", "Madhura",
                "Pacifies Vata (-)", "Pacifies Pitta (-)", "Increases Kapha (+)",
                "Energy ~61 kcal/100ml, Protein 3.2g, Carbs 4.8g, Fat 3.3g, Calcium 120mg, Vitamin B12",
                "Milk Protein, Lactose", "Charaka Samhita Sutra Sthana 27; ICMR-NIN IFCT 2017"),

            food("Rice", "Grain", "Chawal, Bhat, Steamed Rice, Basmati Rice, Shali", "Global",
                "Madhura (Sweet)", "Laghu (Light), Snigdha (Unctuous)", "Shita (Cooling)", "Madhura",
                "Pacifies Vata (-)", "Pacifies Pitta (-)", "Mildly increases Kapha (+/=)",
                "Energy ~130 kcal/100g cooked, Carbs 28g, Protein 2.7g, Fat 0.3g, Folate, Manganese",
                "None", "Charaka Samhita Sutra Sthana 27 (Shali Dhanya); USDA FDC"),

            food("Kidney Beans", "Legume", "Rajma, Red Kidney Beans", "Indian & Global",
                "Kashaya (Astringent), Madhura (Sweet)", "Guru (Heavy), Ruksha (Dry)", "Shita (Cooling)", "Katu (Pungent)",
                "Increases Vata (+)", "Pacifies Pitta (-)", "Pacifies Kapha (-)",
                "Energy ~127 kcal/100g cooked, Protein 8.7g, Carbs 22.8g, Fibre 6.4g, Iron 2.2mg, Folate",
                "None", "ICMR-NIN IFCT 2017; Classical Shimbi Dhanya"),

            food("Moong Dal", "Legume", "Green Gram, Split Yellow Moong, Mudga, Lentils", "Indian",
                "Madhura (Sweet), Kashaya (Astringent)", "Laghu (Light), Ruksha (Dry)", "Shita (Cooling)", "Katu",
                "Balanced (=)", "Pacifies Pitta (-)", "Pacifies Kapha (-)",
                "Energy ~105 kcal/100g cooked, Protein 7.0g, Fibre 7.6g, Folate, Potassium",
                "None", "Charaka Samhita Sutra Sthana 27 (Mudga — best among pulses)"),

            food("Whole Wheat Roti", "Grain", "Roti, Chapati, Phulka, Wheat Flatbread, Godhuma", "Indian",
                "Madhura (Sweet)", "Guru (Heavy), Snigdha (Unctuous)", "Shita (Cooling)", "Madhura",
                "Pacifies Vata (-)", "Pacifies Pitta (-)", "Increases Kapha (+)",
                "Energy ~120 kcal/piece (40g), Protein 3.8g, Carbs 22g, Fibre 3.9g, B-Vitamins",
                "Gluten (Wheat)", "Charaka Samhita Sutra Sthana 27 (Godhuma); ICMR-NIN IFCT 2017"),

            food("Oats", "Grain", "Oatmeal, Rolled Oats, Porridge Oats, Javi", "Global",
                "Madhura (Sweet)", "Snigdha (Unctuous), Laghu-Guru", "Ushna (Mildly Warming)", "Madhura",
                "Pacifies Vata (-)", "Mildly increases Pitta (=)", "Balances Kapha (=)",
                "Energy ~68 kcal/100g cooked, Beta-glucan soluble fibre, Protein 2.4g, Magnesium, Zinc",
                "Avenin (cross-contamination gluten possible)", "USDA FoodData Central; ICMR-NIN Dietary Guidelines 2024"),

            food("Chickpeas", "Legume", "Chana, Garbanzo Beans, Kabuli Chana, Chanaka", "Global",
                "Kashaya (Astringent), Madhura (Sweet)", "Laghu (Light), Ruksha (Dry)", "Shita (Cooling)", "Katu",
                "Increases Vata (+)", "Pacifies Pitta (-)", "Pacifies Kapha (-)",
                "Energy ~164 kcal/100g cooked, Protein 8.9g, Fibre 7.6g, Iron 2.9mg, Folate 172mcg",
                "None", "USDA FoodData Central; Bhavaprakasha Nighantu"),

            food("Pita Bread", "Grain", "Pita, Flatbread, Khubz, Whole Wheat Pita", "Middle Eastern",
                "Madhura (Sweet)", "Guru (Heavy), Ruksha (Dry)", "Neutral-Cooling", "Madhura",
                "Pacifies Vata (-)", "Balanced (=)", "Increases Kapha (+)",
                "Energy ~275 kcal/100g, Carbs 55g, Protein 9.1g, Fibre 2.2g, Iron, B-Vitamins",
                "Gluten (Wheat)", "USDA FoodData Central"),

            food("Cheese", "Dairy", "Mozzarella, Cheddar, Processed Cheese", "Global",
                "Madhura (Sweet), Lavana (Salty)", "Guru (Heavy), Snigdha (Unctuous)", "Ushna (Slightly Heating)", "Amla / Madhura",
                "Pacifies Vata (-)", "Increases Pitta (+)", "Strongly increases Kapha (+)",
                "Energy ~350 kcal/100g, Protein 22-25g, Saturated Fat 18g, Calcium 700mg, Sodium",
                "Milk Protein, Lactose", "USDA FoodData Central; Ayurvedic Ksheera-Vikriti"),

            food("Cottage Cheese (Paneer)", "Dairy", "Paneer, Chhena", "Indian",
                "Madhura (Sweet)", "Guru (Heavy), Snigdha (Unctuous)", "Shita (Cooling)", "Madhura",
                "Pacifies Vata (-)", "Pacifies Pitta (-)", "Increases Kapha (+)",
                "Energy ~265 kcal/100g, Protein 18.3g, Fat 20.8g, Calcium 208mg",
                "Milk Protein", "ICMR-NIN IFCT 2017"),

            food("Curd", "Dairy", "Dahi, Yogurt, Plain Yogurt, Dadhi", "Global",
                "Amla (Sour), Kashaya (Astringent)", "Guru (Heavy), Snigdha (Unctuous)", "Ushna (Heating)", "Amla (Sour)",
                "Pacifies Vata (-)", "Increases Pitta (+)", "Increases Kapha (+)",
                "Energy ~60 kcal/100g, Protein 3.5g, Probiotic cultures, Calcium 121mg, Riboflavin",
                "Milk Protein, Lactose", "Charaka Samhita Sutra Sthana 27 (Dadhi Vidhi)"),

            food("Fish", "Animal Protein", "Machli, Matsya, Salmon, Rohu, Tuna", "Global",
                "Madhura (Sweet)", "Guru (Heavy), Snigdha (Unctuous)", "Ushna (Heating)", "Madhura",
                "Pacifies Vata (-)", "Increases Pitta (+)", "Increases Kapha (+)",
                "Energy ~140-200 kcal/100g, Protein 20-22g, Omega-3 EPA/DHA, Vitamin D, B12",
                "Fish (Major Allergen)", "Charaka Samhita Sutra Sthana 26; USDA FDC"),

            food("Honey", "Sweetener", "Madhu, Shahad, Raw Honey", "Global",
                "Madhura (Sweet), Kashaya (Astringent)", "Laghu (Light), Ruksha (Dry)", "Ushna (Heating when heated)", "Madhura",
                "Mildly increases Vata (+/=)", "Pacifies Pitta (raw)", "Pacifies Kapha (-)",
                "Energy ~304 kcal/100g, Natural sugars 82g, Trace antioxidants",
                "Infant botulism risk (<12 months)", "Charaka Samhita Sutra Sthana 26 & 27 (Ushna Madhu Viruddha)"),

            food("Ghee", "Fat/Oil", "Ghrita, Clarified Butter, A2 Cow Ghee", "Indian",
                "Madhura (Sweet)", "Snigdha (Unctuous), Mridu (Soft)", "Shita (Cooling)", "Madhura",
                "Pacifies Vata (-)", "Pacifies Pitta (-)", "Balanced in moderation (=)",
                "Energy ~900 kcal/100g, Fat-soluble Vitamins A, D, E, K, Butyric acid",
                "Trace dairy (casein/lactose mostly removed)", "Charaka Samhita Sutra Sthana 26 & 27"),

            food("Tomato", "Vegetable", "Tamatar, Roma Tomato", "Global",
                "Amla (Sour), Madhura (Sweet)", "Laghu (Light)", "Ushna (Heating)", "Amla",
                "Balanced (=)", "Increases Pitta (+)", "Mildly increases Kapha (=)",
                "Energy ~18 kcal/100g, Lycopene, Vitamin C 14mg, Potassium 237mg",
                "Nightshade sensitivity (rare)", "USDA FoodData Central"),

            food("Onion", "Vegetable", "Pyaz, Palandu, Red Onion", "Global",
                "Katu (Pungent), Madhura (Sweet)", "Guru (Heavy), Tikshna", "Ushna (Heating)", "Madhura",
                "Pacifies Vata (-)", "Increases Pitta (+)", "Increases Kapha (+)",
                "Energy ~40 kcal/100g, Quercetin, Prebiotic fructans, Vitamin C",
                "None (High FODMAP)", "Bhavaprakasha Nighantu (Palandu); USDA FDC"),

            food("Ginger", "Spice", "Adrak, Ardraka, Shunthi, Fresh Ginger", "Global",
                "Katu (Pungent)", "Laghu (Light), Tikshna", "Ushna (Heating)", "Madhura",
                "Pacifies Vata (-)", "Increases Pitta in excess (+)", "Pacifies Kapha (-)",
                "Gingerols, Shogaols, Vitamin B6, Potassium, Carminative bioactives",
                "None", "Bhavaprakasha Nighantu (Ardraka); ICMR-NIN"),

            food("Garlic", "Spice", "Lahsun, Rasona, Lashuna", "Global",
                "Katu, Madhura, Lavana, Tikta, Kashaya", "Snigdha, Tikshna, Guru", "Ushna (Heating)", "Katu",
                "Pacifies Vata (-)", "Increases Pitta (+)", "Pacifies Kapha (-)",
                "Allicin, Organosulfur compounds, Manganese, Vitamin B6",
                "None (High FODMAP)", "Ashtanga Hridaya (Rasona); USDA FDC"),

            food("Cumin", "Spice", "Jeera, Jiraka, Cumin Seeds", "Global",
                "Katu (Pungent)", "Laghu (Light), Ruksha (Dry)", "Ushna (Heating)", "Katu",
                "Pacifies Vata (-)", "Balanced in moderation (=)", "Pacifies Kapha (-)",
                "Thymol, Cuminaldehyde, Iron, Agni-kindling (Deepana-Pachana)",
                "None", "Bhavaprakasha Nighantu (Jiraka)"),

            food("Turmeric", "Spice", "Haldi, Haridra, Curcuma longa", "Global",
                "Tikta (Bitter), Katu (Pungent)", "Laghu (Light), Ruksha (Dry)", "Ushna (Heating)", "Katu",
                "Balanced (=)", "Balanced (=)", "Pacifies Kapha (-)",
                "Curcuminoids, Anti-inflammatory polyphenols, Manganese",
                "None", "Charaka Samhita; ICMR-NIN"),

            food("Olive Oil", "Fat/Oil", "Extra Virgin Olive Oil, EVOO", "Mediterranean",
                "Madhura (Sweet), Kashaya", "Snigdha (Unctuous), Laghu", "Mildly Warming", "Madhura",
                "Pacifies Vata (-)", "Balanced (=)", "Balanced in moderation (=)",
                "Energy ~884 kcal/100g, Monounsaturated oleic acid, Polyphenols, Vitamin E",
                "None", "USDA FoodData Central"),

            food("Tahini (Sesame Paste)", "Fat/Oil", "Sesame Paste, Til Paste, Tila", "Middle Eastern",
                "Madhura, Kashaya, Tikta", "Guru, Snigdha", "Ushna (Heating)", "Madhura",
                "Pacifies Vata (-)", "Increases Pitta (+)", "Increases Kapha (+)",
                "Energy ~595 kcal/100g, Calcium 426mg, Iron 9mg, Healthy Fats, Lignans",
                "Sesame (Major Allergen)", "Charaka Samhita (Tila); USDA FDC"),

            food("Lemon", "Fruit", "Nimbu, Lime, Citrus Juice", "Global",
                "Amla (Sour)", "Laghu (Light), Tikshna", "Ushna / Refreshing", "Amla",
                "Pacifies Vata (-)", "Increases Pitta (+)", "Pacifies Kapha (-)",
                "Vitamin C 53mg/100g, Citric acid (enhances non-heme iron absorption)",
                "Citrus sensitivity (rare)", "USDA FoodData Central; ICMR-NIN"),

            food("Mixed Vegetables", "Vegetable", "Sabzi, Seasonal Vegetables, Bell Peppers, Broccoli, Carrots", "Global",
                "Madhura, Tikta, Kashaya", "Laghu (Light), Ruksha", "Shita-Neutral", "Katu",
                "Cooked with spices pacifies Vata", "Pacifies Pitta (-)", "Pacifies Kapha (-)",
                "Dietary fibre, Vitamin A, Vitamin C, Potassium, Folate, Phytonutrients",
                "None", "ICMR-NIN Dietary Guidelines 2024; USDA FDC"),

            food("Refined Wheat Flour", "Grain", "Maida, White Flour, All-Purpose Flour", "Global",
                "Madhura (Sweet)", "Guru (Heavy), Pichchhila (Sticky)", "Shita (Cooling)", "Madhura",
                "Heavy for weak Agni", "Balanced (=)", "Increases Kapha (+)",
                "Energy ~364 kcal/100g, High glycemic carbs 76g, Low fibre 2.7g",
                "Gluten (Wheat)", "USDA FoodData Central; ICMR-NIN"),

            food("Cooking Oil", "Fat/Oil", "Vegetable Oil, Sunflower Oil, Mustard Oil", "Global",
                "Madhura / Katu", "Snigdha (Unctuous)", "Neutral to Ushna", "Madhura",
                "Pacifies Vata (-)", "Heating oils increase Pitta", "Increases Kapha (+)",
                "Energy ~884 kcal/100g, Fatty acids, Vitamin E",
                "None (unless peanut/soy oil)", "ICMR-NIN Dietary Guidelines 2024"),

            food("Fermented Rice & Lentil Batter", "Grain", "Idli Batter, Dosa Batter", "Indian",
                "Madhura (Sweet), Amla (Mildly Sour)", "Laghu (Light, fermented)", "Mildly Warming", "Amla",
                "Pacifies Vata (-)", "Mildly increases Pitta if over-fermented", "Balanced (=)",
                "Enhanced B-vitamins, bioavailable protein, lactic acid probiotics",
                "None", "ICMR-NIN IFCT 2017; Classical Sandhana (Fermentation)"),

            food("Nori Seaweed", "Vegetable", "Seaweed, Roasted Nori, Sushi Sheet", "Japanese",
                "Lavana (Salty), Madhura", "Laghu (Light)", "Shita (Cooling)", "Madhura",
                "Pacifies Vata (-)", "Balanced (=)", "Balanced (=)",
                "Iodine, Vitamin B12 analogs, Trace minerals, Fibre",
                "None", "USDA FoodData Central"),

            food("Banana", "Fruit", "Kela, Kadali, Ripe Banana", "Global",
                "Madhura (Sweet), Kashaya", "Guru (Heavy), Snigdha", "Shita (Cooling)", "Madhura",
                "Pacifies Vata (-)", "Pacifies Pitta (-)", "Increases Kapha (+)",
                "Energy ~89 kcal/100g, Potassium 358mg, Vitamin B6, Resistant starch",
                "None", "Charaka Samhita; USDA FDC"),

            food("Mango", "Fruit", "Aam, Amra, Ripe Mango", "Global",
                "Madhura (Sweet), Amla", "Guru, Snigdha", "Ushna (Heating when ripe)", "Madhura",
                "Pacifies Vata (-)", "Increases Pitta (+)", "Increases Kapha (+)",
                "Energy ~60 kcal/100g, Beta-carotene, Vitamin C 36mg, Fibre",
                "None", "Bhavaprakasha Nighantu (Amra); USDA FDC"),

            food("Almond Milk", "Beverage", "Unsweetened Almond Milk, Badam Milk (Plant)", "Global",
                "Madhura (Sweet)", "Laghu (Light), Snigdha (Unctuous)", "Neutral-Warming", "Madhura",
                "Pacifies Vata (-)", "Pacifies Pitta (-)", "Balanced in moderation (=)",
                "Energy ~15-30 kcal/100ml, Vitamin E, Fortified Calcium 120mg, Low Saturated Fat",
                "Tree Nuts (Almond)", "USDA FoodData Central"),

            food("Almonds", "Nut/Seed", "Badam, Vatada, Soaked Almonds", "Global",
                "Madhura (Sweet)", "Guru (Heavy), Snigdha (Unctuous)", "Ushna (Mildly Warming)", "Madhura",
                "Pacifies Vata (-)", "Mildly increases Pitta if unsoaked (+/=)", "Increases Kapha (+)",
                "Energy ~579 kcal/100g, Protein 21g, Vitamin E, Magnesium, Monounsaturated Fats",
                "Tree Nuts (Almond)", "Charaka Samhita; USDA FoodData Central"),

            food("Walnuts", "Nut/Seed", "Akhrot, Aksoda", "Global",
                "Madhura (Sweet), Kashaya", "Guru, Snigdha", "Ushna (Heating)", "Madhura",
                "Pacifies Vata (-)", "Increases Pitta (+)", "Increases Kapha (+)",
                "Energy ~654 kcal/100g, Plant Omega-3 ALA, Protein 15g, Polyphenols",
                "Tree Nuts (Walnut)", "USDA FoodData Central"),

            food("Soy Milk", "Beverage", "Soya Milk, Plant Soy Beverage", "Global",
                "Madhura, Kashaya", "Guru (Moderate), Snigdha", "Shita (Cooling)", "Katu/Madhura",
                "Balanced (=)", "Pacifies Pitta (-)", "Balanced (=)",
                "Energy ~45 kcal/100ml, Protein 3.3g, Isoflavones, Fortified Calcium",
                "Soy", "USDA FoodData Central"),

            food("Coconut Milk", "Beverage", "Nariyal Milk, Narikela Ksheera", "Global",
                "Madhura (Sweet)", "Guru, Snigdha", "Shita (Cooling)", "Madhura",
                "Pacifies Vata (-)", "Pacifies Pitta (-)", "Increases Kapha (+)",
                "Energy ~180 kcal/100ml, Medium-chain fatty acids, Manganese, Potassium",
                "None", "Bhavaprakasha Nighantu; USDA FDC"),

            food("Tofu", "Legume", "Bean Curd, Soy Paneer", "Global",
                "Madhura, Kashaya", "Guru, Shita", "Shita (Cooling)", "Katu",
                "Mildly increases Vata (+)", "Pacifies Pitta (-)", "Balanced (=)",
                "Energy ~76 kcal/100g, Protein 8g, Calcium, Iron",
                "Soy", "USDA FoodData Central"),

            food("Eggs", "Animal Protein", "Anda, Boiled Egg, Scrambled Egg, Egg", "Global",
                "Madhura (Sweet)", "Guru (Heavy), Snigdha (Unctuous)", "Ushna (Heating)", "Madhura",
                "Pacifies Vata (-)", "Increases Pitta (+)", "Increases Kapha (+)",
                "Energy ~155 kcal/100g, Complete Protein 13g, Choline, Vitamin B12, Vitamin D",
                "Eggs", "USDA FoodData Central"),

            food("Chicken", "Animal Protein", "Murgh, Kukkuta Mamsa, Grilled Chicken", "Global",
                "Madhura (Sweet)", "Guru (Moderate), Snigdha", "Ushna (Heating)", "Madhura",
                "Pacifies Vata (-)", "Increases Pitta (+)", "Mildly increases Kapha (=)",
                "Energy ~165 kcal/100g, Protein 31g, Niacin, Vitamin B6, Zinc",
                "None", "Charaka Samhita Sutra Sthana 27; USDA FDC"),

            food("Bread", "Grain", "Whole Wheat Bread, White Bread, Toast, Bun", "Global",
                "Madhura (Sweet)", "Guru, Ruksha (when toasted)", "Neutral", "Madhura",
                "Balanced (=)", "Balanced (=)", "Increases Kapha (+)",
                "Energy ~265 kcal/100g, Carbs 49g, Protein 9g, Fibre 2.7-7g",
                "Gluten (Wheat)", "USDA FoodData Central"),

            food("Potato", "Vegetable", "Aloo, Potatoes", "Global",
                "Madhura, Kashaya", "Guru, Ruksha", "Shita (Cooling)", "Madhura",
                "Increases Vata (+)", "Pacifies Pitta (-)", "Increases Kapha (+)",
                "Energy ~77 kcal/100g, Potassium 421mg, Vitamin C 19mg, Vitamin B6",
                "None", "USDA FoodData Central"),

            food("Spinach", "Vegetable", "Palak, Palakya", "Global",
                "Kashaya, Tikta", "Laghu, Ruksha", "Shita (Cooling)", "Katu",
                "Mildly increases Vata (+)", "Pacifies Pitta (-)", "Pacifies Kapha (-)",
                "Energy ~23 kcal/100g, Folate 194mcg, Iron 2.7mg, Vitamin K, Magnesium",
                "None (Oxalates)", "ICMR-NIN IFCT 2017; USDA FDC"),

            food("Apple", "Fruit", "Seb, Sev", "Global",
                "Madhura, Kashaya", "Laghu, Ruksha", "Shita (Cooling)", "Madhura",
                "Raw increases Vata (+)", "Pacifies Pitta (-)", "Pacifies Kapha (-)",
                "Energy ~52 kcal/100g, Pectin soluble fibre, Quercetin, Vitamin C",
                "None", "USDA FoodData Central"),

            food("Orange", "Fruit", "Santra, Citrus Orange", "Global",
                "Amla, Madhura", "Laghu", "Shita-Neutral", "Madhura",
                "Pacifies Vata (-)", "Mildly increases Pitta if sour", "Increases Kapha if cold",
                "Energy ~47 kcal/100g, Vitamin C 53mg, Folate, Potassium",
                "Citrus sensitivity (rare)", "USDA FoodData Central"),

            food("Watermelon", "Fruit", "Tarbooz", "Global",
                "Madhura (Sweet)", "Laghu, Snigdha", "Shita (Cooling)", "Madhura",
                "Mildly increases Vata if excessive", "Pacifies Pitta (-)", "Increases Kapha (+)",
                "Energy ~30 kcal/100g, 92% Water, Lycopene, Citrulline",
                "None", "USDA FoodData Central"),

            food("Tea", "Beverage", "Chai, Black Tea, Green Tea", "Global",
                "Tikta, Kashaya", "Laghu, Ruksha", "Ushna (Heating)", "Katu",
                "Increases Vata (+)", "Increases Pitta (+)", "Pacifies Kapha (-)",
                "Polyphenols (Catechins), Caffeine, Tannins (inhibit non-heme iron)",
                "Caffeine", "ICMR-NIN Dietary Guidelines 2024"),

            food("Coffee", "Beverage", "Espresso, Black Coffee, Filter Coffee", "Global",
                "Tikta, Kashaya", "Laghu, Ruksha, Tikshna", "Ushna (Heating)", "Katu",
                "Increases Vata (+)", "Increases Pitta (+)", "Pacifies Kapha (-)",
                "Caffeine, Chlorogenic acids, Tannins",
                "Caffeine", "USDA FoodData Central"),

            food("Jaggery", "Sweetener", "Gur, Guda", "Indian",
                "Madhura (Sweet)", "Guru, Snigdha", "Ushna (Warming)", "Madhura",
                "Pacifies Vata (-)", "Mildly increases Pitta (+/=)", "Increases Kapha (+)",
                "Energy ~383 kcal/100g, Sucrose, Trace Iron & Potassium",
                "None", "Charaka Samhita Sutra Sthana 27 (Guda)"),

            food("Chocolate", "Sweetener", "Dark Chocolate, Cocoa", "Global",
                "Tikta, Madhura, Kashaya", "Guru, Snigdha", "Ushna (Warming)", "Madhura",
                "Mildly stimulates Vata", "Increases Pitta (+)", "Increases Kapha (+)",
                "Energy ~546 kcal/100g, Flavanols, Magnesium, Iron, Caffeine/Theobromine",
                "May contain Milk/Soy", "USDA FoodData Central"),

            food("Quinoa", "Grain", "Cooked Quinoa", "Global",
                "Madhura, Kashaya", "Laghu, Ruksha", "Warming-Neutral", "Madhura",
                "Balanced with ghee (-)", "Balanced (=)", "Pacifies Kapha (-)",
                "Energy ~120 kcal/100g cooked, Complete Protein 4.4g, Fibre, Magnesium",
                "None", "USDA FoodData Central"),

            food("Millets", "Grain", "Ragi, Jowar, Bajra, Finger Millet, Pearl Millet", "Indian",
                "Madhura, Kashaya", "Laghu, Ruksha", "Warming/Cooling by millet", "Katu",
                "Increases Vata if dry (+)", "Balanced (=)", "Pacifies Kapha (-)",
                "High Dietary Fibre, Calcium (Ragi 344mg/100g), Iron, Low Glycemic Index",
                "None", "ICMR-NIN IFCT 2017")
        );

        for (GlobalFood item : curated) {
            GlobalFood saved = foodRepo.findByFoodNameIgnoreCase(item.getFoodName())
                    .orElseGet(() -> foodRepo.save(item));
            map.put(saved.getFoodName(), saved);
        }
        return map;
    }

    private GlobalFood food(
            String name, String category, String altNames, String cuisine,
            String rasa, String guna, String virya, String vipaka,
            String vata, String pitta, String kapha,
            String nutrition, String allergen, String source) {
        return GlobalFood.builder()
                .foodName(name)
                .category(category)
                .alternativeNames(altNames)
                .cuisine(cuisine)
                .rasa(rasa)
                .guna(guna)
                .virya(virya)
                .vipaka(vipaka)
                .vataEffect(vata)
                .pittaEffect(pitta)
                .kaphaEffect(kapha)
                .nutritionalInformation(nutrition)
                .allergenInfo(allergen)
                .evidenceSource(source)
                .verificationStatus("VERIFIED_CURATED")
                .build();
    }

    private void seedAliases(Map<String, GlobalFood> foods) {
        addAlias(foods.get("Milk"), "Doodh", "Hindi", "India");
        addAlias(foods.get("Milk"), "Ksheera", "Sanskrit", "India");
        addAlias(foods.get("Rice"), "Chawal", "Hindi", "India");
        addAlias(foods.get("Rice"), "Bhat", "Marathi/Bengali", "India");
        addAlias(foods.get("Rice"), "Shali", "Sanskrit", "India");
        addAlias(foods.get("Kidney Beans"), "Rajma", "Hindi", "India");
        addAlias(foods.get("Chickpeas"), "Chana", "Hindi", "India");
        addAlias(foods.get("Chickpeas"), "Garbanzo Beans", "English", "Global");
        addAlias(foods.get("Whole Wheat Roti"), "Roti", "Hindi", "India");
        addAlias(foods.get("Whole Wheat Roti"), "Chapati", "Hindi", "India");
        addAlias(foods.get("Whole Wheat Roti"), "Phulka", "Hindi", "India");
        addAlias(foods.get("Curd"), "Dahi", "Hindi", "India");
        addAlias(foods.get("Curd"), "Yogurt", "English", "Global");
        addAlias(foods.get("Cottage Cheese (Paneer)"), "Paneer", "Hindi", "India");
        addAlias(foods.get("Honey"), "Madhu", "Sanskrit", "India");
        addAlias(foods.get("Honey"), "Shahad", "Hindi", "India");
        addAlias(foods.get("Ghee"), "Ghrita", "Sanskrit", "India");
        addAlias(foods.get("Moong Dal"), "Dal", "Hindi", "India");
        addAlias(foods.get("Oats"), "Oatmeal", "English", "Global");
    }

    private void addAlias(GlobalFood canonical, String alt, String lang, String region) {
        if (canonical == null) return;
        if (aliasRepo.findFirstByAlternativeNameIgnoreCase(alt).isEmpty()) {
            aliasRepo.save(FoodAlias.builder()
                    .canonicalFood(canonical)
                    .alternativeName(alt)
                    .language(lang)
                    .region(region)
                    .build());
        }
    }

    private void seedDishes(Map<String, GlobalFood> foods) {
        createDishIfMissing("Rajma Chawal", "Rajma Rice, Red Kidney Bean Curry with Rice",
                "Indian", "India", "North Indian comfort dish combining spiced red kidney bean curry and steamed rice.",
                "Pressure-cooked & Simmered",
                List.of(
                    ing(foods.get("Kidney Beans"), 120.0, "g", false),
                    ing(foods.get("Rice"), 150.0, "g", false),
                    ing(foods.get("Tomato"), 60.0, "g", false),
                    ing(foods.get("Onion"), 50.0, "g", false),
                    ing(foods.get("Ginger"), 5.0, "g", false),
                    ing(foods.get("Garlic"), 5.0, "g", true),
                    ing(foods.get("Cumin"), 2.0, "g", false),
                    ing(foods.get("Cooking Oil"), 10.0, "ml", false)
                ));

        createDishIfMissing("Dal Khichdi", "Khichdi, Moong Dal Khichdi, Tridoshic Khichari",
                "Indian", "India", "Classic Ayurvedic convalescent one-pot meal of split moong lentils, rice, cumin, turmeric, and ghee.",
                "Boiled / Simmered",
                List.of(
                    ing(foods.get("Moong Dal"), 80.0, "g", false),
                    ing(foods.get("Rice"), 100.0, "g", false),
                    ing(foods.get("Ghee"), 10.0, "g", false),
                    ing(foods.get("Turmeric"), 2.0, "g", false),
                    ing(foods.get("Cumin"), 2.0, "g", false),
                    ing(foods.get("Ginger"), 4.0, "g", true)
                ));

        createDishIfMissing("Idli", "Steamed Idli, Rice Cakes",
                "Indian", "India", "Soft fermented steamed rice and urad lentil cakes.",
                "Fermented & Steamed",
                List.of(
                    ing(foods.get("Fermented Rice & Lentil Batter"), 150.0, "g", false),
                    ing(foods.get("Rice"), 80.0, "g", false)
                ));

        createDishIfMissing("Sambar", "Sambhar, South Indian Lentil Vegetable Stew",
                "Indian", "India", "Tangy lentil-vegetable stew tempered with spices.",
                "Boiled & Tempered",
                List.of(
                    ing(foods.get("Moong Dal"), 80.0, "g", false),
                    ing(foods.get("Mixed Vegetables"), 100.0, "g", false),
                    ing(foods.get("Tomato"), 50.0, "g", false),
                    ing(foods.get("Turmeric"), 2.0, "g", false),
                    ing(foods.get("Cumin"), 2.0, "g", false),
                    ing(foods.get("Cooking Oil"), 5.0, "ml", false)
                ));

        createDishIfMissing("Idli Sambar", "Steamed Idli with Sambhar",
                "Indian", "India", "South Indian breakfast combining probiotic steamed fermented rice-lentil cakes with warm spiced vegetable sambar.",
                "Fermented & Steamed",
                List.of(
                    ing(foods.get("Fermented Rice & Lentil Batter"), 150.0, "g", false),
                    ing(foods.get("Moong Dal"), 80.0, "g", false),
                    ing(foods.get("Mixed Vegetables"), 90.0, "g", false),
                    ing(foods.get("Tomato"), 40.0, "g", false),
                    ing(foods.get("Turmeric"), 2.0, "g", false)
                ));

        createDishIfMissing("Masala Dosa", "Dosa, Crispy Rice Lentil Crepe",
                "Indian", "India", "Fermented rice-lentil crepe stuffed with spiced potato-onion filling.",
                "Fermented & Griddle-Roasted",
                List.of(
                    ing(foods.get("Fermented Rice & Lentil Batter"), 140.0, "g", false),
                    ing(foods.get("Mixed Vegetables"), 100.0, "g", false),
                    ing(foods.get("Onion"), 35.0, "g", false),
                    ing(foods.get("Turmeric"), 2.0, "g", false),
                    ing(foods.get("Cooking Oil"), 10.0, "ml", false)
                ));

        createDishIfMissing("Poha", "Kanda Poha, Flattened Rice",
                "Indian", "India", "Light tempered flattened rice cooked with onions, cumin, turmeric, and lemon.",
                "Soaked & Sautéed",
                List.of(
                    ing(foods.get("Rice"), 120.0, "g", false),
                    ing(foods.get("Onion"), 40.0, "g", false),
                    ing(foods.get("Turmeric"), 2.0, "g", false),
                    ing(foods.get("Cumin"), 2.0, "g", false),
                    ing(foods.get("Lemon"), 10.0, "ml", false),
                    ing(foods.get("Cooking Oil"), 8.0, "ml", false)
                ));

        createDishIfMissing("Paneer Tikka", "Tandoori Paneer Tikka",
                "Indian", "India", "Marinated cottage cheese cubes grilled with yogurt, spices, and bell peppers.",
                "Marinated & Grilled",
                List.of(
                    ing(foods.get("Cottage Cheese (Paneer)"), 150.0, "g", false),
                    ing(foods.get("Curd"), 40.0, "g", false),
                    ing(foods.get("Mixed Vegetables"), 60.0, "g", false),
                    ing(foods.get("Ginger"), 5.0, "g", false),
                    ing(foods.get("Cumin"), 2.0, "g", false)
                ));

        createDishIfMissing("Dal Roti", "Dal Chapati, Lentils and Flatbread",
                "Indian", "India", "Everyday balanced North Indian meal pairing spiced lentils with whole wheat flatbread.",
                "Boiled & Griddle-Baked",
                List.of(
                    ing(foods.get("Moong Dal"), 120.0, "g", false),
                    ing(foods.get("Whole Wheat Roti"), 80.0, "g", false),
                    ing(foods.get("Ghee"), 5.0, "g", true),
                    ing(foods.get("Cumin"), 2.0, "g", false),
                    ing(foods.get("Turmeric"), 2.0, "g", false)
                ));

        createDishIfMissing("Chole Bhature", "Chana Bhatura",
                "Indian", "India", "Spiced chickpea curry served with deep-fried leavened refined-flour bread.",
                "Pressure-Cooked & Deep-Fried",
                List.of(
                    ing(foods.get("Chickpeas"), 140.0, "g", false),
                    ing(foods.get("Refined Wheat Flour"), 100.0, "g", false),
                    ing(foods.get("Cooking Oil"), 30.0, "ml", false),
                    ing(foods.get("Tomato"), 50.0, "g", false),
                    ing(foods.get("Onion"), 40.0, "g", false),
                    ing(foods.get("Ginger"), 5.0, "g", false)
                ));

        createDishIfMissing("Pav Bhaji", "Bhaji Pav",
                "Indian", "India", "Spiced mashed mixed vegetables served with butter-toasted soft bread rolls.",
                "Mashed & Pan-Toasted",
                List.of(
                    ing(foods.get("Mixed Vegetables"), 180.0, "g", false),
                    ing(foods.get("Tomato"), 60.0, "g", false),
                    ing(foods.get("Onion"), 40.0, "g", false),
                    ing(foods.get("Refined Wheat Flour"), 80.0, "g", false),
                    ing(foods.get("Ghee"), 15.0, "g", false)
                ));

        createDishIfMissing("Pulao", "Veg Pulao, Vegetable Pilaf",
                "Indian", "India", "Fragrant spiced basmati rice simmered with mixed vegetables and whole spices.",
                "Simmered",
                List.of(
                    ing(foods.get("Rice"), 150.0, "g", false),
                    ing(foods.get("Mixed Vegetables"), 90.0, "g", false),
                    ing(foods.get("Cumin"), 2.0, "g", false),
                    ing(foods.get("Ghee"), 10.0, "g", false)
                ));

        createDishIfMissing("Pizza", "Cheese Pizza, Margherita Pizza",
                "Italian", "Italy", "Baked refined wheat crust topped with tomato sauce and melted mozzarella cheese.",
                "Baked",
                List.of(
                    ing(foods.get("Refined Wheat Flour"), 120.0, "g", false),
                    ing(foods.get("Cheese"), 80.0, "g", false),
                    ing(foods.get("Tomato"), 60.0, "g", false),
                    ing(foods.get("Olive Oil"), 10.0, "ml", false)
                ));

        createDishIfMissing("Pasta", "Italian Pasta, Wheat Pasta",
                "Italian", "Italy", "Boiled wheat pasta tossed with olive oil, garlic, and tomato or vegetable sauce.",
                "Boiled & Tossed",
                List.of(
                    ing(foods.get("Refined Wheat Flour"), 120.0, "g", false),
                    ing(foods.get("Tomato"), 70.0, "g", true),
                    ing(foods.get("Olive Oil"), 10.0, "ml", false),
                    ing(foods.get("Garlic"), 4.0, "g", true)
                ));

        createDishIfMissing("Sushi", "Maki Sushi, Nigiri",
                "Japanese", "Japan", "Seasoned vinegared rice rolled with nori seaweed and fish or vegetables.",
                "Steamed & Cold-Rolled",
                List.of(
                    ing(foods.get("Rice"), 130.0, "g", false),
                    ing(foods.get("Nori Seaweed"), 5.0, "g", false),
                    ing(foods.get("Fish"), 60.0, "g", true),
                    ing(foods.get("Mixed Vegetables"), 40.0, "g", true)
                ));

        createDishIfMissing("Ramen", "Japanese Noodle Soup",
                "Japanese", "Japan", "Wheat noodles served in savory broth with vegetables and aromatics.",
                "Boiled & Simmered",
                List.of(
                    ing(foods.get("Refined Wheat Flour"), 110.0, "g", false),
                    ing(foods.get("Mixed Vegetables"), 80.0, "g", false),
                    ing(foods.get("Ginger"), 5.0, "g", false),
                    ing(foods.get("Garlic"), 4.0, "g", false)
                ));

        createDishIfMissing("Burrito", "Bean & Rice Burrito",
                "Mexican", "Mexico", "Flour tortilla wrapped around beans, rice, vegetables, and optional cheese.",
                "Steamed & Wrapped",
                List.of(
                    ing(foods.get("Refined Wheat Flour"), 70.0, "g", false),
                    ing(foods.get("Kidney Beans"), 90.0, "g", false),
                    ing(foods.get("Rice"), 80.0, "g", false),
                    ing(foods.get("Tomato"), 40.0, "g", false),
                    ing(foods.get("Cheese"), 30.0, "g", true)
                ));

        createDishIfMissing("Tacos", "Bean & Veggie Tacos",
                "Mexican", "Mexico", "Folded flatbread filled with beans, salsa, and vegetables.",
                "Baked & Assembled",
                List.of(
                    ing(foods.get("Whole Wheat Roti"), 60.0, "g", false),
                    ing(foods.get("Kidney Beans"), 80.0, "g", false),
                    ing(foods.get("Tomato"), 50.0, "g", false),
                    ing(foods.get("Onion"), 30.0, "g", false),
                    ing(foods.get("Lemon"), 8.0, "ml", false)
                ));

        createDishIfMissing("Hummus", "Chickpea Tahini Dip",
                "Middle Eastern", "Middle East", "Creamy blend of cooked chickpeas, tahini (sesame paste), olive oil, garlic, and lemon juice.",
                "Boiled & Blended",
                List.of(
                    ing(foods.get("Chickpeas"), 130.0, "g", false),
                    ing(foods.get("Tahini (Sesame Paste)"), 25.0, "g", false),
                    ing(foods.get("Olive Oil"), 15.0, "ml", false),
                    ing(foods.get("Lemon"), 15.0, "ml", false),
                    ing(foods.get("Garlic"), 3.0, "g", true)
                ));

        createDishIfMissing("Falafel", "Crispy Chickpea Fritters",
                "Middle Eastern", "Middle East", "Spiced ground chickpea patties flavored with cumin and garlic, fried or baked.",
                "Fried / Baked",
                List.of(
                    ing(foods.get("Chickpeas"), 120.0, "g", false),
                    ing(foods.get("Onion"), 30.0, "g", false),
                    ing(foods.get("Garlic"), 4.0, "g", false),
                    ing(foods.get("Cumin"), 2.0, "g", false),
                    ing(foods.get("Cooking Oil"), 20.0, "ml", false)
                ));

        createDishIfMissing("Lasagna", "Baked Cheese & Tomato Lasagna",
                "Italian", "Italy", "Layered flat pasta sheets baked with tomato sauce and cheese.",
                "Baked",
                List.of(
                    ing(foods.get("Refined Wheat Flour"), 100.0, "g", false),
                    ing(foods.get("Cheese"), 90.0, "g", false),
                    ing(foods.get("Tomato"), 90.0, "g", false),
                    ing(foods.get("Olive Oil"), 10.0, "ml", false)
                ));

        createDishIfMissing("Fried Rice", "Vegetable Fried Rice",
                "East Asian", "China", "Stir-fried cooked rice tossed with vegetables, garlic, and cooking oil.",
                "Stir-Fried",
                List.of(
                    ing(foods.get("Rice"), 150.0, "g", false),
                    ing(foods.get("Mixed Vegetables"), 90.0, "g", false),
                    ing(foods.get("Garlic"), 4.0, "g", false),
                    ing(foods.get("Cooking Oil"), 15.0, "ml", false)
                ));

        createDishIfMissing("Sandwich", "Vegetable Cheese Sandwich",
                "Global", "Global", "Sliced bread filled with fresh vegetables and optional cheese.",
                "Raw / Toasted",
                List.of(
                    ing(foods.get("Whole Wheat Roti"), 70.0, "g", false),
                    ing(foods.get("Mixed Vegetables"), 60.0, "g", false),
                    ing(foods.get("Cheese"), 30.0, "g", true)
                ));

        createDishIfMissing("Oatmeal", "Oats Porridge",
                "Global", "Global", "Warm cooked rolled oats porridge.",
                "Boiled",
                List.of(
                    ing(foods.get("Oats"), 60.0, "g", false)
                ));
    }

    private DishIngredient ing(GlobalFood food, Double qty, String unit, boolean optional) {
        return DishIngredient.builder()
                .food(food)
                .quantity(qty)
                .unit(unit)
                .optionalIngredient(optional)
                .build();
    }

    private void createDishIfMissing(String name, String altNames, String cuisine, String country,
                                     String desc, String prepMethod, List<DishIngredient> items) {
        if (dishRepo.findByDishNameIgnoreCase(name).isPresent()) return;
        Dish dish = Dish.builder()
                .dishName(name)
                .alternativeNames(altNames)
                .cuisine(cuisine)
                .country(country)
                .description(desc)
                .preparationMethod(prepMethod)
                .sourceInfo("AyurWell Curated Culinary Knowledge Base")
                .verificationStatus("VERIFIED_CURATED")
                .build();
        Dish savedDish = dishRepo.save(dish);
        for (DishIngredient item : items) {
            if (item.getFood() != null) {
                item.setDish(savedDish);
                dishIngredientRepo.save(item);
            }
        }
    }

    private void seedCompatibilityRules(Map<String, GlobalFood> foods) {
        // 1. Milk + Rice (Ksheera-Shali / Kheer — Classic Rasayana Compatible)
        addRule(foods.get("Milk"), foods.get("Rice"),
                "SYNERGISTIC",
                "Compatible & Nourishing (Brimhana / Rasayana). Both share Madhura Rasa, Shita Virya, and Madhura Vipaka.",
                "Provides complementary milk proteins (casein/whey) with easily digestible rice carbohydrates and calcium.",
                "Classical Ayurveda treats milk + rice (Payasa / Kheer) as wholesome when freshly cooked and spiced gently with cardamom.",
                "High",
                "Charaka Samhita Sutra Sthana 27; ICMR-NIN Dietary Guidelines 2024");

        // 2. Milk + Fish (Classical Virya Viruddha — Incompatible)
        addRule(foods.get("Milk"), foods.get("Fish"),
                "INCOMPATIBLE",
                "Classical Virya Viruddha (Potency Incompatibility): Milk is Shita (Cooling) while Fish is Ushna (Heating).",
                "No established universal toxic chemical reaction in healthy adults, though fish allergen + dairy allergy risk and heavy protein load may cause digestive discomfort.",
                "Explicitly listed in Charaka Samhita Sutra Sthana 26 as a classic Virya Viruddha pairing.",
                "Traditional Classical",
                "Charaka Samhita Sutra Sthana 26.84");

        // 3. Milk + Curd (Ksheera + Dadhi — Classical Samyoga/Virya Caution)
        addRule(foods.get("Milk"), foods.get("Curd"),
                "INCOMPATIBLE",
                "Classical Viruddha (Sour + Milk): Curd has Amla Rasa and Ushna Virya while Milk is Madhura and Shita Virya.",
                "Acidity from fermented yogurt curdles milk casein in the stomach, which can trigger bloating or reflux in sensitive individuals.",
                "Combining fermented sour dairy directly with fresh milk disturbs Agni and increases Kapha-Pitta.",
                "Moderate",
                "Charaka Samhita Sutra Sthana 26; ICMR-NIN");

        // 4. Milk + Oats (Oats + Milk — Compatible Breakfast)
        addRule(foods.get("Oats"), foods.get("Milk"),
                "SYNERGISTIC",
                "Balanced & Nourishing: Warm oats cooked with milk soothe Vata while providing steady energy.",
                "Beta-glucan soluble fibre from oats pairs with milk's high-quality protein, calcium, and vitamin B12 for sustained satiety and glycemic stability.",
                "Cooking oats in milk with a pinch of cinnamon or cardamom supports easy digestion (Agni).",
                "High",
                "USDA FoodData Central; ICMR-NIN Dietary Guidelines 2024");

        // 5. Kidney Beans (Rajma) + Rice (Complete Amino Acid Synergy)
        addRule(foods.get("Kidney Beans"), foods.get("Rice"),
                "SYNERGISTIC",
                "Complementary Balance: Rice's Snigdha/Madhura nature softens the Ruksha/Vata-aggravating dryness of kidney beans.",
                "Classic protein complementation: rice supplies methionine while kidney beans supply lysine, yielding a complete plant amino acid profile plus balanced glycemic load.",
                "Cumin, ginger, and thorough soaking/pressure-cooking reduce bean oligosaccharides and prevent Vata bloating.",
                "High",
                "ICMR-NIN Dietary Guidelines 2024; USDA FoodData Central");

        // 6. Moong Dal + Whole Wheat Roti (Dal + Roti — Balanced Everyday Meal)
        addRule(foods.get("Moong Dal"), foods.get("Whole Wheat Roti"),
                "SYNERGISTIC",
                "Tridoshic Everyday Staple: Light Moong Dal (Mudga) balances Whole Wheat's Guru quality.",
                "Whole wheat provides complex carbs and methionine while moong dal provides lysine, folate, and soluble fibre for steady post-meal glucose.",
                "Charaka Samhita praises Mudga (green/yellow moong) as the lightest and most wholesome pulse for daily pairing with grains.",
                "High",
                "Charaka Samhita Sutra Sthana 27; ICMR-NIN IFCT 2017");

        // 7. Chickpeas (Hummus) + Pita Bread (Protein Complementation)
        addRule(foods.get("Chickpeas"), foods.get("Pita Bread"),
                "SYNERGISTIC",
                "Moderately Heavy but Balanced when paired with lemon, cumin, and olive oil to support Agni.",
                "Chickpea-wheat pairing provides complementary amino acids, dietary fibre, folate, and healthy monounsaturated fats from olive oil/tahini.",
                "Sesame (tahini) and wheat gluten are potential allergens for sensitive individuals; moderate portioning prevents Kapha heaviness.",
                "High",
                "USDA FoodData Central; ICMR-NIN Dietary Guidelines 2024");

        // 8. Honey + Ghee (Equal-weight Samskara/Matra Viruddha vs unequal safe)
        addRule(foods.get("Honey"), foods.get("Ghee"),
                "MODERATE_CAUTION",
                "Classical Matra Viruddha when consumed in equal weight (1:1); safe when taken in unequal proportions and unheated.",
                "Modern nutritional science does not confirm toxicity from mixing honey and ghee at room temperature, though heating honey degrades enzymes and increases HMF.",
                "Charaka Samhita Sutra Sthana 26 specifies avoiding equal-weight honey + ghee and never heating honey.",
                "Traditional Classical",
                "Charaka Samhita Sutra Sthana 26");

        // 9. Refined Wheat Flour + Cheese (Pizza / Lasagna — Heavy Kapha/Pitta Load)
        addRule(foods.get("Refined Wheat Flour"), foods.get("Cheese"),
                "MODERATE_CAUTION",
                "Heavy (Ati-Guru) & Abhishyandi (channel-clogging): Refined flour and aged cheese increase Kapha and sluggish digestion (Mandagni).",
                "High refined glycemic load combined with saturated fat and sodium can spike postprandial lipids and insulin; no acute toxin, moderation advised.",
                "Adding fresh vegetables, oregano/black pepper, and limiting portion size improves digestibility.",
                "High",
                "ICMR-NIN Dietary Guidelines 2024; USDA FoodData Central");

        // 10. Rice + Mixed Vegetables / Pasta + Mixed Vegetables (Nutritional Synergy)
        addRule(foods.get("Rice"), foods.get("Mixed Vegetables"),
                "SYNERGISTIC",
                "Wholesome & Light: Vegetables lighten grain heaviness and add balanced micronutrients.",
                "Dietary fibre and phytonutrients in vegetables slow carbohydrate absorption and supply vitamins A, C, and potassium.",
                "Well-cooked vegetables with mild spices balance all three doshas.",
                "High",
                "ICMR-NIN Dietary Guidelines 2024");

        addRule(foods.get("Refined Wheat Flour"), foods.get("Mixed Vegetables"),
                "COMPATIBLE",
                "Balanced Improvement: Fibre-rich vegetables offset refined flour's sticky (Pichchhila) quality.",
                "Adding non-starchy vegetables significantly lowers the meal's glycemic index and increases micronutrient density.",
                "Prefer whole-grain pasta/roti when possible and avoid excessive heavy cream sauces.",
                "High",
                "ICMR-NIN Dietary Guidelines 2024; USDA FoodData Central");

        // 11. Milk + Banana / Milk + Mango (Classical Caution)
        addRule(foods.get("Milk"), foods.get("Banana"),
                "MODERATE_CAUTION",
                "Classical Caution (Samyoga/Guru): Banana + cold Milk is very heavy (Guru) and Kapha-aggravating for weak Agni.",
                "No clinical toxicity in healthy adults; high calorie/sugar density may cause post-meal sluggishness or bloating in sensitive digestion.",
                "Ashtanga Hridaya advises pairing sweet fruits separately from milk or using warming cardamom/ginger.",
                "Traditional Classical",
                "Ashtanga Hridaya Sutra Sthana 7");

        addRule(foods.get("Milk"), foods.get("Mango"),
                "COMPATIBLE",
                "Traditionally Compatible ONLY when Mango is fully sweet/ripe (Amra-Paya); sour mango + milk is Viruddha.",
                "Rich in beta-carotene, calcium, and natural sugars; sour unripe mango curdles milk protein.",
                "Verify mango sweetness and consume in moderation.",
                "Moderate",
                "Bhavaprakasha Nighantu");

        // 12. Fermented Rice & Lentil Batter + Moong Dal / Sambar (Idli + Sambar)
        addRule(foods.get("Fermented Rice & Lentil Batter"), foods.get("Moong Dal"),
                "SYNERGISTIC",
                "Light & Probiotic-Rich (Laghu & Agni-friendly): Steamed fermented batter + spiced vegetable lentil stew is easy to digest.",
                "Fermentation increases B-vitamins and mineral bioavailability while rice + lentil amino acids form a complete protein meal.",
                "Warm sambar spices (turmeric, cumin, asafoetida) prevent gas and balance Vata-Kapha.",
                "High",
                "ICMR-NIN IFCT 2017; Classical Sandhana");
    }

    private void addRule(GlobalFood f1, GlobalFood f2, String effect, String ayur, String sci,
                         String reasoning, String evidenceLevel, String source) {
        if (f1 == null || f2 == null) return;
        if (ruleRepo.findPairRule(f1.getId(), f2.getId()).isPresent()) return;
        ruleRepo.save(CompatibilityRule.builder()
                .foodOne(f1)
                .foodTwo(f2)
                .compatibilityEffect(effect)
                .ayurvedicAssessment(ayur)
                .scientificAssessment(sci)
                .reasoning(reasoning)
                .evidenceLevel(evidenceLevel)
                .referenceSource(source)
                .verificationStatus("VERIFIED_CURATED")
                .build());
    }
}
