-- AyurWell Women's Health Personalized Medical & Ayurvedic Nutrition Engine
-- Reference MySQL 8+ Schema extending womens_health_profiles without breaking existing tables

CREATE TABLE IF NOT EXISTS nutrient_reference_sources (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    source_code VARCHAR(120) NOT NULL UNIQUE,
    source_title VARCHAR(220) NOT NULL,
    reference_year VARCHAR(40) NOT NULL,
    reference_url VARCHAR(500),
    verification_status VARCHAR(60) NOT NULL
);

CREATE TABLE IF NOT EXISTS womens_nutritional_requirements (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    health_stage VARCHAR(40) NOT NULL,
    bmi DOUBLE,
    bmi_category VARCHAR(120),
    resting_energy_expenditure DOUBLE,
    target_calories DOUBLE,
    protein_grams DOUBLE,
    carbs_grams DOUBLE,
    fiber_grams DOUBLE,
    fat_grams DOUBLE,
    saturated_fat_max_grams DOUBLE,
    iron_mg DOUBLE,
    calcium_mg DOUBLE,
    vitamin_d_mcg DOUBLE,
    vitamin_b12_mcg DOUBLE,
    folate_mcg DOUBLE,
    iodine_mcg DOUBLE,
    zinc_mg DOUBLE,
    magnesium_mg DOUBLE,
    choline_mg DOUBLE,
    reference_source VARCHAR(220),
    guideline_version VARCHAR(40),
    calculated_at DATETIME,
    INDEX idx_wnr_user_stage (user_id, health_stage)
);

CREATE TABLE IF NOT EXISTS health_recommendation_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    health_stage VARCHAR(40) NOT NULL,
    safety_escalation_level VARCHAR(40) NOT NULL,
    target_calories DOUBLE,
    protein_grams DOUBLE,
    iron_mg DOUBLE,
    calcium_mg DOUBLE,
    safety_flags_summary TEXT,
    guideline_reference VARCHAR(220),
    generated_at DATETIME NOT NULL,
    INDEX idx_hrh_user (user_id),
    INDEX idx_hrh_stage (health_stage)
);


CREATE TABLE IF NOT EXISTS condition_nutrition_rules (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    health_stage VARCHAR(40) NOT NULL,
    rule_code VARCHAR(80) NOT NULL UNIQUE,
    priority_order INT NOT NULL,
    calorie_adjustment_kcal DOUBLE NOT NULL,
    protein_multiplier_per_kg DOUBLE NOT NULL,
    protein_bonus_grams DOUBLE NOT NULL,
    iron_mg_target DOUBLE NOT NULL,
    calcium_mg_target DOUBLE NOT NULL,
    folate_mcg_target DOUBLE NOT NULL,
    vitamin_d_mcg_target DOUBLE NOT NULL,
    vitamin_b12_mcg_target DOUBLE NOT NULL,
    fiber_grams_min DOUBLE NOT NULL,
    guideline_source VARCHAR(220) NOT NULL,
    guideline_year VARCHAR(40) NOT NULL,
    verification_status VARCHAR(60) NOT NULL,
    INDEX idx_cnr_stage (health_stage),
    INDEX idx_cnr_code (rule_code)
);
