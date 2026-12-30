-- AyurWell Smart Personalized Seasonal Ritucharya Schema (MySQL 8+ compatible)

CREATE TABLE IF NOT EXISTS seasons (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    season_code VARCHAR(30) NOT NULL UNIQUE,
    name VARCHAR(80) NOT NULL,
    english_name VARCHAR(80) NOT NULL,
    approximate_months VARCHAR(80) NOT NULL,
    dominant_dosha VARCHAR(120) NOT NULL,
    agni_state VARCHAR(120) NOT NULL,
    climate_characteristics VARCHAR(300),
    hero_image_url VARCHAR(300),
    overview_summary VARCHAR(600)
);

CREATE TABLE IF NOT EXISTS seasonal_foods (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    season_code VARCHAR(30) NOT NULL,
    food_name VARCHAR(140) NOT NULL,
    category VARCHAR(80) NOT NULL,
    image_url VARCHAR(300),
    serving_size VARCHAR(80),
    calories INT,
    protein_g DOUBLE,
    carbs_g DOUBLE,
    fiber_g DOUBLE,
    fat_g DOUBLE,
    vitamins_minerals VARCHAR(240),
    ayurvedic_properties VARCHAR(240),
    suitable_doshas VARCHAR(120),
    allergens VARCHAR(200),
    dietary_type VARCHAR(60),
    pregnancy_safe BOOLEAN,
    reason_for_recommendation VARCHAR(400),
    is_foods_to_limit BOOLEAN NOT NULL DEFAULT FALSE,
    alternative_food VARCHAR(180),
    limit_reason VARCHAR(350),
    INDEX idx_sf_season (season_code),
    INDEX idx_sf_limit (is_foods_to_limit)
);

CREATE TABLE IF NOT EXISTS seasonal_recipes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    season_code VARCHAR(30) NOT NULL,
    meal_slot VARCHAR(40) NOT NULL,
    recipe_name VARCHAR(160) NOT NULL,
    image_url VARCHAR(300),
    prep_time_mins INT,
    cook_time_mins INT,
    serving_size VARCHAR(80),
    ingredients_text VARCHAR(1200),
    instructions_text VARCHAR(1600),
    calories INT,
    protein_g DOUBLE,
    carbs_g DOUBLE,
    fiber_g DOUBLE,
    fat_g DOUBLE,
    micronutrients VARCHAR(240),
    suitable_doshas VARCHAR(120),
    allergens VARCHAR(200),
    dietary_type VARCHAR(60),
    pregnancy_safe BOOLEAN,
    INDEX idx_sr_season (season_code)
);

CREATE TABLE IF NOT EXISTS seasonal_lifestyle (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    season_code VARCHAR(30) NOT NULL,
    time_slot VARCHAR(60) NOT NULL,
    activity_title VARCHAR(140) NOT NULL,
    description VARCHAR(350),
    ayurvedic_rationale VARCHAR(350),
    caution_note VARCHAR(280),
    sort_order INT NOT NULL,
    INDEX idx_sl_season (season_code)
);

CREATE TABLE IF NOT EXISTS seasonal_yoga (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    season_code VARCHAR(30) NOT NULL,
    activity_name VARCHAR(140) NOT NULL,
    activity_type VARCHAR(60) NOT NULL,
    image_url VARCHAR(300),
    duration_mins INT,
    difficulty_level VARCHAR(40),
    instructions VARCHAR(500),
    benefits VARCHAR(350),
    safety_precautions VARCHAR(350),
    pregnancy_safe BOOLEAN,
    heat_sensitive BOOLEAN,
    INDEX idx_sy_season (season_code)
);

CREATE TABLE IF NOT EXISTS seasonal_drinks (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    season_code VARCHAR(30) NOT NULL,
    drink_name VARCHAR(140) NOT NULL,
    image_url VARCHAR(300),
    ingredients VARCHAR(350),
    preparation_method VARCHAR(450),
    serving_size VARCHAR(80),
    calories INT,
    nutritional_info VARCHAR(240),
    allergens VARCHAR(200),
    medical_precautions VARCHAR(300),
    pregnancy_safe BOOLEAN,
    INDEX idx_sd_season (season_code)
);

CREATE TABLE IF NOT EXISTS seasonal_tips (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    season_code VARCHAR(30) NOT NULL,
    title VARCHAR(140) NOT NULL,
    explanation VARCHAR(400) NOT NULL,
    image_url VARCHAR(300),
    INDEX idx_st_season (season_code)
);


CREATE TABLE IF NOT EXISTS seasonal_saved_plates (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    season_code VARCHAR(30) NOT NULL,
    meal_type VARCHAR(40) NOT NULL,
    plate_name VARCHAR(160) NOT NULL,
    food_names_csv VARCHAR(600),
    total_calories INT,
    total_protein_g DOUBLE,
    total_carbs_g DOUBLE,
    total_fiber_g DOUBLE,
    total_fat_g DOUBLE,
    saved_at DATETIME NOT NULL,
    INDEX idx_ssp_user (user_id)
);

CREATE TABLE IF NOT EXISTS seasonal_grocery_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    item_name VARCHAR(140) NOT NULL,
    category VARCHAR(80) NOT NULL,
    quantity VARCHAR(80),
    estimated_price_inr DOUBLE,
    purchased BOOLEAN NOT NULL DEFAULT FALSE,
    season_code VARCHAR(30),
    INDEX idx_sgi_user (user_id)
);
