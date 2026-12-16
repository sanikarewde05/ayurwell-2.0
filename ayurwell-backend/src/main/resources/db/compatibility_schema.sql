-- AyurWell Global Food Compatibility Engine — MySQL 8+ Reference Schema
-- Matches JPA Entities: GlobalFood, Dish, DishIngredient, CompatibilityRule, FoodAlias, AnalysisHistory

CREATE TABLE IF NOT EXISTS foods (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    food_name VARCHAR(180) NOT NULL UNIQUE,
    category VARCHAR(100),
    alternative_names VARCHAR(600),
    cuisine VARCHAR(100),
    rasa VARCHAR(150),
    guna VARCHAR(150),
    virya VARCHAR(80),
    vipaka VARCHAR(80),
    vata_effect VARCHAR(80),
    pitta_effect VARCHAR(80),
    kapha_effect VARCHAR(80),
    nutritional_information TEXT,
    allergen_info VARCHAR(300),
    evidence_source VARCHAR(300),
    verification_status VARCHAR(60) NOT NULL,
    INDEX idx_foods_name (food_name),
    INDEX idx_foods_category (category),
    INDEX idx_foods_cuisine (cuisine)
);

CREATE TABLE IF NOT EXISTS dishes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    dish_name VARCHAR(180) NOT NULL UNIQUE,
    alternative_names VARCHAR(600),
    cuisine VARCHAR(100),
    country VARCHAR(100),
    description TEXT,
    preparation_method VARCHAR(180),
    source_info VARCHAR(250),
    verification_status VARCHAR(60) NOT NULL,
    INDEX idx_dishes_name (dish_name),
    INDEX idx_dishes_cuisine (cuisine)
);

CREATE TABLE IF NOT EXISTS dish_ingredients (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    dish_id BIGINT NOT NULL,
    food_id BIGINT NOT NULL,
    quantity DOUBLE,
    unit VARCHAR(40),
    optional_ingredient BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT fk_dish_ing_dish FOREIGN KEY (dish_id) REFERENCES dishes(id) ON DELETE CASCADE,
    CONSTRAINT fk_dish_ing_food FOREIGN KEY (food_id) REFERENCES foods(id) ON DELETE CASCADE,
    INDEX idx_dish_ing_dish (dish_id),
    INDEX idx_dish_ing_food (food_id)
);

CREATE TABLE IF NOT EXISTS compatibility_rules (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    food_one_id BIGINT NOT NULL,
    food_two_id BIGINT NOT NULL,
    ayurvedic_assessment TEXT,
    scientific_assessment TEXT,
    compatibility_effect VARCHAR(60) NOT NULL,
    reasoning TEXT,
    evidence_level VARCHAR(100),
    reference_source VARCHAR(300),
    verification_status VARCHAR(60) NOT NULL,
    CONSTRAINT fk_compat_food_one FOREIGN KEY (food_one_id) REFERENCES foods(id) ON DELETE CASCADE,
    CONSTRAINT fk_compat_food_two FOREIGN KEY (food_two_id) REFERENCES foods(id) ON DELETE CASCADE,
    INDEX idx_compat_rule_pair (food_one_id, food_two_id)
);

CREATE TABLE IF NOT EXISTS food_aliases (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    canonical_food_id BIGINT NOT NULL,
    alternative_name VARCHAR(180) NOT NULL,
    language VARCHAR(60),
    region VARCHAR(100),
    CONSTRAINT fk_food_alias_canonical FOREIGN KEY (canonical_food_id) REFERENCES foods(id) ON DELETE CASCADE,
    INDEX idx_food_aliases_alt (alternative_name),
    INDEX idx_food_aliases_canonical (canonical_food_id)
);

CREATE TABLE IF NOT EXISTS analysis_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NULL,
    food_one VARCHAR(200) NOT NULL,
    food_two VARCHAR(200) NOT NULL,
    compatibility_score INT NULL,
    confidence_level VARCHAR(80),
    analysis_date DATETIME NOT NULL,
    INDEX idx_analysis_history_user (user_id),
    INDEX idx_analysis_history_pair (food_one, food_two)
);
