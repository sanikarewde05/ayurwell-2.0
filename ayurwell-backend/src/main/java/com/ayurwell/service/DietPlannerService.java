package com.ayurwell.service;

import com.ayurwell.dto.DietPlanDTOs.*;
import com.ayurwell.entity.*;
import com.ayurwell.enums.DoshaType;
import com.ayurwell.enums.MealType;
import com.ayurwell.enums.RituSeason;
import com.ayurwell.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class DietPlannerService {

    @Autowired
    private MealPlanRepository mealPlanRepository;

    @Autowired
    private RecipeRepository recipeRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UserProfileRepository profileRepository;

    @Autowired
    private RawFoodCompositionRepository rawFoodRepository;

    @Autowired
    private DoshaAssessmentRepository doshaAssessmentRepository;

    private static final List<MealType> CANONICAL_SLOT_ORDER = List.of(
            MealType.EARLY_MORNING,
            MealType.BREAKFAST,
            MealType.MID_MORNING,
            MealType.LUNCH,
            MealType.EVENING_SNACK,
            MealType.DINNER
    );

    private DoshaType parseDosha(String raw, DoshaType fallback) {
        if (raw == null || raw.isBlank()) return fallback;
        String norm = raw.trim().toUpperCase().replace("-", "_").replace(" ", "_");
        if ("NONE".equals(norm)) return DoshaType.TRIDOSHA;
        try {
            return DoshaType.valueOf(norm);
        } catch (IllegalArgumentException e) {
            if (norm.contains("VATA") && norm.contains("PITTA")) return DoshaType.VATA_PITTA;
            if (norm.contains("PITTA") && norm.contains("KAPHA")) return DoshaType.PITTA_KAPHA;
            if (norm.contains("VATA") && norm.contains("KAPHA")) return DoshaType.VATA_KAPHA;
            if (norm.contains("PITTA")) return DoshaType.PITTA;
            if (norm.contains("VATA")) return DoshaType.VATA;
            if (norm.contains("KAPHA")) return DoshaType.KAPHA;
            return fallback;
        }
    }

    private DoshaType resolveEffectiveDosha(UserProfile profile, DoshaAssessment latestAssessment) {
        if (latestAssessment != null && latestAssessment.getPrimaryPrakriti() != null) {
            return latestAssessment.getPrimaryPrakriti();
        }
        return (profile != null && profile.getPrimaryDosha() != null) ? profile.getPrimaryDosha() : DoshaType.TRIDOSHA;
    }

    @Transactional
    public DietPlanResponse generatePersonalizedPlan(Long userId, DietPlanGenerateRequest request) {
        User user = null;
        if (userId != null) {
            user = userRepository.findById(userId).orElse(null);
        }
        if (user == null) {
            user = userRepository.findByEmail("demo@ayurwell.com").orElse(null);
        }
        UserProfile profile = (user != null) ? profileRepository.findByUserId(user.getId()).orElse(null) : null;
        DoshaAssessment latestAssessment = (user != null)
                ? doshaAssessmentRepository.findFirstByUserIdOrderByAssessedAtDesc(user.getId()).orElse(null)
                : null;

        DoshaType profileDosha = resolveEffectiveDosha(profile, latestAssessment);

        DoshaType dosha = parseDosha(request.getPrimaryDosha(), profileDosha);
        DoshaType fallbackSecondary = (latestAssessment != null && latestAssessment.getSecondaryPrakriti() != null)
                ? latestAssessment.getSecondaryPrakriti()
                : DoshaType.TRIDOSHA;
        DoshaType secondaryDosha = parseDosha(request.getSecondaryDosha(), fallbackSecondary);

        String disease = (request.getTargetDisease() != null && !request.getTargetDisease().isBlank())
                ? request.getTargetDisease()
                : (profile != null && profile.getTargetDiseaseCondition() != null ? profile.getTargetDiseaseCondition() : "General Digestive Health");

        String season = (request.getSeason() != null && !request.getSeason().isBlank())
                ? request.getSeason()
                : computeCurrentRituSeason(LocalDate.now());
        String womensHealth = (request.getWomensHealthStage() != null && !request.getWomensHealthStage().isBlank()) ? request.getWomensHealthStage() : "NONE";
        int rawDuration = (request.getDurationDays() != null) ? request.getDurationDays() : 7;
        int duration = Math.max(1, Math.min(30, rawDuration));

        String dietaryPref = (request.getDietaryPreference() != null && !request.getDietaryPreference().isBlank())
                ? request.getDietaryPreference()
                : "Vegetarian";
        String cuisine = (request.getCuisinePreference() != null && !request.getCuisinePreference().isBlank()) ? request.getCuisinePreference() : "Indian";

        List<String> allergies = (request.getAllergies() != null && !request.getAllergies().isEmpty())
                ? request.getAllergies()
                : List.of();
        allergies = allergies.stream()
                .map(String::trim)
                .filter(a -> !a.isEmpty() && !"none".equalsIgnoreCase(a) && !"none reported".equalsIgnoreCase(a))
                .collect(Collectors.toList());

        List<String> includedMeals = (request.getIncludedMeals() != null && !request.getIncludedMeals().isEmpty())
                ? request.getIncludedMeals()
                : List.of("EARLY_MORNING", "BREAKFAST", "LUNCH", "EVENING_SNACK", "DINNER");

        double targetCal = (request.getTargetCalories() != null && request.getTargetCalories() > 500)
                ? request.getTargetCalories()
                : calculateTargetCalories(profile, disease);

        // Prevent accidental duplicate clicks within 3 seconds with identical configuration (unless explicitly generating new with seed)
        if (user != null) {
            Optional<MealPlan> existingActiveOpt = mealPlanRepository.findFirstByUserIdAndStatusOrderByCreatedAtDesc(user.getId(), "ACTIVE");
            if (existingActiveOpt.isPresent()) {
                MealPlan existing = existingActiveOpt.get();
                if (existing.getCreatedAt() != null
                        && ChronoUnit.SECONDS.between(existing.getCreatedAt(), LocalDateTime.now()) < 3
                        && Objects.equals(existing.getDurationDays(), duration)
                        && disease.equalsIgnoreCase(existing.getTargetDisease())
                        && !Boolean.TRUE.equals(request.getReplaceCurrentPlan())) {
                    return toPlanResponse(existing, request);
                }
            }
        }

        // Archive previous ACTIVE plans so plan history preserves everything cleanly
        int nextCycle = 1;
        if (user != null) {
            List<MealPlan> prevPlans = mealPlanRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
            for (MealPlan p : prevPlans) {
                if (p.getCycleNumber() != null && p.getCycleNumber() >= nextCycle) {
                    nextCycle = p.getCycleNumber() + 1;
                }
                if ("ACTIVE".equalsIgnoreCase(p.getStatus())) {
                    p.setStatus("ARCHIVED");
                    mealPlanRepository.save(p);
                }
            }
        }

        long monthFactor = YearMonth.now().getYear() * 100L + YearMonth.now().getMonthValue();
        long seed = (request.getGenerationSeed() != null)
                ? request.getGenerationSeed()
                : (monthFactor * 97L + nextCycle * 31L + System.currentTimeMillis() / 100L);

        String doshaLabel = (secondaryDosha != null && secondaryDosha != dosha && secondaryDosha != DoshaType.TRIDOSHA)
                ? (dosha + "-" + secondaryDosha)
                : dosha.name();
        String allergySuffix = !allergies.isEmpty() ? " (Allergy-Safe)" : "";
        String monthLabel = LocalDate.now().format(DateTimeFormatter.ofPattern("MMMM yyyy", Locale.ENGLISH));
        String planTitle = disease + " & " + doshaLabel + " " + duration + "-Day Personalized Diet" + allergySuffix + " • " + monthLabel;
        String allergiesCsv = String.join(",", allergies);

        MealPlan plan = MealPlan.builder()
                .user(user)
                .planName(planTitle)
                .targetDisease(disease)
                .subCondition(request.getSubCondition())
                .season(season)
                .womensHealthStage(womensHealth)
                .durationDays(duration)
                .dietaryPreference(dietaryPref)
                .cuisinePreference(cuisine)
                .allergiesCsv(allergiesCsv)
                .targetCalories(targetCal)
                .status("ACTIVE")
                .cycleNumber(nextCycle)
                .items(new ArrayList<>())
                .build();

        Map<MealType, List<MealItemDTO>> slotSchedules = buildSlotSchedules(
                duration, disease, request.getSubCondition(), dosha, secondaryDosha, dietaryPref,
                includedMeals, allergies, Boolean.TRUE.equals(request.getHasKidneyDisease()), seed);

        double totalCostSum = 0.0;
        double totalCalSum = 0.0;

        for (int day = 1; day <= duration; day++) {
            String dayLabel = "Day " + day;
            List<MealItemDTO> dayMeals = getScheduledDayMeals(slotSchedules, includedMeals, day, dayLabel);

            for (MealItemDTO m : dayMeals) {
                totalCostSum += (m.getCostInr() != null ? m.getCostInr() : 30.0);
                totalCalSum += (m.getCalories() != null ? m.getCalories() : 0.0);

                MealPlanItem itemEntity = MealPlanItem.builder()
                        .mealPlan(plan)
                        .dayIndex(day)
                        .dayOfWeek(dayLabel)
                        .mealType(m.getMealType())
                        .recipeTitle(m.getRecipeTitle())
                        .recipeDescription(m.getRecipeDescription())
                        .plannedPortion(m.getPlannedPortion())
                        .itemCostInr(m.getCostInr())
                        .itemCalories(m.getCalories())
                        .protein(m.getProtein())
                        .carbs(m.getCarbs())
                        .fat(m.getFat())
                        .fiber(m.getFiber())
                        .ironMg(m.getIronMg())
                        .calciumMg(m.getCalciumMg())
                        .vitaminB12Mcg(m.getVitaminB12Mcg())
                        .vitaminDIu(m.getVitaminDIu())
                        .folateMcg(m.getFolateMcg())
                        .suitableDosha(m.getSuitableDosha())
                        .keyIngredientsCsv(m.getKeyIngredients() != null ? String.join(", ", m.getKeyIngredients()) : "")
                        .whyRecommended(m.getWhyRecommended())
                        .ayurvedicProperties(m.getAyurvedicProperties())
                        .consumptionStatus("NOT_TRACKED")
                        .build();
                plan.getItems().add(itemEntity);
            }
        }

        double dailyAvgCost = Math.round((totalCostSum / duration) * 10.0) / 10.0;
        double dailyAvgCal = Math.round((totalCalSum / duration) * 10.0) / 10.0;
        int score = calculateAyurScore(dosha, disease, womensHealth, dailyAvgCost, request.getMaxDailyBudget());

        plan.setTotalDailyBudgetInr(dailyAvgCost);
        plan.setTotalDailyCalories(dailyAvgCal);
        plan.setAyurvedicNutritionScore(score);

        MealPlan saved = mealPlanRepository.save(plan);
        return toPlanResponse(saved, request);
    }

    @Transactional
    public DietPlanResponse saveCustomPlan(Long userId, SaveDietPlanRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not authenticated"));

        int score = (request.getAyurvedicNutritionScore() != null) ? request.getAyurvedicNutritionScore() : 92;
        String disease = (request.getTargetDisease() != null) ? request.getTargetDisease() : "General Digestive Health";
        String name = (request.getPlanName() != null && !request.getPlanName().isBlank())
                ? request.getPlanName()
                : (disease + " Personalized Diet Plan");

        MealPlan plan;
        if (request.getId() != null) {
            plan = mealPlanRepository.findById(request.getId())
                    .filter(p -> p.getUser().getId().equals(userId))
                    .orElseGet(() -> MealPlan.builder().user(user).status("ACTIVE").cycleNumber(1).items(new ArrayList<>()).build());
        } else {
            plan = MealPlan.builder().user(user).status("ACTIVE").cycleNumber(1).items(new ArrayList<>()).build();
        }

        int duration = (request.getDurationDays() != null && request.getDurationDays() > 0)
                ? Math.min(30, request.getDurationDays())
                : (plan.getDurationDays() != null ? plan.getDurationDays() : 7);

        plan.setPlanName(name);
        plan.setTargetDisease(disease);
        plan.setSeason(request.getSeason() != null ? request.getSeason() : "VASANTA");
        plan.setDurationDays(duration);
        plan.setDietaryPreference(request.getDietaryPreference() != null ? request.getDietaryPreference() : "Vegetarian");
        plan.setCuisinePreference(request.getCuisinePreference() != null ? request.getCuisinePreference() : "Indian");
        plan.setTotalDailyBudgetInr(request.getTotalDailyBudgetInr() != null ? request.getTotalDailyBudgetInr() : 150.0);
        plan.setTotalDailyCalories(request.getTotalDailyCalories() != null ? request.getTotalDailyCalories() : 1850.0);
        plan.setAyurvedicNutritionScore(score);

        if (request.getMeals() != null && !request.getMeals().isEmpty() && plan.getItems().isEmpty()) {
            for (MealItemDTO m : request.getMeals()) {
                plan.getItems().add(MealPlanItem.builder()
                        .mealPlan(plan)
                        .dayIndex(m.getDayIndex() != null ? m.getDayIndex() : 1)
                        .dayOfWeek(m.getDayOfWeek() != null ? m.getDayOfWeek() : "Day 1")
                        .mealType(m.getMealType())
                        .recipeTitle(m.getRecipeTitle())
                        .recipeDescription(m.getRecipeDescription())
                        .plannedPortion(m.getPlannedPortion())
                        .itemCostInr(m.getCostInr())
                        .itemCalories(m.getCalories())
                        .protein(m.getProtein())
                        .carbs(m.getCarbs())
                        .fat(m.getFat())
                        .fiber(m.getFiber())
                        .suitableDosha(m.getSuitableDosha())
                        .whyRecommended(m.getWhyRecommended())
                        .consumptionStatus(m.getConsumptionStatus() != null ? m.getConsumptionStatus() : "NOT_TRACKED")
                        .build());
            }
        }

        MealPlan saved = mealPlanRepository.save(plan);
        return toPlanResponse(saved, null);
    }

    @Transactional(readOnly = true)
    public List<SavedPlanSummaryDTO> getUserSavedPlans(Long userId) {
        if (userId == null) return List.of();
        List<MealPlan> plans = mealPlanRepository.findByUserIdOrderByCreatedAtDesc(userId);
        return plans.stream().map(p -> {
            PlanProgressDTO prog = computePlanProgress(p);
            return SavedPlanSummaryDTO.builder()
                    .id(p.getId())
                    .planName(p.getPlanName())
                    .targetDisease(p.getTargetDisease())
                    .durationDays(p.getDurationDays() != null ? p.getDurationDays() : 7)
                    .status(p.getStatus() != null ? p.getStatus() : "ACTIVE")
                    .cycleNumber(p.getCycleNumber() != null ? p.getCycleNumber() : 1)
                    .completedDays(prog.getCompletedDays())
                    .mealsConsumed(prog.getMealsConsumed())
                    .overallProgressPct(prog.getOverallProgressPct())
                    .totalDailyCalories(p.getTotalDailyCalories())
                    .ayurvedicNutritionScore(p.getAyurvedicNutritionScore())
                    .createdAt(p.getCreatedAt() != null ? p.getCreatedAt().format(DateTimeFormatter.ofPattern("MMM dd, yyyy")) : "")
                    .build();
        }).collect(Collectors.toList());
    }

    @Transactional
    public DietPlanResponse getSavedPlanById(Long userId, Long planId) {
        MealPlan plan = mealPlanRepository.findById(planId)
                .orElseThrow(() -> new RuntimeException("Plan not found"));
        if (!plan.getUser().getId().equals(userId)) {
            throw new RuntimeException("Access denied: You can only view your own diet plans");
        }
        ensureLegacyPlanHasItems(plan);
        return toPlanResponse(plan, null);
    }

    @Transactional
    public boolean deleteUserPlan(Long userId, Long planId) {
        MealPlan plan = mealPlanRepository.findById(planId).orElse(null);
        if (plan == null) return false;
        if (!plan.getUser().getId().equals(userId)) {
            throw new RuntimeException("Access denied: You can only delete your own diet plans");
        }
        mealPlanRepository.delete(plan);
        return true;
    }

    private String computeCurrentRituSeason(LocalDate date) {
        return switch (date.getMonth()) {
            case JANUARY, FEBRUARY -> "SHISHIRA";
            case MARCH, APRIL -> "VASANTA";
            case MAY, JUNE -> "GRISHMA";
            case JULY, AUGUST -> "VARSHA";
            case SEPTEMBER, OCTOBER -> "SHARAD";
            case NOVEMBER, DECEMBER -> "HEMANTA";
        };
    }

    private boolean shouldAutoRefreshForNewMonth(MealPlan plan) {
        if (plan == null || plan.getCreatedAt() == null) return false;
        YearMonth planMonth = YearMonth.from(plan.getCreatedAt());
        YearMonth currentMonth = YearMonth.now();
        if (planMonth.isBefore(currentMonth)) {
            return true;
        }
        return plan.getDurationDays() != null
                && plan.getDurationDays() >= 28
                && ChronoUnit.DAYS.between(plan.getCreatedAt().toLocalDate(), LocalDate.now()) >= plan.getDurationDays();
    }

    private DietPlanResponse rolloverPlanForNewMonth(Long userId, MealPlan previousPlan) {
        List<String> allergies = (previousPlan.getAllergiesCsv() != null && !previousPlan.getAllergiesCsv().isBlank())
                ? Arrays.asList(previousPlan.getAllergiesCsv().split(","))
                : List.of();
        int nextCycleNum = (previousPlan.getCycleNumber() != null ? previousPlan.getCycleNumber() : 1) + 1;
        long monthSeed = (YearMonth.now().getYear() * 1000L + YearMonth.now().getMonthValue() * 97L) + nextCycleNum * 31L;

        DietPlanGenerateRequest refreshReq = DietPlanGenerateRequest.builder()
                .targetDisease(previousPlan.getTargetDisease())
                .subCondition(previousPlan.getSubCondition())
                .season(computeCurrentRituSeason(LocalDate.now()))
                .womensHealthStage(previousPlan.getWomensHealthStage())
                .durationDays(previousPlan.getDurationDays() != null ? previousPlan.getDurationDays() : 30)
                .dietaryPreference(previousPlan.getDietaryPreference())
                .cuisinePreference(previousPlan.getCuisinePreference())
                .targetCalories(previousPlan.getTargetCalories())
                .allergies(allergies)
                .replaceCurrentPlan(true)
                .generationSeed(monthSeed)
                .build();
        return generatePersonalizedPlan(userId, refreshReq);
    }

    /**
     * Automatically refreshes active diet plans on the 1st of every month at 00:05.
     */
    @Scheduled(cron = "0 5 0 1 * *")
    @Transactional
    public void refreshActivePlansMonthly() {
        List<MealPlan> activePlans = mealPlanRepository.findByStatus("ACTIVE");
        for (MealPlan plan : activePlans) {
            if (plan.getUser() != null && shouldAutoRefreshForNewMonth(plan)) {
                rolloverPlanForNewMonth(plan.getUser().getId(), plan);
            }
        }
    }

    @Transactional
    public DietPlanResponse getLatestPlan(Long userId) {
        MealPlan plan = mealPlanRepository.findFirstByUserIdAndStatusOrderByCreatedAtDesc(userId, "ACTIVE")
                .or(() -> mealPlanRepository.findFirstByUserIdAndStatusOrderByCreatedAtDesc(userId, "COMPLETED"))
                .or(() -> mealPlanRepository.findFirstByUserIdOrderByCreatedAtDesc(userId))
                .orElse(null);
        if (plan == null) return null;
        if ("ACTIVE".equalsIgnoreCase(plan.getStatus()) && shouldAutoRefreshForNewMonth(plan)) {
            return rolloverPlanForNewMonth(userId, plan);
        }
        ensureLegacyPlanHasItems(plan);
        return toPlanResponse(plan, null);
    }

    @Transactional
    public DietPlanResponse swapMealItem(Long userId, Long planId, SwapMealRequest req) {
        MealPlan plan = mealPlanRepository.findById(planId)
                .orElseThrow(() -> new RuntimeException("Diet plan not found"));
        if (!plan.getUser().getId().equals(userId)) {
            throw new RuntimeException("Access denied");
        }

        MealPlanItem targetItem = null;
        if (req.getMealItemId() != null) {
            targetItem = plan.getItems().stream()
                    .filter(i -> Objects.equals(i.getId(), req.getMealItemId()))
                    .findFirst().orElse(null);
        }
        if (targetItem == null && req.getDayIndex() != null && req.getMealType() != null) {
            targetItem = plan.getItems().stream()
                    .filter(i -> Objects.equals(i.getDayIndex(), req.getDayIndex()) && i.getMealType() == req.getMealType())
                    .findFirst().orElse(null);
        }
        if (targetItem == null) {
            throw new RuntimeException("Target meal item not found in diet plan");
        }

        targetItem.setRecipeTitle(req.getNewTitle());
        if (req.getNewDescription() != null) targetItem.setRecipeDescription(req.getNewDescription());
        if (req.getPlannedPortion() != null) targetItem.setPlannedPortion(req.getPlannedPortion());
        if (req.getCalories() != null) targetItem.setItemCalories(req.getCalories());
        if (req.getProtein() != null) targetItem.setProtein(req.getProtein());
        if (req.getCarbs() != null) targetItem.setCarbs(req.getCarbs());
        if (req.getFat() != null) targetItem.setFat(req.getFat());
        if (req.getFiber() != null) targetItem.setFiber(req.getFiber());
        if (req.getIronMg() != null) targetItem.setIronMg(req.getIronMg());
        if (req.getCalciumMg() != null) targetItem.setCalciumMg(req.getCalciumMg());
        if (req.getVitaminB12Mcg() != null) targetItem.setVitaminB12Mcg(req.getVitaminB12Mcg());
        if (req.getCostInr() != null) targetItem.setItemCostInr(req.getCostInr());
        if (req.getSuitableDosha() != null) targetItem.setSuitableDosha(req.getSuitableDosha());
        if (req.getWhyRecommended() != null) targetItem.setWhyRecommended(req.getWhyRecommended());
        if (req.getAyurvedicProperties() != null) targetItem.setAyurvedicProperties(req.getAyurvedicProperties());
        if (req.getKeyIngredients() != null) targetItem.setKeyIngredientsCsv(String.join(", ", req.getKeyIngredients()));

        // Reset consumption status on the swapped meal so user explicitly confirms the new meal
        targetItem.setConsumptionStatus("NOT_TRACKED");
        targetItem.setActualFoodTitle(null);
        targetItem.setActualFoodDescription(null);
        targetItem.setConsumptionPercentage(null);
        targetItem.setQuantityConsumed(null);
        targetItem.setConsumedAtTime(null);
        targetItem.setActualCalories(null);
        targetItem.setActualProtein(null);
        targetItem.setActualCarbs(null);
        targetItem.setActualFat(null);
        targetItem.setActualFiber(null);
        targetItem.setStatusUpdatedAt(null);

        recalculatePlanAveragesAndStatus(plan);
        MealPlan saved = mealPlanRepository.save(plan);
        return toPlanResponse(saved, null);
    }

    @Transactional
    public DietPlanResponse updateMealItemStatus(Long userId, Long planId, Long mealItemId, MealStatusUpdateRequest req) {
        MealPlan plan = mealPlanRepository.findById(planId)
                .orElseThrow(() -> new RuntimeException("Diet plan not found"));
        if (!plan.getUser().getId().equals(userId)) {
            throw new RuntimeException("Access denied");
        }

        MealPlanItem item = plan.getItems().stream()
                .filter(i -> Objects.equals(i.getId(), mealItemId))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Meal item not found"));

        String status = (req.getConsumptionStatus() != null) ? req.getConsumptionStatus().toUpperCase() : "NOT_TRACKED";
        item.setConsumptionStatus(status);
        item.setStatusUpdatedAt(LocalDateTime.now());

        if ("NOT_TRACKED".equals(status)) {
            item.setActualFoodTitle(null);
            item.setActualFoodDescription(null);
            item.setConsumptionPercentage(null);
            item.setQuantityConsumed(null);
            item.setConsumedAtTime(null);
            item.setActualCalories(null);
            item.setActualProtein(null);
            item.setActualCarbs(null);
            item.setActualFat(null);
            item.setActualFiber(null);
        } else if ("SKIPPED_MEAL".equals(status) || "SKIPPED".equals(status)) {
            item.setConsumptionStatus("SKIPPED_MEAL");
            item.setActualFoodTitle("Skipped");
            item.setActualFoodDescription("Meal skipped by user");
            item.setConsumptionPercentage(0.0);
            item.setQuantityConsumed("0% (Skipped)");
            item.setConsumedAtTime(null);
            item.setActualCalories(0.0);
            item.setActualProtein(0.0);
            item.setActualCarbs(0.0);
            item.setActualFat(0.0);
            item.setActualFiber(0.0);
        } else if ("ATE_FULL_MEAL".equals(status) || "CONSUMED".equals(status)) {
            item.setConsumptionStatus("ATE_FULL_MEAL");
            item.setActualFoodTitle(req.getActualFoodTitle() != null ? req.getActualFoodTitle() : item.getRecipeTitle());
            item.setActualFoodDescription(req.getActualFoodDescription() != null ? req.getActualFoodDescription() : item.getRecipeDescription());
            item.setConsumptionPercentage(100.0);
            item.setQuantityConsumed(req.getQuantityConsumed() != null ? req.getQuantityConsumed()
                    : (item.getPlannedPortion() != null ? "100% (" + item.getPlannedPortion() + ")" : "100% (Full Meal)"));
            item.setConsumedAtTime(req.getConsumedAtTime());
            item.setActualCalories(req.getCalories() != null ? req.getCalories() : item.getItemCalories());
            item.setActualProtein(req.getProteinGrams() != null ? req.getProteinGrams() : item.getProtein());
            item.setActualCarbs(req.getCarbsGrams() != null ? req.getCarbsGrams() : item.getCarbs());
            item.setActualFat(req.getFatGrams() != null ? req.getFatGrams() : item.getFat());
            item.setActualFiber(req.getFiberGrams() != null ? req.getFiberGrams() : item.getFiber());
        } else if ("ATE_PARTIAL_MEAL".equals(status)) {
            double pct = (req.getConsumptionPercentage() != null) ? req.getConsumptionPercentage() : 50.0;
            double factor = pct / 100.0;
            item.setConsumptionStatus("ATE_PARTIAL_MEAL");
            item.setActualFoodTitle(req.getActualFoodTitle() != null ? req.getActualFoodTitle() : item.getRecipeTitle());
            item.setActualFoodDescription(req.getActualFoodDescription() != null ? req.getActualFoodDescription() : item.getRecipeDescription());
            item.setConsumptionPercentage(pct);
            item.setQuantityConsumed(req.getQuantityConsumed() != null ? req.getQuantityConsumed() : Math.round(pct) + "% of portion");
            item.setConsumedAtTime(req.getConsumedAtTime());
            item.setActualCalories(req.getCalories() != null ? req.getCalories() : round1((item.getItemCalories() != null ? item.getItemCalories() : 0.0) * factor));
            item.setActualProtein(req.getProteinGrams() != null ? req.getProteinGrams() : round1((item.getProtein() != null ? item.getProtein() : 0.0) * factor));
            item.setActualCarbs(req.getCarbsGrams() != null ? req.getCarbsGrams() : round1((item.getCarbs() != null ? item.getCarbs() : 0.0) * factor));
            item.setActualFat(req.getFatGrams() != null ? req.getFatGrams() : round1((item.getFat() != null ? item.getFat() : 0.0) * factor));
            item.setActualFiber(req.getFiberGrams() != null ? req.getFiberGrams() : round1((item.getFiber() != null ? item.getFiber() : 0.0) * factor));
        } else { // ATE_DIFFERENT_FOOD
            item.setConsumptionStatus("ATE_DIFFERENT_FOOD");
            item.setActualFoodTitle(req.getActualFoodTitle() != null ? req.getActualFoodTitle() : "Alternate Food");
            item.setActualFoodDescription(req.getActualFoodDescription() != null ? req.getActualFoodDescription() : "Custom alternative logged");
            item.setConsumptionPercentage(req.getConsumptionPercentage() != null ? req.getConsumptionPercentage() : 100.0);
            item.setQuantityConsumed(req.getQuantityConsumed() != null ? req.getQuantityConsumed() : "Custom portion");
            item.setConsumedAtTime(req.getConsumedAtTime());
            item.setActualCalories(req.getCalories() != null ? req.getCalories() : 0.0);
            item.setActualProtein(req.getProteinGrams() != null ? req.getProteinGrams() : 0.0);
            item.setActualCarbs(req.getCarbsGrams() != null ? req.getCarbsGrams() : 0.0);
            item.setActualFat(req.getFatGrams() != null ? req.getFatGrams() : 0.0);
            item.setActualFiber(req.getFiberGrams() != null ? req.getFiberGrams() : 0.0);
        }

        recalculatePlanAveragesAndStatus(plan);
        MealPlan saved = mealPlanRepository.save(plan);
        return toPlanResponse(saved, null);
    }

    @Transactional
    public DietPlanResponse renewPlan(Long userId, Long oldPlanId, RenewPlanRequest req) {
        MealPlan oldPlan = mealPlanRepository.findById(oldPlanId)
                .orElseThrow(() -> new RuntimeException("Diet plan not found"));
        if (!oldPlan.getUser().getId().equals(userId)) {
            throw new RuntimeException("Access denied");
        }

        // Preserve completed status in history if completed, otherwise archive
        if (!"COMPLETED".equalsIgnoreCase(oldPlan.getStatus())) {
            oldPlan.setStatus("ARCHIVED");
            mealPlanRepository.save(oldPlan);
        }

        int duration = (req != null && req.getDurationDays() != null)
                ? Math.max(1, Math.min(30, req.getDurationDays()))
                : (oldPlan.getDurationDays() != null ? oldPlan.getDurationDays() : 7);

        List<String> allergies = (req != null && req.getAllergies() != null)
                ? req.getAllergies()
                : (oldPlan.getAllergiesCsv() != null && !oldPlan.getAllergiesCsv().isBlank()
                    ? Arrays.asList(oldPlan.getAllergiesCsv().split(",")) : List.of());

        DietPlanGenerateRequest genReq = DietPlanGenerateRequest.builder()
                .targetDisease(req != null && req.getTargetDisease() != null ? req.getTargetDisease() : oldPlan.getTargetDisease())
                .subCondition(req != null && req.getSubCondition() != null ? req.getSubCondition() : oldPlan.getSubCondition())
                .season(oldPlan.getSeason())
                .womensHealthStage(oldPlan.getWomensHealthStage())
                .durationDays(duration)
                .dietaryPreference(req != null && req.getDietaryPreference() != null ? req.getDietaryPreference() : oldPlan.getDietaryPreference())
                .cuisinePreference(oldPlan.getCuisinePreference())
                .targetCalories(oldPlan.getTargetCalories())
                .allergies(allergies)
                .replaceCurrentPlan(true)
                .generationSeed(System.currentTimeMillis() + 31L)
                .build();

        return generatePersonalizedPlan(userId, genReq);
    }

    public List<SwapOptionDTO> getSwapOptions(MealType mealType, String disease, DoshaType dosha,
                                              String dietaryPref, List<String> allergies, String excludeTitle) {
        List<SwapOptionDTO> options = new ArrayList<>();
        List<MealItemDTO> pool = getFilteredMealPool(mealType, disease, null, dosha, null, dietaryPref, allergies, false);

        for (int i = 0; i < pool.size(); i++) {
            MealItemDTO m = pool.get(i);
            if (excludeTitle != null && !excludeTitle.isBlank()
                    && m.getRecipeTitle().equalsIgnoreCase(excludeTitle.trim())) {
                continue;
            }
            options.add(SwapOptionDTO.builder()
                    .id((long) (1000 + i))
                    .title(m.getRecipeTitle())
                    .description(m.getRecipeDescription())
                    .plannedPortion(m.getPlannedPortion())
                    .mealType(m.getMealType())
                    .calories(m.getCalories())
                    .protein(m.getProtein())
                    .carbs(m.getCarbs())
                    .fat(m.getFat())
                    .fiber(m.getFiber())
                    .ironMg(m.getIronMg())
                    .calciumMg(m.getCalciumMg())
                    .vitaminB12Mcg(m.getVitaminB12Mcg())
                    .costInr(m.getCostInr())
                    .suitableDosha(m.getSuitableDosha())
                    .keyIngredients(m.getKeyIngredients())
                    .whyRecommended(m.getWhyRecommended())
                    .ayurvedicProperties(m.getAyurvedicProperties())
                    .build());
        }
        return options;
    }

    public List<SwapOptionDTO> getSwapOptions(MealType mealType, String disease, DoshaType dosha, String dietaryPref) {
        return getSwapOptions(mealType, disease, dosha, dietaryPref, List.of(), null);
    }

    // --- Plan Lifecycle, Conversion & Helper Logic ---

    private void ensureLegacyPlanHasItems(MealPlan plan) {
        if (plan.getItems() != null && !plan.getItems().isEmpty()) {
            return;
        }
        int duration = (plan.getDurationDays() != null && plan.getDurationDays() > 0) ? Math.min(30, plan.getDurationDays()) : 7;
        plan.setDurationDays(duration);
        if (plan.getStatus() == null) plan.setStatus("ACTIVE");
        if (plan.getCycleNumber() == null) plan.setCycleNumber(1);
        if (plan.getItems() == null) plan.setItems(new ArrayList<>());

        User user = plan.getUser();
        UserProfile profile = (user != null) ? profileRepository.findByUserId(user.getId()).orElse(null) : null;
        DoshaAssessment latestAssessment = (user != null)
                ? doshaAssessmentRepository.findFirstByUserIdOrderByAssessedAtDesc(user.getId()).orElse(null)
                : null;
        DoshaType dosha = resolveEffectiveDosha(profile, latestAssessment);
        DoshaType secondaryDosha = (latestAssessment != null) ? latestAssessment.getSecondaryPrakriti() : null;
        String dietaryPref = plan.getDietaryPreference() != null ? plan.getDietaryPreference() : "Vegetarian";
        List<String> allergies = (plan.getAllergiesCsv() != null && !plan.getAllergiesCsv().isBlank())
                ? Arrays.asList(plan.getAllergiesCsv().split(",")) : List.of();
        List<String> includedMeals = List.of("EARLY_MORNING", "BREAKFAST", "LUNCH", "EVENING_SNACK", "DINNER");

        long seed = plan.getId() != null ? plan.getId() : 17L;
        Map<MealType, List<MealItemDTO>> slotSchedules = buildSlotSchedules(
                duration, plan.getTargetDisease(), plan.getSubCondition(), dosha, secondaryDosha,
                dietaryPref, includedMeals, allergies, false, seed);
        for (int day = 1; day <= duration; day++) {
            List<MealItemDTO> dayMeals = getScheduledDayMeals(slotSchedules, includedMeals, day, "Day " + day);
            for (MealItemDTO m : dayMeals) {
                plan.getItems().add(MealPlanItem.builder()
                        .mealPlan(plan)
                        .dayIndex(day)
                        .dayOfWeek("Day " + day)
                        .mealType(m.getMealType())
                        .recipeTitle(m.getRecipeTitle())
                        .recipeDescription(m.getRecipeDescription())
                        .plannedPortion(m.getPlannedPortion())
                        .itemCostInr(m.getCostInr())
                        .itemCalories(m.getCalories())
                        .protein(m.getProtein())
                        .carbs(m.getCarbs())
                        .fat(m.getFat())
                        .fiber(m.getFiber())
                        .ironMg(m.getIronMg())
                        .calciumMg(m.getCalciumMg())
                        .vitaminB12Mcg(m.getVitaminB12Mcg())
                        .vitaminDIu(m.getVitaminDIu())
                        .folateMcg(m.getFolateMcg())
                        .suitableDosha(m.getSuitableDosha())
                        .keyIngredientsCsv(m.getKeyIngredients() != null ? String.join(", ", m.getKeyIngredients()) : "")
                        .whyRecommended(m.getWhyRecommended())
                        .ayurvedicProperties(m.getAyurvedicProperties())
                        .consumptionStatus("NOT_TRACKED")
                        .build());
            }
        }
        recalculatePlanAveragesAndStatus(plan);
        mealPlanRepository.save(plan);
    }

    private void recalculatePlanAveragesAndStatus(MealPlan plan) {
        if (plan.getItems() == null || plan.getItems().isEmpty()) return;
        int duration = (plan.getDurationDays() != null && plan.getDurationDays() > 0) ? plan.getDurationDays() : 1;

        double calSum = 0.0;
        double costSum = 0.0;
        boolean anyPending = false;

        for (MealPlanItem item : plan.getItems()) {
            calSum += (item.getItemCalories() != null ? item.getItemCalories() : 0.0);
            costSum += (item.getItemCostInr() != null ? item.getItemCostInr() : 30.0);
            String st = item.getConsumptionStatus();
            if (st == null || "NOT_TRACKED".equalsIgnoreCase(st)) {
                anyPending = true;
            }
        }

        plan.setTotalDailyCalories(round1(calSum / duration));
        plan.setTotalDailyBudgetInr(round1(costSum / duration));

        if (!"ARCHIVED".equalsIgnoreCase(plan.getStatus())) {
            if (!anyPending) {
                plan.setStatus("COMPLETED");
                if (plan.getCompletedAt() == null) {
                    plan.setCompletedAt(LocalDateTime.now());
                }
            } else {
                plan.setStatus("ACTIVE");
                plan.setCompletedAt(null);
            }
        }
    }

    private boolean isConsumedStatus(String status) {
        if (status == null) return false;
        String u = status.toUpperCase();
        return "ATE_FULL_MEAL".equals(u) || "ATE_PARTIAL_MEAL".equals(u)
                || "ATE_DIFFERENT_FOOD".equals(u) || "CONSUMED".equals(u);
    }

    private boolean isSkippedStatus(String status) {
        if (status == null) return false;
        String u = status.toUpperCase();
        return "SKIPPED_MEAL".equals(u) || "SKIPPED".equals(u);
    }

    private PlanProgressDTO computePlanProgress(MealPlan plan) {
        int duration = (plan.getDurationDays() != null && plan.getDurationDays() > 0) ? plan.getDurationDays() : 7;
        List<MealPlanItem> items = plan.getItems() != null ? plan.getItems() : List.of();

        Map<Integer, List<MealPlanItem>> byDay = new LinkedHashMap<>();
        for (int d = 1; d <= duration; d++) {
            byDay.put(d, new ArrayList<>());
        }
        for (MealPlanItem item : items) {
            int d = (item.getDayIndex() != null && item.getDayIndex() >= 1 && item.getDayIndex() <= duration)
                    ? item.getDayIndex() : 1;
            byDay.computeIfAbsent(d, k -> new ArrayList<>()).add(item);
        }

        List<DayProgressDTO> dayList = new ArrayList<>();
        int completedDays = 0;
        int totalMeals = 0;
        int totalConsumed = 0;
        int totalSkipped = 0;
        int totalPending = 0;
        Integer firstIncompleteDay = null;

        for (int d = 1; d <= duration; d++) {
            List<MealPlanItem> dayItems = byDay.getOrDefault(d, List.of());
            int dConsumed = 0;
            int dSkipped = 0;
            int dPending = 0;
            double pCal = 0, pProt = 0, pCarb = 0, pFat = 0, pFib = 0;
            double cCal = 0, cProt = 0, cCarb = 0, cFat = 0, cFib = 0;

            for (MealPlanItem item : dayItems) {
                pCal += (item.getItemCalories() != null ? item.getItemCalories() : 0.0);
                pProt += (item.getProtein() != null ? item.getProtein() : 0.0);
                pCarb += (item.getCarbs() != null ? item.getCarbs() : 0.0);
                pFat += (item.getFat() != null ? item.getFat() : 0.0);
                pFib += (item.getFiber() != null ? item.getFiber() : 0.0);

                String st = item.getConsumptionStatus();
                if (isConsumedStatus(st)) {
                    dConsumed++;
                    cCal += (item.getActualCalories() != null ? item.getActualCalories() : (item.getItemCalories() != null ? item.getItemCalories() : 0.0));
                    cProt += (item.getActualProtein() != null ? item.getActualProtein() : (item.getProtein() != null ? item.getProtein() : 0.0));
                    cCarb += (item.getActualCarbs() != null ? item.getActualCarbs() : (item.getCarbs() != null ? item.getCarbs() : 0.0));
                    cFat += (item.getActualFat() != null ? item.getActualFat() : (item.getFat() != null ? item.getFat() : 0.0));
                    cFib += (item.getActualFiber() != null ? item.getActualFiber() : (item.getFiber() != null ? item.getFiber() : 0.0));
                } else if (isSkippedStatus(st)) {
                    dSkipped++;
                } else {
                    dPending++;
                }
            }

            boolean dayDone = !dayItems.isEmpty() && dPending == 0;
            if (dayDone) {
                completedDays++;
            } else if (firstIncompleteDay == null) {
                firstIncompleteDay = d;
            }

            totalMeals += dayItems.size();
            totalConsumed += dConsumed;
            totalSkipped += dSkipped;
            totalPending += dPending;

            dayList.add(DayProgressDTO.builder()
                    .dayIndex(d)
                    .dayLabel("Day " + d)
                    .status(dayDone ? "COMPLETED" : "UPCOMING")
                    .totalMeals(dayItems.size())
                    .mealsConsumed(dConsumed)
                    .mealsSkipped(dSkipped)
                    .mealsPending(dPending)
                    .plannedCalories(round1(pCal))
                    .plannedProtein(round1(pProt))
                    .plannedCarbs(round1(pCarb))
                    .plannedFat(round1(pFat))
                    .plannedFiber(round1(pFib))
                    .consumedCalories(round1(cCal))
                    .consumedProtein(round1(cProt))
                    .consumedCarbs(round1(cCarb))
                    .consumedFat(round1(cFat))
                    .consumedFiber(round1(cFib))
                    .build());
        }

        int activeDayIndex = (firstIncompleteDay != null) ? firstIncompleteDay : duration;
        for (DayProgressDTO dp : dayList) {
            if (!"COMPLETED".equals(dp.getStatus()) && dp.getDayIndex() == activeDayIndex) {
                dp.setStatus("ACTIVE");
            }
        }

        int denom = Math.max(1, totalMeals);
        double overallConsumedPct = Math.round((totalConsumed * 100.0 / denom) * 10.0) / 10.0;
        double trackedPct = Math.round(((totalConsumed + totalSkipped) * 100.0 / denom) * 10.0) / 10.0;

        return PlanProgressDTO.builder()
                .totalDays(duration)
                .completedDays(completedDays)
                .remainingDays(Math.max(0, duration - completedDays))
                .activeDayIndex(activeDayIndex)
                .totalMeals(totalMeals)
                .mealsConsumed(totalConsumed)
                .mealsSkipped(totalSkipped)
                .mealsPending(totalPending)
                .overallProgressPct(overallConsumedPct)
                .trackedCompletionPct(trackedPct)
                .planCompleted(completedDays == duration && totalMeals > 0)
                .days(dayList)
                .build();
    }

    private DietPlanResponse toPlanResponse(MealPlan plan, DietPlanGenerateRequest optionalRequest) {
        User user = plan.getUser();
        UserProfile profile = (user != null) ? profileRepository.findByUserId(user.getId()).orElse(null) : null;
        DoshaAssessment latestAssessment = (user != null)
                ? doshaAssessmentRepository.findFirstByUserIdOrderByAssessedAtDesc(user.getId()).orElse(null)
                : null;
        DoshaType resolvedDefaultDosha = resolveEffectiveDosha(profile, latestAssessment);
        DoshaType dosha = optionalRequest != null
                ? parseDosha(optionalRequest.getPrimaryDosha(), resolvedDefaultDosha)
                : resolvedDefaultDosha;

        int duration = (plan.getDurationDays() != null && plan.getDurationDays() > 0) ? plan.getDurationDays() : 7;
        String disease = plan.getTargetDisease() != null ? plan.getTargetDisease() : "General Digestive Health";
        String subCond = plan.getSubCondition();

        List<MealPlanItem> sortedItems = new ArrayList<>(plan.getItems() != null ? plan.getItems() : List.of());
        sortedItems.sort(Comparator
                .comparing((MealPlanItem i) -> i.getDayIndex() != null ? i.getDayIndex() : 1)
                .thenComparingInt(i -> CANONICAL_SLOT_ORDER.indexOf(i.getMealType())));

        double calSum = 0, protSum = 0, carbSum = 0, fatSum = 0, fibSum = 0;
        double ironSum = 0, calcSum = 0, b12Sum = 0, vitDSum = 0, folSum = 0, costSum = 0;

        List<MealItemDTO> mealDTOs = new ArrayList<>();
        for (MealPlanItem item : sortedItems) {
            calSum += (item.getItemCalories() != null ? item.getItemCalories() : 0.0);
            protSum += (item.getProtein() != null ? item.getProtein() : 0.0);
            carbSum += (item.getCarbs() != null ? item.getCarbs() : 0.0);
            fatSum += (item.getFat() != null ? item.getFat() : 0.0);
            fibSum += (item.getFiber() != null ? item.getFiber() : 0.0);
            ironSum += (item.getIronMg() != null ? item.getIronMg() : 0.0);
            calcSum += (item.getCalciumMg() != null ? item.getCalciumMg() : 0.0);
            b12Sum += (item.getVitaminB12Mcg() != null ? item.getVitaminB12Mcg() : 0.0);
            vitDSum += (item.getVitaminDIu() != null ? item.getVitaminDIu() : 0.0);
            folSum += (item.getFolateMcg() != null ? item.getFolateMcg() : 0.0);
            costSum += (item.getItemCostInr() != null ? item.getItemCostInr() : 30.0);

            List<String> ingredients = (item.getKeyIngredientsCsv() != null && !item.getKeyIngredientsCsv().isBlank())
                    ? Arrays.stream(item.getKeyIngredientsCsv().split(",")).map(String::trim).filter(s -> !s.isEmpty()).collect(Collectors.toList())
                    : List.of();

            mealDTOs.add(MealItemDTO.builder()
                    .id(item.getId())
                    .dayIndex(item.getDayIndex() != null ? item.getDayIndex() : 1)
                    .dayOfWeek(item.getDayOfWeek() != null ? item.getDayOfWeek() : ("Day " + (item.getDayIndex() != null ? item.getDayIndex() : 1)))
                    .mealType(item.getMealType())
                    .recipeTitle(item.getRecipeTitle())
                    .recipeDescription(item.getRecipeDescription())
                    .plannedPortion(item.getPlannedPortion())
                    .calories(item.getItemCalories())
                    .protein(item.getProtein())
                    .carbs(item.getCarbs())
                    .fat(item.getFat())
                    .fiber(item.getFiber())
                    .ironMg(item.getIronMg())
                    .calciumMg(item.getCalciumMg())
                    .vitaminB12Mcg(item.getVitaminB12Mcg())
                    .vitaminDIu(item.getVitaminDIu())
                    .folateMcg(item.getFolateMcg())
                    .costInr(item.getItemCostInr())
                    .suitableDosha(item.getSuitableDosha())
                    .keyIngredients(ingredients)
                    .whyRecommended(item.getWhyRecommended())
                    .ayurvedicProperties(item.getAyurvedicProperties())
                    .consumptionStatus(item.getConsumptionStatus() != null ? item.getConsumptionStatus() : "NOT_TRACKED")
                    .actualFoodTitle(item.getActualFoodTitle())
                    .actualFoodDescription(item.getActualFoodDescription())
                    .consumptionPercentage(item.getConsumptionPercentage())
                    .quantityConsumed(item.getQuantityConsumed())
                    .consumedAtTime(item.getConsumedAtTime())
                    .actualCalories(item.getActualCalories())
                    .actualProtein(item.getActualProtein())
                    .actualCarbs(item.getActualCarbs())
                    .actualFat(item.getActualFat())
                    .actualFiber(item.getActualFiber())
                    .statusUpdatedAt(item.getStatusUpdatedAt() != null ? item.getStatusUpdatedAt().toString() : null)
                    .build());
        }

        List<String> allergies = (plan.getAllergiesCsv() != null && !plan.getAllergiesCsv().isBlank())
                ? Arrays.stream(plan.getAllergiesCsv().split(",")).map(String::trim).filter(s -> !s.isEmpty()).collect(Collectors.toList())
                : List.of();

        DietPlanGenerateRequest safetyCtx = optionalRequest != null ? optionalRequest
                : DietPlanGenerateRequest.builder().targetDisease(disease).subCondition(subCond).allergies(allergies).build();

        PlanProgressDTO progress = computePlanProgress(plan);
        DoshaType fallbackSecondary = (latestAssessment != null) ? latestAssessment.getSecondaryPrakriti() : null;
        DoshaType secondaryDosha = optionalRequest != null
                ? parseDosha(optionalRequest.getSecondaryDosha(), fallbackSecondary)
                : fallbackSecondary;

        return DietPlanResponse.builder()
                .id(plan.getId())
                .planName(plan.getPlanName())
                .targetDisease(disease)
                .subCondition(subCond)
                .evidenceClassification("Level I / Grade A (ICMR-NIN 2024 & IFCT 2017)")
                .nutrientPriorities(getConditionNutrientPriorities(disease, subCond))
                .safetyAlerts(generateSafetyAlerts(disease, safetyCtx))
                .scientificReferences(getConditionScientificReferences(disease))
                .season(plan.getSeason() != null ? plan.getSeason() : "VASANTA")
                .womensHealthStage(plan.getWomensHealthStage() != null ? plan.getWomensHealthStage() : "NONE")
                .durationDays(duration)
                .dietaryPreference(plan.getDietaryPreference() != null ? plan.getDietaryPreference() : "Vegetarian")
                .cuisinePreference(plan.getCuisinePreference() != null ? plan.getCuisinePreference() : "Indian")
                .allergies(allergies)
                .targetCalories(plan.getTargetCalories() != null ? plan.getTargetCalories() : 1850.0)
                .status(plan.getStatus() != null ? plan.getStatus() : "ACTIVE")
                .cycleNumber(plan.getCycleNumber() != null ? plan.getCycleNumber() : 1)
                .completedAt(plan.getCompletedAt() != null ? plan.getCompletedAt().toString() : null)
                .totalDailyBudgetInr(round1(costSum / duration))
                .totalDailyCalories(round1(calSum / duration))
                .dailyAverageProtein(round1(protSum / duration))
                .dailyAverageCarbs(round1(carbSum / duration))
                .dailyAverageFat(round1(fatSum / duration))
                .dailyAverageFiber(round1(fibSum / duration))
                .dailyAverageIron(round1(ironSum / duration))
                .dailyAverageCalcium(round1(calcSum / duration))
                .dailyAverageB12(Math.round((b12Sum / duration) * 100.0) / 100.0)
                .dailyAverageVitD(round1(vitDSum / duration))
                .dailyAverageFolate(round1(folSum / duration))
                .ayurvedicNutritionScore(plan.getAyurvedicNutritionScore() != null ? plan.getAyurvedicNutritionScore() : 92)
                .meals(mealDTOs)
                .planProgress(progress)
                .dietaryTips(getClinicalAndAyurvedicTips(disease, dosha, secondaryDosha, allergies))
                .foodsToLimit(getFoodsToLimit(disease, dosha, secondaryDosha, allergies))
                .ayurvedicConsiderations(buildAyurvedicConsiderations(dosha, secondaryDosha, disease, allergies))
                .createdAt(plan.getCreatedAt() != null ? plan.getCreatedAt().format(DateTimeFormatter.ISO_LOCAL_DATE) : "")
                .build();
    }

    private double round1(double val) {
        return Math.round(val * 10.0) / 10.0;
    }

    // --- Private Helper Generation Logic ---

    private double calculateTargetCalories(UserProfile profile, String disease) {
        double baseline = 1850.0;
        if (profile != null && profile.getWeightKg() != null && profile.getHeightCm() != null && profile.getAge() != null) {
            double w = profile.getWeightKg();
            double h = profile.getHeightCm();
            int age = profile.getAge();
            boolean isMale = "MALE".equalsIgnoreCase(profile.getGender());

            double bmr = (10.0 * w) + (6.25 * h) - (5.0 * age) + (isMale ? 5.0 : -161.0);
            double activityMult = 1.375;
            if (profile.getActivityLevel() != null) {
                String act = profile.getActivityLevel().toLowerCase();
                if (act.contains("sedentary")) activityMult = 1.2;
                else if (act.contains("moderate")) activityMult = 1.55;
                else if (act.contains("very") || act.contains("active")) activityMult = 1.725;
            }
            baseline = Math.round(bmr * activityMult);
        }

        if (disease != null && disease.toLowerCase().contains("obesity")) {
            baseline -= 300.0;
        } else if (disease != null && disease.toLowerCase().contains("diabet")) {
            baseline = Math.min(baseline, 1800.0);
        }
        return Math.max(1300.0, Math.min(2600.0, baseline));
    }

    private List<String> extractDoshaComponents(DoshaType dosha) {
        if (dosha == null || dosha == DoshaType.TRIDOSHA) return List.of();
        return switch (dosha) {
            case VATA -> List.of("VATA");
            case PITTA -> List.of("PITTA");
            case KAPHA -> List.of("KAPHA");
            case VATA_PITTA -> List.of("VATA", "PITTA");
            case PITTA_KAPHA -> List.of("PITTA", "KAPHA");
            case VATA_KAPHA -> List.of("VATA", "KAPHA");
            default -> List.of();
        };
    }

    private Set<String> collectUserDoshas(DoshaType primary, DoshaType secondary) {
        Set<String> set = new LinkedHashSet<>();
        set.addAll(extractDoshaComponents(primary));
        if (secondary != null && secondary != DoshaType.TRIDOSHA && secondary != primary) {
            set.addAll(extractDoshaComponents(secondary));
        }
        return set;
    }

    private boolean isStrictDoshaMatch(MealItemDTO item, DoshaType primary, DoshaType secondary) {
        Set<String> allowed = collectUserDoshas(primary, secondary);
        if (allowed.isEmpty()) return true;

        String itemDosha = item.getSuitableDosha() != null ? item.getSuitableDosha().trim().toUpperCase() : "TRIDOSHA";
        if ("TRIDOSHA".equals(itemDosha)) {
            return true;
        }
        for (String part : itemDosha.split("[_\\-/\\s]+")) {
            if (!part.isEmpty() && allowed.contains(part)) {
                return true;
            }
        }
        return false;
    }

    private int doshaTierRank(MealItemDTO item, DoshaType primary, DoshaType secondary) {
        String itemDosha = item.getSuitableDosha() != null ? item.getSuitableDosha().trim().toUpperCase() : "TRIDOSHA";
        List<String> primaryParts = extractDoshaComponents(primary);
        if (!primaryParts.isEmpty() && itemDosha.contains(primaryParts.get(0))) {
            return 1; // Primary Dosha match
        }
        if (secondary != null && secondary != DoshaType.TRIDOSHA && secondary != primary) {
            List<String> secParts = extractDoshaComponents(secondary);
            if (!secParts.isEmpty() && itemDosha.contains(secParts.get(0))) {
                return 2; // Secondary Dosha match
            }
        }
        return 3; // Tridosha balancer
    }

    private String itemSearchText(MealItemDTO item) {
        return ((item.getRecipeTitle() != null ? item.getRecipeTitle() : "") + " "
                + (item.getRecipeDescription() != null ? item.getRecipeDescription() : "") + " "
                + (item.getKeyIngredients() != null ? String.join(" ", item.getKeyIngredients()) : "")).toLowerCase();
    }

    private boolean isMeatFishDish(String hay) {
        return hay.contains("chicken") || hay.contains("fish") || hay.contains("salmon") || hay.contains("mutton");
    }

    private boolean isEggDish(String hay) {
        return hay.contains("egg");
    }

    private int dietaryAffinityRank(MealItemDTO item, String prefLower) {
        if (prefLower == null) return 0;
        String hay = itemSearchText(item);
        if (prefLower.contains("non")) {
            if (isMeatFishDish(hay)) return 2;
            if (isEggDish(hay)) return 1;
        } else if (prefLower.contains("egg")) {
            if (isEggDish(hay)) return 2;
        }
        return 0;
    }

    private Map<MealType, List<MealItemDTO>> buildSlotSchedules(int duration, String disease, String subCondition,
                                                                 DoshaType dosha, DoshaType secondaryDosha, String dietaryPref,
                                                                 List<String> includedMeals, List<String> allergies,
                                                                 boolean hasKidneyDisease, long seed) {
        String prefLower = dietaryPref != null ? dietaryPref.toLowerCase() : "vegetarian";
        Map<MealType, List<MealItemDTO>> schedules = new EnumMap<>(MealType.class);
        for (MealType slot : CANONICAL_SLOT_ORDER) {
            if (!includedMeals.contains(slot.name())) continue;
            List<MealItemDTO> pool = getFilteredMealPool(
                    slot, disease, subCondition, dosha, secondaryDosha, dietaryPref, allergies, hasKidneyDisease);
            if (pool.isEmpty()) {
                pool = getMealPoolForSlot(slot);
            }

            List<MealItemDTO> schedule = new ArrayList<>(duration);
            String lastPickedTitle = null;
            int cycleIdx = 0;
            while (schedule.size() < duration) {
                List<MealItemDTO> primaryTier = new ArrayList<>();
                List<MealItemDTO> secondaryTier = new ArrayList<>();
                List<MealItemDTO> tridoshaTier = new ArrayList<>();
                for (MealItemDTO candidate : pool) {
                    int rank = doshaTierRank(candidate, dosha, secondaryDosha);
                    if (rank == 1) primaryTier.add(candidate);
                    else if (rank == 2) secondaryTier.add(candidate);
                    else tridoshaTier.add(candidate);
                }
                Collections.shuffle(primaryTier, new Random(seed + (long) cycleIdx * 1009L + (long) slot.ordinal() * 131L));
                Collections.shuffle(secondaryTier, new Random(seed + (long) cycleIdx * 1009L + (long) slot.ordinal() * 131L + 29L));
                Collections.shuffle(tridoshaTier, new Random(seed + (long) cycleIdx * 1009L + (long) slot.ordinal() * 131L + 53L));

                if (cycleIdx == 0 && (prefLower.contains("egg") || prefLower.contains("non"))) {
                    Comparator<MealItemDTO> boost = (a, b) -> Integer.compare(
                            dietaryAffinityRank(b, prefLower), dietaryAffinityRank(a, prefLower));
                    primaryTier.sort(boost);
                    secondaryTier.sort(boost);
                    tridoshaTier.sort(boost);
                }

                List<MealItemDTO> cycleDeck = new ArrayList<>(pool.size());
                cycleDeck.addAll(primaryTier);
                cycleDeck.addAll(secondaryTier);
                cycleDeck.addAll(tridoshaTier);

                if (cycleIdx == 0 && (prefLower.contains("egg") || prefLower.contains("non"))
                        && !tridoshaTier.isEmpty() && dietaryAffinityRank(tridoshaTier.get(0), prefLower) > 0
                        && (cycleDeck.isEmpty() || dietaryAffinityRank(cycleDeck.get(0), prefLower) == 0)) {
                    // Ensure Eggetarian/Non-Veg protein dish is visibly surfaced when primaryTier has none
                    MealItemDTO proteinPick = tridoshaTier.get(0);
                    cycleDeck.remove(proteinPick);
                    cycleDeck.add(0, proteinPick);
                }

                // Ensure no consecutive-day repeat across cycle boundaries
                if (lastPickedTitle != null && cycleDeck.size() > 1
                        && lastPickedTitle.equalsIgnoreCase(cycleDeck.get(0).getRecipeTitle())) {
                    Collections.swap(cycleDeck, 0, 1);
                }
                for (MealItemDTO candidate : cycleDeck) {
                    if (schedule.size() >= duration) break;
                    schedule.add(candidate);
                    lastPickedTitle = candidate.getRecipeTitle();
                }
                cycleIdx++;
            }
            schedules.put(slot, schedule);
        }
        return schedules;
    }

    private List<MealItemDTO> getScheduledDayMeals(Map<MealType, List<MealItemDTO>> slotSchedules,
                                                   List<String> includedMeals, int dayIndex, String dayLabel) {
        List<MealItemDTO> dayMeals = new ArrayList<>();
        int idx = Math.max(0, dayIndex - 1);
        for (MealType slot : CANONICAL_SLOT_ORDER) {
            if (!includedMeals.contains(slot.name())) continue;
            List<MealItemDTO> schedule = slotSchedules.get(slot);
            if (schedule == null || schedule.isEmpty()) continue;
            MealItemDTO template = schedule.get(idx % schedule.size());
            dayMeals.add(MealItemDTO.builder()
                    .id((long) (dayIndex * 100 + slot.ordinal()))
                    .dayIndex(dayIndex)
                    .dayOfWeek(dayLabel)
                    .mealType(slot)
                    .recipeTitle(template.getRecipeTitle())
                    .recipeDescription(template.getRecipeDescription())
                    .plannedPortion(template.getPlannedPortion())
                    .calories(template.getCalories())
                    .protein(template.getProtein())
                    .carbs(template.getCarbs())
                    .fat(template.getFat())
                    .fiber(template.getFiber())
                    .ironMg(template.getIronMg())
                    .calciumMg(template.getCalciumMg())
                    .vitaminB12Mcg(template.getVitaminB12Mcg())
                    .vitaminDIu(template.getVitaminDIu())
                    .folateMcg(template.getFolateMcg())
                    .costInr(template.getCostInr())
                    .suitableDosha(template.getSuitableDosha())
                    .keyIngredients(template.getKeyIngredients())
                    .whyRecommended(template.getWhyRecommended())
                    .ayurvedicProperties(template.getAyurvedicProperties())
                    .consumptionStatus("NOT_TRACKED")
                    .build());
        }
        return dayMeals;
    }

    private boolean isDuplicateDishFamily(List<MealItemDTO> rawPool, String candidateTitle) {
        if (candidateTitle == null) return false;
        String lower = candidateTitle.toLowerCase();
        for (MealItemDTO existing : rawPool) {
            String ex = existing.getRecipeTitle() != null ? existing.getRecipeTitle().toLowerCase() : "";
            if (ex.equals(lower)) return true;
            if (lower.contains("moong dal khichdi") && ex.contains("moong dal khichdi")) return true;
            if (lower.contains("ragi") && lower.contains("porridge") && ex.contains("ragi") && ex.contains("porridge")) return true;
            if (lower.contains("ccf") && ex.contains("ccf")) return true;
        }
        return false;
    }

    private List<MealItemDTO> getFilteredMealPool(MealType slot, String disease, String subCondition,
                                                  DoshaType dosha, DoshaType secondaryDosha,
                                                  String dietaryPref, List<String> allergies,
                                                  boolean hasKidneyDisease) {
        List<MealItemDTO> rawPool = new ArrayList<>(getMealPoolForSlot(slot));

        // Merge recipes from database RecipeRepository for this slot (when matching)
        try {
            List<Recipe> dbRecipes = recipeRepository.findAll();
            for (Recipe r : dbRecipes) {
                MealType mappedSlot = (r.getMealType() == MealType.MID_MORNING) ? MealType.EARLY_MORNING : r.getMealType();
                if (mappedSlot == slot && !isDuplicateDishFamily(rawPool, r.getTitle())) {
                    rawPool.add(MealItemDTO.builder()
                            .mealType(slot)
                            .recipeTitle(r.getTitle())
                            .recipeDescription(r.getDescription())
                            .plannedPortion("1 standard serving")
                            .calories(r.getCalories() != null ? r.getCalories() : 220.0)
                            .protein(r.getProteinGrams() != null ? r.getProteinGrams() : 8.0)
                            .carbs(r.getCarbsGrams() != null ? r.getCarbsGrams() : 32.0)
                            .fat(r.getFatGrams() != null ? r.getFatGrams() : 4.0)
                            .fiber(5.0)
                            .ironMg(r.getIronMg() != null ? r.getIronMg() : 2.5)
                            .calciumMg(45.0).vitaminB12Mcg(0.0).vitaminDIu(0.0).folateMcg(25.0)
                            .costInr(r.getCostPerServingInr() != null ? r.getCostPerServingInr() : 30.0)
                            .suitableDosha(r.getSuitableDosha() != null ? r.getSuitableDosha().name() : "TRIDOSHA")
                            .keyIngredients(List.of("Traditional Ayurvedic Ingredients"))
                            .whyRecommended("Database therapeutic recipe curated for " + (r.getSuitableDiseaseConditions() != null ? r.getSuitableDiseaseConditions() : "balanced Agni") + ".")
                            .ayurvedicProperties("Dosha: " + (r.getSuitableDosha() != null ? r.getSuitableDosha().name() : "TRIDOSHA"))
                            .build());
                }
            }
        } catch (Exception ignored) {
            // Safe fallback if repository unavailable in test context
        }

        String pref = dietaryPref != null ? dietaryPref.toLowerCase() : "vegetarian";
        String dis = disease != null ? disease.toLowerCase() : "";
        String sub = subCondition != null ? subCondition.toLowerCase() : "";
        List<String> cleanAllergies = allergies != null
                ? allergies.stream().map(a -> a.trim().toLowerCase()).filter(a -> !a.isEmpty() && !a.equals("none")).collect(Collectors.toList())
                : List.of();

        List<MealItemDTO> filtered = new ArrayList<>();
        for (MealItemDTO item : rawPool) {
            String hay = ((item.getRecipeTitle() != null ? item.getRecipeTitle() : "") + " "
                    + (item.getRecipeDescription() != null ? item.getRecipeDescription() : "") + " "
                    + (item.getKeyIngredients() != null ? String.join(" ", item.getKeyIngredients()) : "")).toLowerCase();

            // 1. Dietary preference filter
            boolean hasMeatFish = hay.contains("chicken") || hay.contains("fish") || hay.contains("salmon") || hay.contains("mutton");
            boolean hasEgg = hay.contains("egg");
            boolean hasDairy = hay.contains("milk") || hay.contains("curd") || hay.contains("dahi") || hay.contains("paneer")
                    || hay.contains("ghee") || hay.contains("takra") || hay.contains("buttermilk") || hay.contains("yogurt");

            if (pref.contains("vegan") && (hasMeatFish || hasEgg || hasDairy)) continue;
            if (pref.equals("vegetarian") && (hasMeatFish || hasEgg)) continue;
            if (pref.contains("eggetarian") && hasMeatFish) continue;

            // 2. Allergies filter
            boolean allergyConflict = false;
            for (String al : cleanAllergies) {
                if (al.contains("dairy") && hasDairy) { allergyConflict = true; break; }
                if (al.contains("gluten") && (hay.contains("wheat") || hay.contains("phulka") || hay.contains("roti")
                        || hay.contains("chapati") || hay.contains("dalia") || hay.contains("barley") || hay.contains("jav"))) {
                    if (!hay.contains("jowar") && !hay.contains("bajra") && !hay.contains("ragi")) {
                        allergyConflict = true; break;
                    }
                }
                if (al.contains("peanut") && (hay.contains("peanut") || hay.contains("groundnut"))) { allergyConflict = true; break; }
                if ((al.contains("tree nut") || al.contains("nuts")) && (hay.contains("almond") || hay.contains("walnut") || hay.contains("cashew"))) { allergyConflict = true; break; }
                if (al.contains("soy") && (hay.contains("soy") || hay.contains("tofu"))) { allergyConflict = true; break; }
                if (al.contains("egg") && hasEgg) { allergyConflict = true; break; }
                if (al.contains("nightshade") && (hay.contains("tomato") || hay.contains("potato") || hay.contains("brinjal") || hay.contains("chili"))) { allergyConflict = true; break; }
                if (hay.contains(al)) { allergyConflict = true; break; }
            }
            if (allergyConflict) continue;

            // 3. Clinical safety exclusions
            if (hasKidneyDisease && (hay.contains("coconut water") || hay.contains("spinach") || hay.contains("palak"))) continue;
            if (dis.contains("diabet") && (hay.contains("jaggery") || hay.contains("sweetened") || hay.contains("honey"))) continue;
            if (dis.contains("thyroid") && sub.contains("hyper") && (hay.contains("kelp") || hay.contains("seaweed"))) continue;

            filtered.add(item);
        }

        if (filtered.isEmpty()) {
            filtered = rawPool;
        }

        // Strict Dosha alignment filter: only keep dishes that pacify/harmonize the user's Prakriti
        if (dosha != null && dosha != DoshaType.TRIDOSHA) {
            List<MealItemDTO> doshaAligned = filtered.stream()
                    .filter(item -> isStrictDoshaMatch(item, dosha, secondaryDosha))
                    .collect(Collectors.toList());
            if (!doshaAligned.isEmpty()) {
                filtered = doshaAligned;
            }
        }

        // Score by Primary Dosha + Secondary Dosha + Disease affinity
        filtered.sort((a, b) -> Integer.compare(
                scoreCandidate(b, dosha, secondaryDosha, dis),
                scoreCandidate(a, dosha, secondaryDosha, dis)));
        return filtered;
    }

    private int scoreCandidate(MealItemDTO item, DoshaType primaryDosha, DoshaType secondaryDosha, String diseaseLower) {
        int score = 0;
        int rank = doshaTierRank(item, primaryDosha, secondaryDosha);
        if (rank == 1) score += 8;
        else if (rank == 2) score += 5;
        else score += 3;

        String rationale = (item.getWhyRecommended() != null ? item.getWhyRecommended() : "").toLowerCase();
        if (!diseaseLower.isEmpty()) {
            if (diseaseLower.contains("diabet") && (rationale.contains("glucose") || rationale.contains("glycemic") || rationale.contains("insulin"))) score += 3;
            if (diseaseLower.contains("gerd") && (rationale.contains("acidity") || rationale.contains("pitta") || rationale.contains("esophageal") || rationale.contains("cooling"))) score += 3;
            if (diseaseLower.contains("hypertens") && (rationale.contains("sodium") || rationale.contains("pressure") || rationale.contains("potassium") || rationale.contains("cardiac"))) score += 3;
            if (diseaseLower.contains("anemia") && (rationale.contains("iron") || rationale.contains("blood") || rationale.contains("rakta") || rationale.contains("vitamin c"))) score += 3;
            if (diseaseLower.contains("pcos") && (rationale.contains("insulin") || rationale.contains("hormone") || rationale.contains("inflammation"))) score += 3;
            if (diseaseLower.contains("obesity") && (rationale.contains("kapha") || rationale.contains("lekhana") || rationale.contains("satiety"))) score += 3;
            if (diseaseLower.contains("cholesterol") && (rationale.contains("lipid") || rationale.contains("soluble fiber"))) score += 3;
            if (diseaseLower.contains("thyroid") && (rationale.contains("thyroid") || rationale.contains("endocrine") || rationale.contains("metabolic"))) score += 3;
        }
        return score;
    }

    private List<MealItemDTO> getMealPoolForSlot(MealType slot) {
        List<MealItemDTO> list = new ArrayList<>();

        if (slot == MealType.EARLY_MORNING || slot == MealType.MID_MORNING) {
            list.add(MealItemDTO.builder()
                    .mealType(slot)
                    .recipeTitle("Soaked Methi (Fenugreek) Seeds & Warm Water")
                    .recipeDescription("1 tsp overnight-soaked fenugreek seeds chewed slowly with warm copper-charged water.")
                    .plannedPortion("1 tsp soaked seeds + 1 glass warm water (250 ml)")
                    .calories(45.0).protein(2.5).carbs(6.0).fat(0.8).fiber(3.5).ironMg(1.6).calciumMg(32.0).vitaminB12Mcg(0.0).vitaminDIu(0.0).folateMcg(12.0).costInr(10.0)
                    .suitableDosha("KAPHA").keyIngredients(List.of("Methi Seeds", "Lukewarm Water"))
                    .whyRecommended("Soluble galactomannan fiber improves morning insulin sensitivity and gently cleanses Kapha channels.")
                    .ayurvedicProperties("Rasa: Tikta (Bitter) | Virya: Ushna | Vipaka: Katu | Dosha: Kapha-Vata Pacifying")
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(slot)
                    .recipeTitle("Soaked Black Raisins (Munakka) & 4 Peeled Almonds")
                    .recipeDescription("Overnight soaked seeded black raisins paired with blanched peeled almonds.")
                    .plannedPortion("6 black raisins + 4 peeled almonds (25g)")
                    .calories(95.0).protein(2.8).carbs(18.0).fat(2.5).fiber(2.4).ironMg(2.1).calciumMg(38.0).vitaminB12Mcg(0.0).vitaminDIu(0.0).folateMcg(8.0).costInr(18.0)
                    .suitableDosha("PITTA").keyIngredients(List.of("Black Raisins (Draksha)", "Almonds (Vatama)"))
                    .whyRecommended("Classical Draksha rasayana cools gastric acidity, supports iron levels, and calms morning Pitta.")
                    .ayurvedicProperties("Rasa: Madhura (Sweet) | Virya: Shita (Cooling) | Vipaka: Madhura | Dosha: Pitta-Vata Pacifying")
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(slot)
                    .recipeTitle("Fresh Amla (Indian Gooseberry) & Mint Detox Infusion")
                    .recipeDescription("Freshly crushed Amla juice diluted with warm water, mint leaves, and roasted cumin.")
                    .plannedPortion("1 fresh amla juice in 200 ml warm water")
                    .calories(35.0).protein(0.6).carbs(7.5).fat(0.2).fiber(3.2).ironMg(1.2).calciumMg(24.0).vitaminB12Mcg(0.0).vitaminDIu(0.0).folateMcg(14.0).costInr(12.0)
                    .suitableDosha("TRIDOSHA").keyIngredients(List.of("Fresh Amalaki", "Pudina", "Roasted Jeera", "Warm Water"))
                    .whyRecommended("Rich in stable Vitamin C to boost iron assimilation, metabolic vitality, and glycemic control.")
                    .ayurvedicProperties("Rasa: Pancharasa | Virya: Shita | Vipaka: Madhura | Dosha: Supreme Tridosha Balancer")
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(slot)
                    .recipeTitle("Tender Coconut Water with Soaked Sabja (Sweet Basil) Seeds")
                    .recipeDescription("Pure natural tender coconut water stirred with bloomed cooling sweet basil seeds.")
                    .plannedPortion("1 glass (250 ml) + 1 tsp sabja seeds")
                    .calories(65.0).protein(1.2).carbs(12.0).fat(0.4).fiber(3.0).ironMg(0.8).calciumMg(42.0).vitaminB12Mcg(0.0).vitaminDIu(0.0).folateMcg(6.0).costInr(35.0)
                    .suitableDosha("PITTA").keyIngredients(List.of("Tender Coconut Water", "Sabja Seeds"))
                    .whyRecommended("Quenches Pitta acidity, lowers blood pressure naturally with cellular potassium, and hydrates tissues.")
                    .ayurvedicProperties("Rasa: Madhura | Virya: Shita (Cooling) | Vipaka: Madhura | Dosha: Pitta-Vata Pacifying")
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(slot)
                    .recipeTitle("Jeera-Ajwain Digestive Warm Elixir with 2 Soaked Walnuts")
                    .recipeDescription("Warm carminative infusion of toasted cumin and carom seeds paired with omega-3 walnuts.")
                    .plannedPortion("1 cup herbal water (200 ml) + 2 walnut halves")
                    .calories(75.0).protein(1.8).carbs(4.5).fat(5.8).fiber(1.6).ironMg(1.1).calciumMg(22.0).vitaminB12Mcg(0.0).vitaminDIu(0.0).folateMcg(15.0).costInr(20.0)
                    .suitableDosha("VATA").keyIngredients(List.of("Cumin Seeds", "Ajwain", "Walnuts"))
                    .whyRecommended("Enkindles Agni gently while walnuts deliver plant omega-3 fats for hormone and thyroid health.")
                    .ayurvedicProperties("Rasa: Katu | Virya: Ushna | Vipaka: Katu | Dosha: Vata-Kapha Pacifying")
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(slot)
                    .recipeTitle("Pomegranate (Dadima) Pearls with Roasted Cumin")
                    .recipeDescription("Ruby pomegranate arils lightly dusted with freshly toasted cumin powder.")
                    .plannedPortion("1 small bowl (100g)")
                    .calories(80.0).protein(1.5).carbs(18.5).fat(0.8).fiber(3.8).ironMg(0.9).calciumMg(15.0).vitaminB12Mcg(0.0).vitaminDIu(0.0).folateMcg(28.0).costInr(25.0)
                    .suitableDosha("TRIDOSHA").keyIngredients(List.of("Pomegranate", "Roasted Jeera"))
                    .whyRecommended("Supports Rakta Dhatu (blood), tones esophageal lining, and protects cardiac vascular elasticity.")
                    .ayurvedicProperties("Rasa: Kashaya/Madhura | Virya: Shita | Vipaka: Madhura | Dosha: Tridoshic")
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(slot)
                    .recipeTitle("Tulsi-Ginger Morning Herbal Infusion with Pumpkin Seeds")
                    .recipeDescription("Fresh holy basil and crushed ginger steeped in hot water with zinc-rich raw pumpkin seeds.")
                    .plannedPortion("1 cup tea + 1 tbsp pumpkin seeds (15g)")
                    .calories(85.0).protein(4.2).carbs(3.5).fat(6.5).fiber(1.4).ironMg(1.5).calciumMg(20.0).vitaminB12Mcg(0.0).vitaminDIu(0.0).folateMcg(10.0).costInr(22.0)
                    .suitableDosha("KAPHA").keyIngredients(List.of("Tulsi Leaves", "Ginger", "Pumpkin Seeds"))
                    .whyRecommended("Supplies thyroid-supporting zinc and selenium while reducing morning metabolic sluggishness.")
                    .ayurvedicProperties("Rasa: Katu/Tikta | Virya: Ushna | Vipaka: Katu | Dosha: Kapha-Vata Pacifying")
                    .build());
        } else if (slot == MealType.BREAKFAST) {
            list.add(MealItemDTO.builder()
                    .mealType(MealType.BREAKFAST)
                    .recipeTitle("Steamed Barley (Jav) Vegetable Upma")
                    .recipeDescription("Roasted pearled barley cooked with diced seasonal gourds, curry leaves, and fresh ginger.")
                    .plannedPortion("1 medium bowl (200g)")
                    .calories(245.0).protein(8.5).carbs(44.0).fat(3.5).fiber(9.2).ironMg(3.4).calciumMg(45.0).vitaminB12Mcg(0.0).vitaminDIu(0.0).folateMcg(35.0).costInr(28.0)
                    .suitableDosha("TRIDOSHA").keyIngredients(List.of("Barley (Jav)", "Bottle Gourd", "Curry Leaves", "Ginger", "Rock Salt"))
                    .whyRecommended("Low glycemic index and high beta-glucan soluble fiber support steady blood glucose and lipid balance.")
                    .ayurvedicProperties("Rasa: Kashaya (Astringent) | Virya: Shita (Cooling) | Vipaka: Katu | Dosha: Pitta-Kapha Pacifying")
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.BREAKFAST)
                    .recipeTitle("Calcium-Rich Warm Ragi (Finger Millet) Porridge")
                    .recipeDescription("Freshly ground finger millet cooked gently in water/plant milk with cardamom and soaked almonds.")
                    .plannedPortion("1 warm bowl (220g)")
                    .calories(260.0).protein(7.2).carbs(48.0).fat(4.0).fiber(7.5).ironMg(4.8).calciumMg(340.0).vitaminB12Mcg(0.2).vitaminDIu(15.0).folateMcg(22.0).costInr(25.0)
                    .suitableDosha("VATA").keyIngredients(List.of("Ragi Flour", "Soaked Almonds", "Green Cardamom"))
                    .whyRecommended("Rich in natural calcium and iron to nourish bones and blood without heavy Kapha dampness.")
                    .ayurvedicProperties("Rasa: Madhura/Kashaya | Virya: Shita | Vipaka: Madhura | Dosha: Vata-Pitta Balancing")
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.BREAKFAST)
                    .recipeTitle("Yellow Moong Dal & Spinach Cheela with Mint Chutney")
                    .recipeDescription("Savory golden crepes made from soaked yellow moong batter folded with chopped palak and cumin.")
                    .plannedPortion("2 medium cheelas (140g) + 2 tbsp mint chutney")
                    .calories(280.0).protein(14.5).carbs(36.0).fat(5.2).fiber(6.8).ironMg(4.1).calciumMg(85.0).vitaminB12Mcg(0.0).vitaminDIu(0.0).folateMcg(98.0).costInr(32.0)
                    .suitableDosha("TRIDOSHA").keyIngredients(List.of("Yellow Moong Dal", "Fresh Spinach", "Jeera", "Fresh Mint"))
                    .whyRecommended("High plant protein stabilizes blood glucose and provides folate and non-heme iron gently.")
                    .ayurvedicProperties("Rasa: Tikta/Kashaya | Virya: Shita | Vipaka: Madhura | Dosha: Tridoshic")
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.BREAKFAST)
                    .recipeTitle("Steamed Methi & Oats Idli with Vegetable Sambar")
                    .recipeDescription("Soft steamed cakes of roasted oats and fresh fenugreek leaves served with mild turmeric lentil sambar.")
                    .plannedPortion("3 steamed idlis + 1 katori sambar (150 ml)")
                    .calories(250.0).protein(9.8).carbs(42.0).fat(3.8).fiber(8.4).ironMg(3.8).calciumMg(72.0).vitaminB12Mcg(0.0).vitaminDIu(0.0).folateMcg(48.0).costInr(30.0)
                    .suitableDosha("KAPHA").keyIngredients(List.of("Rolled Oats", "Methi Leaves", "Tur Dal", "Bottle Gourd", "Turmeric"))
                    .whyRecommended("Methika (fenugreek) improves insulin sensitivity while soluble oat fiber lowers LDL cholesterol.")
                    .ayurvedicProperties("Rasa: Tikta (Bitter) | Virya: Ushna (Warm) | Vipaka: Katu | Dosha: Kapha-Vata Pacifying")
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.BREAKFAST)
                    .recipeTitle("Red Rice Poha with Steamed Peas & Curry Leaves")
                    .recipeDescription("Flattened red rice tempered with mustard seeds, cumin, green peas, and fresh coriander in light cold-pressed oil.")
                    .plannedPortion("1 generous bowl (200g)")
                    .calories(240.0).protein(6.2).carbs(46.0).fat(3.4).fiber(5.8).ironMg(3.1).calciumMg(38.0).vitaminB12Mcg(0.0).vitaminDIu(0.0).folateMcg(34.0).costInr(24.0)
                    .suitableDosha("PITTA").keyIngredients(List.of("Red Rice Flakes", "Green Peas", "Curry Leaves", "Cumin", "Coriander"))
                    .whyRecommended("Naturally gluten-free, dairy-free, and nut-free morning grain that supports steady energy without aggravating Pitta.")
                    .ayurvedicProperties("Rasa: Madhura/Kashaya | Virya: Shita | Vipaka: Madhura | Dosha: Pitta-Vata Balancing")
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.BREAKFAST)
                    .recipeTitle("Besan & Bottle Gourd (Lauki) Missi Roti with Coriander Dip")
                    .recipeDescription("Protein-rich chickpea flour flatbread blended with grated cooling bottle gourd and carom seeds.")
                    .plannedPortion("2 medium missi rotis (130g) + green chutney")
                    .calories(270.0).protein(12.2).carbs(38.0).fat(6.0).fiber(7.9).ironMg(3.9).calciumMg(68.0).vitaminB12Mcg(0.0).vitaminDIu(0.0).folateMcg(85.0).costInr(28.0)
                    .suitableDosha("PITTA").keyIngredients(List.of("Besan (Chickpea Flour)", "Bottle Gourd", "Ajwain", "Coriander"))
                    .whyRecommended("Low glycemic legume-gourd combo cools Pitta acidity and delivers sustained morning satiety.")
                    .ayurvedicProperties("Rasa: Kashaya/Madhura | Virya: Shita | Vipaka: Madhura | Dosha: Pitta-Kapha Pacifying")
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.BREAKFAST)
                    .recipeTitle("Vegetable Quinoa & Sprouted Moong Poha")
                    .recipeDescription("Lightly toasted quinoa and flattened rice flakes tossed with steamed moong sprouts, curry leaves, and lemon.")
                    .plannedPortion("1 generous bowl (200g)")
                    .calories(265.0).protein(11.0).carbs(43.0).fat(4.5).fiber(6.5).ironMg(4.2).calciumMg(52.0).vitaminB12Mcg(0.0).vitaminDIu(0.0).folateMcg(72.0).costInr(38.0)
                    .suitableDosha("TRIDOSHA").keyIngredients(List.of("Quinoa", "Sprouted Moong", "Curry Leaves", "Lemon", "Turmeric"))
                    .whyRecommended("Gluten-free complete amino acid profile paired with Vitamin C rich lemon boosts iron absorption.")
                    .ayurvedicProperties("Rasa: Madhura/Amla | Virya: Shita | Vipaka: Madhura | Dosha: Tridoshic")
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.BREAKFAST)
                    .recipeTitle("Warm Broken Wheat (Dalia) & Carrot Porridge")
                    .recipeDescription("Coarse whole wheat cracked grains simmered with grated carrots, cumin, and mild spices.")
                    .plannedPortion("1 warm bowl (220g)")
                    .calories(240.0).protein(8.0).carbs(45.0).fat(3.0).fiber(7.8).ironMg(3.0).calciumMg(40.0).vitaminB12Mcg(0.0).vitaminDIu(0.0).folateMcg(34.0).costInr(22.0)
                    .suitableDosha("VATA").keyIngredients(List.of("Whole Wheat Dalia", "Carrot", "Jeera", "Ginger"))
                    .whyRecommended("Soothing warm fiber pacifies gastric irritation and prevents sluggish morning digestion.")
                    .ayurvedicProperties("Rasa: Madhura | Virya: Shita | Vipaka: Madhura | Dosha: Vata-Pitta Pacifying")
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.BREAKFAST)
                    .recipeTitle("Herb-Spiced Egg White & Spinach Bhurji with Jowar Toast")
                    .recipeDescription("Fluffy egg whites scrambled with spinach, turmeric, and jeera served alongside crisp jowar flatbread.")
                    .plannedPortion("3 egg whites + 1 jowar bhakri")
                    .calories(275.0).protein(18.5).carbs(28.0).fat(6.5).fiber(5.2).ironMg(3.2).calciumMg(65.0).vitaminB12Mcg(0.9).vitaminDIu(35.0).folateMcg(62.0).costInr(40.0)
                    .suitableDosha("KAPHA").keyIngredients(List.of("Eggs", "Spinach", "Jowar Flour", "Turmeric", "Jeera"))
                    .whyRecommended("High biological value protein and B12 boost lean metabolic rate and thyroid enzyme support.")
                    .ayurvedicProperties("Rasa: Madhura | Virya: Ushna | Vipaka: Madhura | Dosha: Kapha-Vata Pacifying")
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.BREAKFAST)
                    .recipeTitle("Moong & Egg White Omelette with Fresh Coriander & Phulka")
                    .recipeDescription("Light protein-rich omelette whisked with egg whites, split yellow moong batter, cumin, and fresh coriander alongside 1 soft phulka.")
                    .plannedPortion("1 omelette (2 egg whites + moong) + 1 phulka")
                    .calories(255.0).protein(19.0).carbs(26.0).fat(5.5).fiber(4.8).ironMg(2.8).calciumMg(48.0).vitaminB12Mcg(0.6).vitaminDIu(18.0).folateMcg(55.0).costInr(38.0)
                    .suitableDosha("TRIDOSHA").keyIngredients(List.of("Egg Whites", "Yellow Moong Dal", "Fresh Coriander", "Cumin", "Whole Wheat Atta"))
                    .whyRecommended("Egg whites paired with cooling moong and fresh coriander deliver clean, easily digested bioavailable protein across all Doshas.")
                    .ayurvedicProperties("Rasa: Madhura/Kashaya | Virya: Shita/Balanced | Vipaka: Madhura | Dosha: Tridoshic")
                    .build());
        } else if (slot == MealType.LUNCH) {
            list.add(MealItemDTO.builder()
                    .mealType(MealType.LUNCH)
                    .recipeTitle("Tridoshic Moong Dal Khichdi with Steamed Lauki & Cow Ghee")
                    .recipeDescription("Split yellow moong and aged parboiled rice cooked with cumin, grated bottle gourd, and desi cow ghee.")
                    .plannedPortion("1 large bowl khichdi (280g) + cucumber kachumber")
                    .calories(360.0).protein(15.2).carbs(58.0).fat(6.5).fiber(8.6).ironMg(4.4).calciumMg(65.0).vitaminB12Mcg(0.2).vitaminDIu(10.0).folateMcg(140.0).costInr(45.0)
                    .suitableDosha("TRIDOSHA").keyIngredients(List.of("Yellow Moong Dal", "Basmati Rice", "Bottle Gourd", "Cumin", "Turmeric", "A2 Ghee"))
                    .whyRecommended("Charaka Samhita Pathya staple: zero Ama formation, cooling for GERD, balanced glycemic absorption.")
                    .ayurvedicProperties("Rasa: Madhura/Kashaya | Virya: Shita | Vipaka: Madhura | Dosha: Tridoshic")
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.LUNCH)
                    .recipeTitle("Jowar (Sorghum) Bhakri with Sprouted Moong Usal & Takra")
                    .recipeDescription("Gluten-free sorghum flatbread with sprouted moong stew tempered with mustard, curry leaves, and roasted jeera buttermilk.")
                    .plannedPortion("2 jowar bhakris + 1 katori usal (160g) + 1 glass takra")
                    .calories(410.0).protein(17.8).carbs(68.0).fat(6.0).fiber(14.2).ironMg(5.6).calciumMg(110.0).vitaminB12Mcg(0.4).vitaminDIu(5.0).folateMcg(180.0).costInr(42.0)
                    .suitableDosha("PITTA").keyIngredients(List.of("Jowar Flour", "Sprouted Moong", "Curry Leaves", "Buttermilk (Takra)", "Rock Salt"))
                    .whyRecommended("High resistant starch and polyphenols improve insulin sensitivity, hormonal PCOS balance, and lipid clearance.")
                    .ayurvedicProperties("Rasa: Kashaya/Tikta | Virya: Shita | Vipaka: Katu | Dosha: Pitta-Kapha Pacifying")
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.LUNCH)
                    .recipeTitle("Whole Wheat Phulkas with Tur Dal, Karela Poriyal & Cucumber")
                    .recipeDescription("Two freshly puffed phulkas with cumin-tempered pigeon pea dal and gently sautéed bitter gourd.")
                    .plannedPortion("2 phulkas + 1 katori dal (150g) + 1 katori karela (100g)")
                    .calories(385.0).protein(14.0).carbs(62.0).fat(5.8).fiber(11.0).ironMg(4.9).calciumMg(78.0).vitaminB12Mcg(0.0).vitaminDIu(0.0).folateMcg(115.0).costInr(38.0)
                    .suitableDosha("KAPHA").keyIngredients(List.of("Whole Wheat Atta", "Tur Dal", "Bitter Gourd (Karela)", "Hing"))
                    .whyRecommended("Tikta rasa from Karela regulates post-meal glucose surges and stimulates healthy hepatic bile flow.")
                    .ayurvedicProperties("Rasa: Tikta/Kashaya | Virya: Ushna | Vipaka: Katu | Dosha: Kapha-Pitta Pacifying")
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.LUNCH)
                    .recipeTitle("Bajra Roti with Palak Dal Tadka & Steamed Carrot Salad")
                    .recipeDescription("Warm pearl millet flatbread paired with iron-rich spinach yellow lentil tadka and lemon-tossed carrots.")
                    .plannedPortion("2 bajra rotis + 1 katori palak dal (180g) + salad")
                    .calories(420.0).protein(16.5).carbs(65.0).fat(8.0).fiber(13.5).ironMg(7.2).calciumMg(185.0).vitaminB12Mcg(0.2).vitaminDIu(10.0).folateMcg(165.0).costInr(40.0)
                    .suitableDosha("VATA").keyIngredients(List.of("Bajra Flour", "Spinach (Palak)", "Yellow Moong Dal", "Lemon"))
                    .whyRecommended("Iron and folate powerhouse supporting hemoglobin recovery and DASH-aligned blood pressure mineral balance.")
                    .ayurvedicProperties("Rasa: Madhura/Kashaya | Virya: Ushna | Vipaka: Katu | Dosha: Vata Pacifying")
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.LUNCH)
                    .recipeTitle("Steamed Brown Rice with Pumpkin Moong Dal & Coriander Rasam")
                    .recipeDescription("Wholesome unpolished rice served with sweet ash-pumpkin yellow moong stew and mild cumin-coriander digestive broth.")
                    .plannedPortion("1 bowl brown rice (150g) + 1 katori dal & rasam")
                    .calories(390.0).protein(14.2).carbs(66.0).fat(4.5).fiber(10.2).ironMg(4.5).calciumMg(72.0).vitaminB12Mcg(0.0).vitaminDIu(0.0).folateMcg(132.0).costInr(38.0)
                    .suitableDosha("TRIDOSHA").keyIngredients(List.of("Brown Rice", "Yellow Moong Dal", "Ash Gourd", "Cumin", "Coriander"))
                    .whyRecommended("Naturally dairy-free, gluten-free, and nut-free complete lunch crafted for calm Agni and zero allergenic load.")
                    .ayurvedicProperties("Rasa: Madhura | Virya: Shita | Vipaka: Madhura | Dosha: Tridoshic")
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.LUNCH)
                    .recipeTitle("Foxtail Millet (Kangni) Pulao with Roasted Chana Dal & Lauki Raita")
                    .recipeDescription("Fragrant steamed foxtail millet cooked with green peas, beans, cumin, and cooling bottle gourd dip.")
                    .plannedPortion("1 plate pulao (240g) + 1 small bowl lauki raita")
                    .calories(390.0).protein(13.5).carbs(64.0).fat(7.0).fiber(11.8).ironMg(4.1).calciumMg(125.0).vitaminB12Mcg(0.3).vitaminDIu(5.0).folateMcg(95.0).costInr(45.0)
                    .suitableDosha("TRIDOSHA").keyIngredients(List.of("Foxtail Millet", "Chana Dal", "Bottle Gourd", "Curd", "Jeera"))
                    .whyRecommended("Ancient non-gluten millet with low glycemic load supports sustainable weight and PCOS hormone harmony.")
                    .ayurvedicProperties("Rasa: Madhura/Kashaya | Virya: Shita | Vipaka: Katu | Dosha: Tridoshic")
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.LUNCH)
                    .recipeTitle("Red Rice with Rajma Masala & Steamed French Beans")
                    .recipeDescription("Fiber-rich unpolished red rice paired with slow-simmered kidney bean gravy infused with ginger and hing.")
                    .plannedPortion("1 cup red rice (150g) + 1 bowl rajma (160g) + beans")
                    .calories(430.0).protein(16.8).carbs(70.0).fat(5.5).fiber(15.0).ironMg(5.4).calciumMg(88.0).vitaminB12Mcg(0.0).vitaminDIu(0.0).folateMcg(190.0).costInr(42.0)
                    .suitableDosha("KAPHA").keyIngredients(List.of("Red Rice", "Kidney Beans (Rajma)", "Ginger", "Hing", "French Beans"))
                    .whyRecommended("Soluble fiber binds intestinal cholesterol while complex resistant starch keeps insulin steady.")
                    .ayurvedicProperties("Rasa: Madhura/Kashaya | Virya: Shita | Vipaka: Madhura | Dosha: Pitta-Kapha Pacifying")
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.LUNCH)
                    .recipeTitle("Steamed Fish / Grilled Tofu Curry with Brown Rice & Ridge Gourd")
                    .recipeDescription("Gentle turmeric-coriander steamed protein paired with unpolished brown rice and soft stewed turai.")
                    .plannedPortion("120g fish/tofu + 1 cup brown rice (140g) + 1 katori turai")
                    .calories(405.0).protein(22.0).carbs(52.0).fat(8.5).fiber(8.0).ironMg(3.2).calciumMg(115.0).vitaminB12Mcg(1.6).vitaminDIu(90.0).folateMcg(52.0).costInr(65.0)
                    .suitableDosha("TRIDOSHA").keyIngredients(List.of("Freshwater Fish", "Brown Rice", "Ridge Gourd", "Turmeric", "Coriander"))
                    .whyRecommended("Bioavailable omega-3, Vitamin B12, and selenium support cardiac health and thyroid hormone conversion.")
                    .ayurvedicProperties("Rasa: Madhura | Virya: Shita/Balanced | Vipaka: Madhura | Dosha: Tridoshic")
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.LUNCH)
                    .recipeTitle("Pepper-Coriander Grilled Chicken with Jowar Roti & Mint Slaw")
                    .recipeDescription("Lean herb-grilled chicken slices seasoned with cracked black pepper, turmeric, and fresh coriander paired with jowar rotis and cooling cucumber-mint slaw.")
                    .plannedPortion("130g grilled chicken + 2 jowar rotis + cucumber-mint slaw")
                    .calories(395.0).protein(32.0).carbs(40.0).fat(8.0).fiber(7.5).ironMg(2.8).calciumMg(55.0).vitaminB12Mcg(0.6).vitaminDIu(10.0).folateMcg(42.0).costInr(80.0)
                    .suitableDosha("KAPHA").keyIngredients(List.of("Chicken Breast", "Jowar Flour", "Black Pepper", "Fresh Coriander", "Cucumber-Mint"))
                    .whyRecommended("High-protein, low-fat poultry gently stimulates Kapha metabolism without heavy saturated fat or sluggishness.")
                    .ayurvedicProperties("Rasa: Katu/Kashaya | Virya: Ushna | Vipaka: Katu | Dosha: Kapha Pacifying")
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.LUNCH)
                    .recipeTitle("Coconut-Coriander Freshwater Fish Curry with Steamed Red Rice")
                    .recipeDescription("Mild coconut-coriander poached white freshwater fish fillet simmered with curry leaves and served with unpolished red rice.")
                    .plannedPortion("120g fish curry + 1 cup steamed red rice (150g)")
                    .calories(410.0).protein(28.0).carbs(46.0).fat(10.5).fiber(4.5).ironMg(2.6).calciumMg(68.0).vitaminB12Mcg(2.2).vitaminDIu(110.0).folateMcg(48.0).costInr(85.0)
                    .suitableDosha("PITTA").keyIngredients(List.of("Freshwater Fish", "Coconut", "Fresh Coriander", "Curry Leaves", "Red Rice"))
                    .whyRecommended("Cooling coconut and fresh coriander balance Pitta heat while providing omega-3 fats and Vitamin B12.")
                    .ayurvedicProperties("Rasa: Madhura | Virya: Shita (Cooling) | Vipaka: Madhura | Dosha: Pitta Pacifying")
                    .build());
        } else if (slot == MealType.EVENING_SNACK) {
            list.add(MealItemDTO.builder()
                    .mealType(MealType.EVENING_SNACK)
                    .recipeTitle("CCF Digestive Elixir (Cumin, Coriander, Fennel) with Roasted Chana")
                    .recipeDescription("Warm herbal decoction of cumin, coriander, and fennel paired with crisp roasted Bengal gram.")
                    .plannedPortion("1 cup tea (200 ml) + 30g roasted chana")
                    .calories(120.0).protein(5.8).carbs(18.0).fat(2.2).fiber(6.0).ironMg(2.4).calciumMg(48.0).vitaminB12Mcg(0.0).vitaminDIu(0.0).folateMcg(45.0).costInr(15.0)
                    .suitableDosha("TRIDOSHA").keyIngredients(List.of("Cumin", "Coriander", "Fennel Seeds", "Roasted Bengal Gram"))
                    .whyRecommended("Rekindles digestive fire (Deepana-Pachana) safely without provoking gastric acid or hypertension.")
                    .ayurvedicProperties("Rasa: Katu/Madhura | Virya: Shita | Vipaka: Madhura | Dosha: Tridoshic Harmonizer")
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.EVENING_SNACK)
                    .recipeTitle("Roasted Phool Makhana (Foxnuts) with Turmeric & Pink Salt")
                    .recipeDescription("Puffed lotus seeds dry-roasted with wild turmeric and digestive rock salt.")
                    .plannedPortion("1 medium bowl (30g makhana)")
                    .calories(110.0).protein(3.2).carbs(20.0).fat(1.5).fiber(3.5).ironMg(1.1).calciumMg(60.0).vitaminB12Mcg(0.0).vitaminDIu(0.0).folateMcg(12.0).costInr(22.0)
                    .suitableDosha("VATA").keyIngredients(List.of("Foxnuts (Makhana)", "Turmeric", "Sendha Namak"))
                    .whyRecommended("Ultra-low sodium, heart-protective potassium, and calming lightness for evening hunger control.")
                    .ayurvedicProperties("Rasa: Madhura/Kashaya | Virya: Shita | Vipaka: Madhura | Dosha: Vata-Pitta Pacifying")
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.EVENING_SNACK)
                    .recipeTitle("Sprouted Moong & Pomegranate Salad with Lemon Zest")
                    .recipeDescription("Lightly steamed sprouted moong tossed with pomegranate arils, cilantro, and fresh lemon juice.")
                    .plannedPortion("1 cup salad (140g)")
                    .calories(130.0).protein(6.5).carbs(22.0).fat(1.0).fiber(5.2).ironMg(2.2).calciumMg(35.0).vitaminB12Mcg(0.0).vitaminDIu(0.0).folateMcg(85.0).costInr(20.0)
                    .suitableDosha("TRIDOSHA").keyIngredients(List.of("Sprouted Moong", "Pomegranate", "Fresh Lemon", "Coriander"))
                    .whyRecommended("Active enzymes and Vitamin C optimize iron uptake and reduce vascular inflammation.")
                    .ayurvedicProperties("Rasa: Kashaya/Madhura | Virya: Shita | Vipaka: Madhura | Dosha: Pitta-Kapha Pacifying")
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.EVENING_SNACK)
                    .recipeTitle("Ginger-Tulsi Herbal Tea with 2 Soaked Walnuts")
                    .recipeDescription("Holy basil leaves and crushed ginger simmered in water, paired with omega-3 soaked walnuts.")
                    .plannedPortion("1 cup infusion + 2 walnut halves")
                    .calories(105.0).protein(2.6).carbs(6.0).fat(8.2).fiber(2.1).ironMg(1.0).calciumMg(28.0).vitaminB12Mcg(0.0).vitaminDIu(0.0).folateMcg(18.0).costInr(25.0)
                    .suitableDosha("KAPHA").keyIngredients(List.of("Tulsi Leaves", "Fresh Ginger", "Walnuts (Akshota)"))
                    .whyRecommended("Tulsi adaptogens and walnut ALA omega-3 support endocrine, thyroid, and lipid balance.")
                    .ayurvedicProperties("Rasa: Katu/Tikta | Virya: Ushna | Vipaka: Katu | Dosha: Kapha-Vata Pacifying")
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.EVENING_SNACK)
                    .recipeTitle("Roasted Chana Sattu Cooler with Roasted Jeera")
                    .recipeDescription("Roasted Bengal gram flour whisked in water with toasted cumin powder and fresh lemon.")
                    .plannedPortion("1 tall glass (250 ml)")
                    .calories(135.0).protein(7.2).carbs(21.0).fat(2.0).fiber(4.8).ironMg(2.1).calciumMg(32.0).vitaminB12Mcg(0.0).vitaminDIu(0.0).folateMcg(40.0).costInr(15.0)
                    .suitableDosha("PITTA").keyIngredients(List.of("Chana Sattu", "Roasted Cumin", "Lemon Juice"))
                    .whyRecommended("High-satiety plant protein stabilizes afternoon glucose dips without aggravating Pitta heat.")
                    .ayurvedicProperties("Rasa: Kashaya/Madhura | Virya: Shita | Vipaka: Madhura | Dosha: Pitta-Kapha Pacifying")
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.EVENING_SNACK)
                    .recipeTitle("Fresh Guava (Amrood) Slices with Cinnamon & Black Salt")
                    .recipeDescription("Crisp ripe guava sprinkled with Ceylon cinnamon powder and a pinch of digestive kala namak.")
                    .plannedPortion("1 medium guava (140g)")
                    .calories(95.0).protein(2.6).carbs(19.0).fat(0.9).fiber(7.5).ironMg(0.6).calciumMg(26.0).vitaminB12Mcg(0.0).vitaminDIu(0.0).folateMcg(35.0).costInr(18.0)
                    .suitableDosha("TRIDOSHA").keyIngredients(List.of("Guava (Amrood)", "Ceylon Cinnamon", "Kala Namak"))
                    .whyRecommended("Extraordinary soluble fiber + Vitamin C lowers postprandial glucose and promotes non-heme iron uptake.")
                    .ayurvedicProperties("Rasa: Madhura/Kashaya | Virya: Shita | Vipaka: Madhura | Dosha: Tridoshic")
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.EVENING_SNACK)
                    .recipeTitle("Boiled Kala Chana (Black Chickpea) Chaat with Coriander")
                    .recipeDescription("Protein-packed boiled black chickpeas seasoned with roasted cumin, fresh coriander, and lemon.")
                    .plannedPortion("1 small bowl (100g)")
                    .calories(150.0).protein(8.4).carbs(24.0).fat(2.2).fiber(6.8).ironMg(3.1).calciumMg(45.0).vitaminB12Mcg(0.0).vitaminDIu(0.0).folateMcg(78.0).costInr(18.0)
                    .suitableDosha("KAPHA").keyIngredients(List.of("Black Chickpeas", "Coriander", "Roasted Jeera", "Lemon"))
                    .whyRecommended("Iron-rich, high-satiety snack that supports hemoglobin and prevents evening glycemic crashes.")
                    .ayurvedicProperties("Rasa: Kashaya | Virya: Shita | Vipaka: Katu | Dosha: Kapha-Pitta Pacifying")
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.EVENING_SNACK)
                    .recipeTitle("Spiced Boiled Egg Whites with Roasted Cumin & Herbs")
                    .recipeDescription("Halved boiled egg whites dusted with roasted jeera powder, rock salt, cracked pepper, and fresh coriander.")
                    .plannedPortion("3 boiled egg whites")
                    .calories(115.0).protein(14.0).carbs(2.0).fat(1.5).fiber(0.8).ironMg(0.6).calciumMg(18.0).vitaminB12Mcg(0.5).vitaminDIu(10.0).folateMcg(15.0).costInr(24.0)
                    .suitableDosha("TRIDOSHA").keyIngredients(List.of("Boiled Egg Whites", "Roasted Jeera", "Fresh Coriander", "Rock Salt"))
                    .whyRecommended("Pure low-glycemic lean egg protein curbs late-afternoon cravings without heaviness.")
                    .ayurvedicProperties("Rasa: Madhura | Virya: Balanced | Vipaka: Madhura | Dosha: Tridoshic")
                    .build());
        } else { // DINNER
            list.add(MealItemDTO.builder()
                    .mealType(MealType.DINNER)
                    .recipeTitle("Light Bottle Gourd (Lauki) & Moong Soup with 1 Phulka")
                    .recipeDescription("Smooth heartwarming soup of steamed bottle gourd and yellow moong served with one soft phulka.")
                    .plannedPortion("1 large bowl soup (250 ml) + 1 phulka")
                    .calories(260.0).protein(9.5).carbs(45.0).fat(3.2).fiber(7.5).ironMg(2.8).calciumMg(55.0).vitaminB12Mcg(0.0).vitaminDIu(0.0).folateMcg(65.0).costInr(28.0)
                    .suitableDosha("TRIDOSHA").keyIngredients(List.of("Lauki (Alabu)", "Yellow Moong", "Whole Wheat Atta", "Cumin", "Rock Salt"))
                    .whyRecommended("Light alkaline evening meal prevents nocturnal acid reflux and digests effortlessly before sleep.")
                    .ayurvedicProperties("Rasa: Madhura/Kashaya | Virya: Shita | Vipaka: Madhura | Dosha: Tridosha Harmonizer")
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.DINNER)
                    .recipeTitle("Barley (Jav) & Vegetable Dalia with Desi Cow Ghee")
                    .recipeDescription("Broken roasted barley slow-simmered with diced carrots, green peas, and fragrant cumin tadka.")
                    .plannedPortion("1 warm bowl (220g)")
                    .calories(275.0).protein(8.8).carbs(49.0).fat(3.8).fiber(9.5).ironMg(3.2).calciumMg(48.0).vitaminB12Mcg(0.1).vitaminDIu(5.0).folateMcg(38.0).costInr(30.0)
                    .suitableDosha("KAPHA").keyIngredients(List.of("Broken Barley (Jav)", "Carrots", "Green Peas", "A2 Ghee", "Coriander"))
                    .whyRecommended("Barley gently scrapes excess Kapha/lipids (Lekhana) and supports steady morning fasting blood glucose.")
                    .ayurvedicProperties("Rasa: Kashaya/Madhura | Virya: Shita | Vipaka: Katu | Dosha: Pitta-Kapha Pacifying")
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.DINNER)
                    .recipeTitle("Warm Vegetable Stew with Small Portion Steamed Basmati")
                    .recipeDescription("Zucchini, carrots, and green beans stewed in mild coriander-cumin broth with fragrant aged basmati rice.")
                    .plannedPortion("1 bowl stew (200 ml) + 1/2 cup steamed basmati")
                    .calories(290.0).protein(6.5).carbs(52.0).fat(5.5).fiber(6.2).ironMg(2.1).calciumMg(62.0).vitaminB12Mcg(0.0).vitaminDIu(0.0).folateMcg(42.0).costInr(35.0)
                    .suitableDosha("PITTA").keyIngredients(List.of("Zucchini", "Carrots", "Green Beans", "Basmati Rice", "Ginger"))
                    .whyRecommended("Cooling, hydrating vegetables soothe Pitta inflammation and promote restful nocturnal digestion.")
                    .ayurvedicProperties("Rasa: Madhura | Virya: Shita | Vipaka: Madhura | Dosha: Pitta Pacifying")
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.DINNER)
                    .recipeTitle("Thin Moong Dal Soup with Soft Steamed Rice & Ghee")
                    .recipeDescription("Clear yellow moong broth infused with hing and turmeric served over soft easily digested steamed rice.")
                    .plannedPortion("1 bowl soup (220 ml) + 1 small bowl rice")
                    .calories(240.0).protein(8.0).carbs(43.0).fat(3.5).fiber(4.8).ironMg(2.6).calciumMg(38.0).vitaminB12Mcg(0.1).vitaminDIu(5.0).folateMcg(75.0).costInr(26.0)
                    .suitableDosha("VATA").keyIngredients(List.of("Yellow Moong Dal", "Rice", "Hing", "Turmeric", "A2 Ghee"))
                    .whyRecommended("Hing and rock salt calm Apana Vata bloating and promote deep, uninterrupted restorative sleep.")
                    .ayurvedicProperties("Rasa: Madhura/Kashaya | Virya: Shita | Vipaka: Madhura | Dosha: Vata-Pitta Balancing")
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.DINNER)
                    .recipeTitle("Steamed Ridge Gourd (Turai) & Moong Curry with 1 Ragi Roti")
                    .recipeDescription("Tender stewed ridge gourd simmered with yellow moong dal and ginger alongside a thin finger millet roti.")
                    .plannedPortion("1 bowl curry (180g) + 1 ragi roti")
                    .calories(285.0).protein(11.2).carbs(44.0).fat(4.5).fiber(8.8).ironMg(3.9).calciumMg(165.0).vitaminB12Mcg(0.0).vitaminDIu(0.0).folateMcg(68.0).costInr(32.0)
                    .suitableDosha("TRIDOSHA").keyIngredients(List.of("Ridge Gourd (Turai)", "Yellow Moong Dal", "Ragi Flour", "Ginger"))
                    .whyRecommended("Gluten-free, mineral-rich, light dinner supporting bone calcium, glycemic control, and gut rest.")
                    .ayurvedicProperties("Rasa: Madhura/Kashaya | Virya: Shita | Vipaka: Madhura | Dosha: Tridoshic")
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.DINNER)
                    .recipeTitle("Clear Palak & Moong Broth with 1 Jowar Bhakri")
                    .recipeDescription("Lightly blended spinach and split green gram broth seasoned with roasted jeera, served with sorghum flatbread.")
                    .plannedPortion("1 bowl broth (220 ml) + 1 jowar bhakri")
                    .calories(270.0).protein(12.0).carbs(42.0).fat(3.8).fiber(9.0).ironMg(4.6).calciumMg(95.0).vitaminB12Mcg(0.0).vitaminDIu(0.0).folateMcg(112.0).costInr(30.0)
                    .suitableDosha("KAPHA").keyIngredients(List.of("Spinach (Palak)", "Yellow Moong Dal", "Jowar Flour", "Jeera"))
                    .whyRecommended("Delivers evening folate, iron, and high-fiber lightness without triggering insulin resistance.")
                    .ayurvedicProperties("Rasa: Kashaya/Tikta | Virya: Shita | Vipaka: Katu | Dosha: Kapha-Pitta Pacifying")
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.DINNER)
                    .recipeTitle("Grilled Paneer / Tofu & Zucchini Herb Bowl with Jeera Quinoa")
                    .recipeDescription("Lightly pan-seared protein cubes with steamed zucchini and cumin-scented fluffy quinoa.")
                    .plannedPortion("1 bowl (220g)")
                    .calories(310.0).protein(16.5).carbs(34.0).fat(9.5).fiber(6.8).ironMg(2.8).calciumMg(180.0).vitaminB12Mcg(0.3).vitaminDIu(0.0).folateMcg(45.0).costInr(55.0)
                    .suitableDosha("VATA").keyIngredients(List.of("Tofu", "Zucchini", "Quinoa", "Jeera", "Coriander"))
                    .whyRecommended("High-protein, low-carbohydrate evening option ideal for weight management, PCOS, and stable night glycemia.")
                    .ayurvedicProperties("Rasa: Madhura/Kashaya | Virya: Shita | Vipaka: Madhura | Dosha: Vata-Pitta Balancing")
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.DINNER)
                    .recipeTitle("Warm Red Rice Kanji with Steamed Ridge Gourd (Turai)")
                    .recipeDescription("Gentle evening rice gruel seasoned with cumin and black salt alongside tender steamed ridge gourd.")
                    .calories(245.0).protein(6.8).carbs(48.0).fat(2.5).fiber(5.6).ironMg(2.4).calciumMg(42.0).vitaminB12Mcg(0.0).vitaminDIu(0.0).folateMcg(52.0).costInr(25.0)
                    .suitableDosha("TRIDOSHA").keyIngredients(List.of("Red Rice", "Ridge Gourd (Turai)", "Cumin", "Turmeric", "Rock Salt"))
                    .whyRecommended("Light, cooling, and free from dairy, gluten, nuts, and nightshades for effortless nighttime digestion.")
                    .ayurvedicProperties("Rasa: Madhura/Kashaya | Virya: Shita | Vipaka: Madhura | Dosha: Tridoshic")
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.DINNER)
                    .recipeTitle("Warm Ginger-Turmeric Chicken Broth with Steamed Rice")
                    .recipeDescription("Nourishing golden chicken broth infused with julienned fresh ginger, turmeric, and coriander leaves beside soft steamed rice.")
                    .plannedPortion("1 bowl broth (240 ml) + 1 small bowl steamed rice")
                    .calories(285.0).protein(22.0).carbs(36.0).fat(5.5).fiber(1.8).ironMg(2.1).calciumMg(34.0).vitaminB12Mcg(0.5).vitaminDIu(10.0).folateMcg(22.0).costInr(65.0)
                    .suitableDosha("VATA").keyIngredients(List.of("Chicken", "Fresh Ginger", "Turmeric", "Steamed Rice", "Coriander"))
                    .whyRecommended("Classical Mamsa Rasa warm poultry broth deeply grounds Vata, restores strength, and digests effortlessly at night.")
                    .ayurvedicProperties("Rasa: Madhura | Virya: Ushna (Gentle Warm) | Vipaka: Madhura | Dosha: Vata Pacifying")
                    .build());
        }

        return list;
    }

    private List<String> getClinicalAndAyurvedicTips(String disease, DoshaType primaryDosha, DoshaType secondaryDosha, List<String> allergies) {
        List<String> tips = new ArrayList<>();
        DoshaType primary = primaryDosha != null ? primaryDosha : DoshaType.TRIDOSHA;
        boolean hasSecondary = secondaryDosha != null && secondaryDosha != primary && secondaryDosha != DoshaType.TRIDOSHA;

        if (hasSecondary) {
            tips.add("Dual-Dosha Guidance (" + primary.name() + " primary + " + secondaryDosha.name() + " secondary): Balance " + primary.name() + " first while gently supporting " + secondaryDosha.name() + ".");
        } else {
            tips.add("Constitutional Focus (" + primary.name() + "): Follow freshly cooked Pathya meals calibrated to calm " + primary.name() + " Dosha.");
        }

        if (primary == DoshaType.PITTA) {
            tips.add("Favor naturally cooling (Shita Virya) foods with Madhura, Tikta, and Kashaya tastes such as A2 ghee, cucumber, coconut water, fennel, and coriander.");
            tips.add("Eat lunch at peak digestive fire (12:00 PM – 1:30 PM) and never skip meals, as fasting triggers sharp Pitta heat and acidity.");
            tips.add("Sip room-temperature or cool mint, rose, or coriander-fennel infusions; avoid iced drinks directly before or after meals.");
        } else if (primary == DoshaType.VATA) {
            tips.add("Favor warm, moist, grounding (Ushna & Snigdha) meals seasoned with ginger, cumin, ajwain, and a teaspoon of A2 ghee or sesame oil.");
            tips.add("Maintain strictly regular meal timings every day without skipping breakfast or dinner to stabilize irregular Vata Agni.");
            tips.add("Sip warm water or ginger-tulsi infusion throughout the day to prevent dryness, bloating, and energy dips.");
        } else if (primary == DoshaType.KAPHA) {
            tips.add("Favor light, warm, dry, and gently spiced (Katu, Tikta, Kashaya) meals featuring millets, barley, moong dal, ginger, turmeric, and black pepper.");
            tips.add("Make lunch your primary meal, keep dinner light before 7:30 PM, and allow a full 4-hour gap between meals.");
            tips.add("Sip warm ginger-honey water in the morning and avoid daytime napping (Diva Swapna) to keep Kapha metabolism active.");
        } else {
            tips.add("Consume warm, freshly cooked seasonal meals around 12:00 PM – 1:30 PM when Jatharagni (digestive fire) is strongest.");
            tips.add("Include all six Ayurvedic tastes in moderation with cooling or warming spices matched to the current season.");
            tips.add("Avoid iced drinks immediately before or after meals and maintain a clean 3 to 4-hour digestive window.");
        }

        if (allergies != null && !allergies.isEmpty()) {
            tips.add("Allergy Protection Active: Meals containing " + String.join(", ", allergies) + " are excluded from your plan.");
        }

        if ("Diabetes".equalsIgnoreCase(disease)) {
            tips.add("Favor foods with Kashaya (Astringent) and Tikta (Bitter) tastes such as Barley, Methi, and Karela to regulate glycemic index.");
            tips.add("Take a brisk 100-step stroll (Shatapadi) after lunch and dinner to stimulate postprandial glucose uptake.");
        } else if ("GERD / Acid Reflux".equalsIgnoreCase(disease) || "GERD".equalsIgnoreCase(disease)) {
            tips.add("Finish dinner at least 3 hours before retiring to bed to prevent nocturnal acid reflux.");
            tips.add("Never consume sour curd (yogurt) or citrus fruits at night as they clog microchannels and trigger Pitta flare-ups.");
        } else if ("Hypertension".equalsIgnoreCase(disease)) {
            tips.add("Replace standard refined sodium salt with natural Sendha Namak (Himalayan Pink Rock Salt) in moderation.");
            tips.add("Incorporate CCF (cumin, coriander, fennel) and fresh pomegranate regularly to support endothelial elasticity.");
        } else if ("PCOS".equalsIgnoreCase(disease)) {
            tips.add("Maintain consistent meal timings daily to regulate circadian cortisol and ovarian hormone synthesis.");
            tips.add("Incorporate Ceylon cinnamon and soaked fenugreek seeds daily to improve cellular insulin sensitivity.");
        } else if ("Anemia / Iron Deficiency".equalsIgnoreCase(disease)) {
            tips.add("Cook green leafy vegetables and lentils in an iron skillet (Loha Patra) to naturally fortify iron content.");
            tips.add("Do not drink tea, coffee, or calcium-rich milk within 90 minutes of consuming iron-rich pulses or greens.");
        } else if ("Obesity / Weight Management".equalsIgnoreCase(disease)) {
            tips.add("Sip warm water seasoned with a drop of lemon and raw honey first thing in the morning for gentle Lekhana (scraping) action.");
            tips.add("Avoid sleeping during the day (Diva Swapna) as it provokes Kapha accumulation and dampens metabolic rate.");
        }
        return tips;
    }

    private List<String> getFoodsToLimit(String disease, DoshaType primaryDosha, DoshaType secondaryDosha, List<String> allergies) {
        List<String> limits = new ArrayList<>();
        DoshaType primary = primaryDosha != null ? primaryDosha : DoshaType.TRIDOSHA;
        boolean hasSecondary = secondaryDosha != null && secondaryDosha != primary && secondaryDosha != DoshaType.TRIDOSHA;

        if (allergies != null && !allergies.isEmpty()) {
            limits.add("Declared Allergens (Strictly Excluded): " + String.join(", ", allergies) + " and hidden derivatives.");
        }
        if (hasSecondary) {
            limits.add("Foods aggravating either " + primary.name() + " (primary) or " + secondaryDosha.name() + " (secondary) Dosha.");
        }

        if (primary == DoshaType.PITTA) {
            limits.add("Excessively spicy, pungent, and hot foods (red chili powder, green chilies, mustard oil, raw garlic, and vinegar).");
            limits.add("Sour fermented foods at night (sour curd/yogurt, aged pickles, tamarind, and sour citrus drinks).");
            limits.add("Deep-fried greasy snacks, strong black coffee, carbonated sodas, and heavy late-night meals.");
        } else if (primary == DoshaType.VATA) {
            limits.add("Cold, iced drinks, smoothies, raw salads, and refrigerated leftovers that aggravate Vata dryness and coldness.");
            limits.add("Dry, crunchy, light foods (popcorn, crackers, puffed snacks, dry oats) and raw bitter greens.");
            limits.add("Unspiced gas-forming beans or crucifers (rajma, raw cabbage, cauliflower) and skipping regular meals.");
        } else if (primary == DoshaType.KAPHA) {
            limits.add("Heavy, cold, mucus-forming dairy (ice cream, cold milkshakes, excess paneer, and night-time curd).");
            limits.add("Deep-fried snacks, refined sugar sweets, bakery pastries, and excessive salted nuts or oils.");
            limits.add("Large servings of refined wheat or polished white rice, bananas at night, and cold beverages.");
        } else {
            limits.add("Ultra-processed packaged snacks containing trans-fats, artificial preservatives, and refined sugar.");
            limits.add("Incompatible food pairings (Viruddha Ahara) such as milk with sour fruits or salty meals.");
            limits.add("Stale or refrigerated leftovers stored beyond 24 hours that weaken Agni and create Ama.");
        }

        if ("Diabetes".equalsIgnoreCase(disease)) {
            limits.add("Refined flours (Maida), white bread, and bakery biscuits with hidden sugars.");
            limits.add("Excessive consumption of deep-fried sweets (Jalebi, Gulab Jamun) and sweetened beverages.");
        } else if ("GERD / Acid Reflux".equalsIgnoreCase(disease) || "GERD".equalsIgnoreCase(disease)) {
            limits.add("Deep-fried oily snacks (Pakoras, Samosas) that delay gastric emptying.");
            limits.add("Strong black coffee, carbonated sodas, and eating heavy meals late at night.");
        } else if ("Hypertension".equalsIgnoreCase(disease)) {
            limits.add("Commercial pickles (Achar) and papads with high salt and preservative content.");
            limits.add("Canned, cured, or heavily salted processed foods and savory snack mixes.");
        } else if ("PCOS".equalsIgnoreCase(disease)) {
            limits.add("Refined white carbohydrates, pastries, and trans-fat containing bakery margarine.");
            limits.add("Excessive artificial sweeteners and high-sugar confectionery.");
        } else if ("Anemia / Iron Deficiency".equalsIgnoreCase(disease)) {
            limits.add("Tea and coffee consumed concurrently with iron-rich pulses or spinach.");
            limits.add("Calcium-fortified drinks taken at the exact same meal as therapeutic iron foods.");
        }
        return limits;
    }

    private Map<String, Object> buildAyurvedicConsiderations(DoshaType dosha, DoshaType secondaryDosha, String disease, List<String> allergies) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("primaryPrakriti", dosha.name());
        map.put("secondaryPrakriti", secondaryDosha != null ? secondaryDosha.name() : "NONE");
        map.put("excludedAllergens", allergies != null ? allergies : List.of());
        map.put("dominantElements", dosha == DoshaType.PITTA ? "Fire (Tejas) & Water (Apas)" :
                dosha == DoshaType.VATA ? "Space (Akasha) & Air (Vayu)" :
                dosha == DoshaType.KAPHA ? "Water (Jala) & Earth (Prithvi)" : "Harmonized Tridosha");

        map.put("recommendedRasas", dosha == DoshaType.PITTA ? List.of("Madhura (Sweet)", "Tikta (Bitter)", "Kashaya (Astringent)") :
                dosha == DoshaType.VATA ? List.of("Madhura (Sweet)", "Amla (Sour)", "Lavana (Salty)") :
                List.of("Katu (Pungent)", "Tikta (Bitter)", "Kashaya (Astringent)"));

        map.put("recommendedVirya", dosha == DoshaType.PITTA ? "Shita (Cooling Potency)" :
                dosha == DoshaType.KAPHA ? "Ushna & Ruksha (Warm & Light)" :
                dosha == DoshaType.VATA ? "Ushna & Snigdha (Warm & Nourishing)" : "Sama Virya (Balanced Potency)");
        map.put("optimalMealTimes", Map.of(
                "Breakfast", "7:30 AM - 8:30 AM",
                "MidMorning", "10:30 AM - 11:00 AM",
                "Lunch", "12:30 PM - 1:30 PM (Peak Agni)",
                "EveningSnack", "4:30 PM - 5:00 PM",
                "Dinner", "7:00 PM - 8:00 PM (Light & Warm)"
        ));
        map.put("cookingStyles", List.of(
                "Sautéing in A2 Cow Ghee with whole digestive spices (Jeera, Saunf, Turmeric)",
                "Light steam cooking to retain cellular nutrients and ease digestion",
                "Fresh preparation consumed within 3 hours of cooking (Prana-rich)"
        ));
        return map;
    }

    private int calculateAyurScore(DoshaType dosha, String disease, String womensHealth, double cost, Double maxBudget) {
        int score = 88;
        if (!"None".equalsIgnoreCase(disease)) score += 4;
        if (!"NONE".equalsIgnoreCase(womensHealth)) score += 3;
        if (maxBudget != null && cost <= maxBudget) score += 3;
        return Math.min(score, 98);
    }

    private List<ConditionNutrientDTO> getConditionNutrientPriorities(String disease, String subCondition) {
        List<ConditionNutrientDTO> list = new ArrayList<>();
        String d = (disease != null) ? disease.toLowerCase() : "";

        if (d.contains("diabet")) {
            list.add(ConditionNutrientDTO.builder()
                    .nutrientName("Dietary Fiber (Soluble & Insoluble)")
                    .targetIntake("35 - 40 g / day (ICMR-NIN 2024)")
                    .function("Retards gastric emptying, blunts postprandial glucose spike, and enhances short-chain fatty acid synthesis.")
                    .conditionRelevance("Crucial for reducing glycemic load and improving insulin sensitivity in Type 2 Diabetes.")
                    .absorptionBooster("Pair whole grains with viscous mucilaginous seeds (methi / fenugreek) and adequate water hydration.")
                    .foodSourcesVeg(List.of("Methi seeds (soaked)", "Oats / Barley porridge", "Whole Moong Dal", "Guava", "Flaxseed meal"))
                    .foodSourcesNonVeg(List.of("N/A - Pure plant fiber"))
                    .safetyPrecaution("Gradually titrate fiber over 2 weeks to avoid gastrointestinal bloating.")
                    .scientificRefKey("ada_guidelines_2024")
                    .build());
            list.add(ConditionNutrientDTO.builder()
                    .nutrientName("Adequate Lean Protein")
                    .targetIntake("0.8 - 1.0 g / kg body weight")
                    .function("Maintains skeletal muscle mass, increases satiety peptide hormones (GLP-1), and stabilizes blood sugar.")
                    .conditionRelevance("Preserves lean mass during calorie optimization and slows carbohydrate absorption.")
                    .absorptionBooster("Consume digestive spices like cumin, ginger, and black pepper to facilitate peptic digestion.")
                    .foodSourcesVeg(List.of("Sprouted Moong", "Chana Dal", "Sattu", "Low-fat Paneer", "Tofu"))
                    .foodSourcesNonVeg(List.of("Steamed fish", "Boiled egg whites", "Skinless chicken breast"))
                    .safetyPrecaution("Restrict high-protein intake in patients with diagnosed diabetic nephropathy / CKD.")
                    .scientificRefKey("icmr_nin_2024")
                    .build());
            list.add(ConditionNutrientDTO.builder()
                    .nutrientName("Magnesium")
                    .targetIntake("350 - 440 mg / day")
                    .function("Essential enzymatic cofactor for tyrosine kinase receptor activity and glucose cellular transport.")
                    .conditionRelevance("Chronic magnesium insufficiency exacerbates insulin resistance and metabolic dysregulation.")
                    .absorptionBooster("Take with protein-rich meals; avoid concurrent mega-doses of zinc supplements.")
                    .foodSourcesVeg(List.of("Pumpkin seeds", "Spinach (Palak)", "Almonds (soaked)", "Amaranth (Rajgira)"))
                    .foodSourcesNonVeg(List.of("Mackerel", "Salmon"))
                    .safetyPrecaution("Do not administer pharmacological supplements above 350 mg without nephrology assessment.")
                    .scientificRefKey("ada_guidelines_2024")
                    .build());
            list.add(ConditionNutrientDTO.builder()
                    .nutrientName("Monounsaturated & Polyunsaturated Fats (MUFA/PUFA)")
                    .targetIntake("20 - 25% of total daily energy")
                    .function("Enhances membrane fluidity, supports cardiovascular protection, and improves lipid profiles.")
                    .conditionRelevance("Replaces atherogenic saturated fatty acids and controls diabetic dyslipidemia.")
                    .absorptionBooster("Store cold-pressed oils away from direct light and avoid reheating cooking oils.")
                    .foodSourcesVeg(List.of("Mustard oil", "Cold-pressed Sesame (Til) oil", "Walnuts", "Chia seeds"))
                    .foodSourcesNonVeg(List.of("Oily fish (Rohu, Katla, Sardines)"))
                    .safetyPrecaution("Keep strictly within portion caloric allowances to prevent weight gain.")
                    .scientificRefKey("icmr_nin_2024")
                    .build());
        } else if (d.contains("hypertens") || d.contains("blood pressure")) {
            list.add(ConditionNutrientDTO.builder()
                    .nutrientName("Potassium")
                    .targetIntake("3,500 - 4,700 mg / day (DASH / WHO)")
                    .function("Antagonizes renal sodium reabsorption, promotes natriuresis, and relaxes vascular smooth muscle.")
                    .conditionRelevance("Primary dietary counter-mechanism against sodium-induced systemic hypertension.")
                    .absorptionBooster("Consume minimally processed steamed vegetables and fresh whole fruits.")
                    .foodSourcesVeg(List.of("Coconut water (tender)", "Spinach", "Sweet potato", "Banana", "Lentils"))
                    .foodSourcesNonVeg(List.of("Salmon", "Tuna"))
                    .safetyPrecaution("CONTRAINDICATED in Chronic Kidney Disease (CKD) or with ACE inhibitors / ARBs due to hyperkalemia risk.")
                    .scientificRefKey("dash_eating_plan")
                    .build());
            list.add(ConditionNutrientDTO.builder()
                    .nutrientName("Sodium Restriction")
                    .targetIntake("< 2,000 mg sodium / day (< 5g salt / day)")
                    .function("Reduces intravascular osmotic volume, vascular resistance, and cardiac preload.")
                    .conditionRelevance("Direct linear reduction in systolic and diastolic arterial blood pressure.")
                    .absorptionBooster("Enhance flavor using lemon juice, amchur, kokum, roasted jeera, and coriander herbs.")
                    .foodSourcesVeg(List.of("Freshly home-cooked pulses", "Unsalted roasted seeds", "Fresh garden vegetables"))
                    .foodSourcesNonVeg(List.of("Fresh unmarinated fish or chicken (no processed cold-cuts)"))
                    .safetyPrecaution("Avoid commercial potassium-based salt substitutes without physician approval.")
                    .scientificRefKey("who_salt_reduction")
                    .build());
            list.add(ConditionNutrientDTO.builder()
                    .nutrientName("Magnesium & Calcium")
                    .targetIntake("Mg: 350-400 mg, Ca: 1,000 mg / day")
                    .function("Regulates vascular endothelial tone, peripheral resistance, and myocardial contractility.")
                    .conditionRelevance("Core mineral triad of DASH eating pattern proven to lower arterial pressure.")
                    .absorptionBooster("Ensure sufficient vitamin D exposure for optimal gastrointestinal calcium absorption.")
                    .foodSourcesVeg(List.of("Ragi (Finger millet)", "A2 low-fat curd", "Sesame seeds (Til)", "Moringa leaves"))
                    .foodSourcesNonVeg(List.of("Small fish with bones", "Boiled egg"))
                    .safetyPrecaution("Do not combine calcium supplements with iron rich meals.")
                    .scientificRefKey("dash_eating_plan")
                    .build());
        } else if (d.contains("pcos")) {
            list.add(ConditionNutrientDTO.builder()
                    .nutrientName("High Dietary Fiber & Complex Carbs")
                    .targetIntake("35 - 40 g / day")
                    .function("Regulates gut transit, lowers postprandial insulin spikes, and aids hepatic estrogen clearance.")
                    .conditionRelevance("Addresses hyperinsulinemia and ovarian hyperandrogenism at root metabolic level.")
                    .absorptionBooster("Combine with healthy fats (walnuts, chia) to further attenuate glycemic index.")
                    .foodSourcesVeg(List.of("Methi seeds", "Foxtail millet (Kangni)", "Whole Moong", "Flaxseed meal"))
                    .foodSourcesNonVeg(List.of("N/A - Plant sources"))
                    .safetyPrecaution("Ensure minimum 2.5 L daily water intake to support intestinal bulk clearance.")
                    .scientificRefKey("monash_pcos_2023")
                    .build());
            list.add(ConditionNutrientDTO.builder()
                    .nutrientName("Omega-3 Fatty Acids (ALA, EPA, DHA)")
                    .targetIntake("1,500 - 2,000 mg / day")
                    .function("Inhibits nuclear factor-kB inflammatory cascade, lowers ovarian androgen synthesis.")
                    .conditionRelevance("Reduces chronic low-grade systemic inflammation and restores ovulatory cyclicity.")
                    .absorptionBooster("Take with vitamin E containing foods (almonds) to prevent fatty acid oxidation.")
                    .foodSourcesVeg(List.of("Flaxseeds (freshly ground)", "Chia seeds", "Walnuts"))
                    .foodSourcesNonVeg(List.of("Wild mackerel", "Sardines", "Rohu fish"))
                    .safetyPrecaution("High-dose omega supplements may prolong clotting time; monitor before surgery.")
                    .scientificRefKey("monash_pcos_2023")
                    .build());
            list.add(ConditionNutrientDTO.builder()
                    .nutrientName("Inositol & Magnesium")
                    .targetIntake("Mg: 350 mg, Inositol rich foods")
                    .function("Second messenger pathway for insulin transduction and ovarian follicular maturation.")
                    .conditionRelevance("Improves insulin responsiveness and normalizes menstrual regularity.")
                    .absorptionBooster("Consume whole unpolished grains and citrus bioflavonoids.")
                    .foodSourcesVeg(List.of("Sprouted pulses", "Cantaloupe", "Oranges", "Pumpkin seeds"))
                    .foodSourcesNonVeg(List.of("Free-range eggs"))
                    .safetyPrecaution("Avoid ultra-processed refined flours which deplete cellular inositol stores.")
                    .scientificRefKey("monash_pcos_2023")
                    .build());
        } else if (d.contains("gerd") || d.contains("reflux") || d.contains("acid")) {
            list.add(ConditionNutrientDTO.builder()
                    .nutrientName("Soothing Mucilaginous Fiber")
                    .targetIntake("25 - 30 g / day (Gentle soluble)")
                    .function("Coats esophageal mucosa, buffers gastric acidity, and promotes gentle peristalsis.")
                    .conditionRelevance("Prevents mechanical irritation of the lower esophageal sphincter without slowing emptying.")
                    .absorptionBooster("Prepare well-cooked, warm, moist preparations like gruel and moong khichdi.")
                    .foodSourcesVeg(List.of("Soaked Isabgol husk", "Moong dal khichdi", "Boiled ash gourd (Petha)", "Oatmeal"))
                    .foodSourcesNonVeg(List.of("Steamed soft white fish"))
                    .safetyPrecaution("Avoid raw coarse salads and unsoaked insoluble bran which aggravate hyperacidity.")
                    .scientificRefKey("niddk_gerd_guidelines")
                    .build());
            list.add(ConditionNutrientDTO.builder()
                    .nutrientName("Pitta-Pacifying Cooling Minerals")
                    .targetIntake("Adequate Zinc & Calcium via gentle foods")
                    .function("Maintains mucosal epithelial integrity and tight junctions in the gastric lining.")
                    .conditionRelevance("Repairs esophageal acid-induced microscopic erosions and dampens burning sensations.")
                    .absorptionBooster("Add cooling digestive herbs like fennel (Saunf), coriander (Dhaniya), and cardamom (Elaichi).")
                    .foodSourcesVeg(List.of("Amla (Indian gooseberry)", "Fennel seed infusion", "Coconut water", "Sweet pomegranate"))
                    .foodSourcesNonVeg(List.of("N/A - Plant based soothing foods"))
                    .safetyPrecaution("Do not ingest raw sour citrus fruits, vinegar, or black coffee on an empty stomach.")
                    .scientificRefKey("niddk_gerd_guidelines")
                    .build());
        } else if (d.contains("anemia") || d.contains("iron")) {
            list.add(ConditionNutrientDTO.builder()
                    .nutrientName("Bioavailable Iron (Non-Heme & Heme)")
                    .targetIntake("19 mg/day (Men) / 29 mg/day (Women) - ICMR 2024")
                    .function("Central core of the hemoglobin molecule required for erythrocyte oxygen transport.")
                    .conditionRelevance("Replenishes depleted circulating hemoglobin and depleted reticuloendothelial ferritin reserves.")
                    .absorptionBooster("MANDATORY: Pair with Vitamin C (Amla, lemon juice, guava) to convert ferric to absorbable ferrous ion.")
                    .foodSourcesVeg(List.of("Moringa (Drumstick leaves)", "Black chana (soaked & sprouted)", "Garden cress (Halim)", "Rajgira", "Beetroot"))
                    .foodSourcesNonVeg(List.of("Mutton liver (moderate)", "Eggs", "Chicken breast"))
                    .safetyPrecaution("STRICT SEPARATION: Avoid tea, coffee, dairy calcium, and antacids within 2 hours of iron meals.")
                    .scientificRefKey("who_anemia_guidelines")
                    .build());
            list.add(ConditionNutrientDTO.builder()
                    .nutrientName("Vitamin C (Ascorbic Acid)")
                    .targetIntake("65 - 80 mg / day (ICMR-NIN 2024)")
                    .function("Potent reducing agent that prevents formation of insoluble iron hydroxide complexes.")
                    .conditionRelevance("Increases non-heme iron absorption by up to 300% from vegetarian pulse-based diets.")
                    .absorptionBooster("Add fresh lemon juice or amla after cooking just prior to meal consumption.")
                    .foodSourcesVeg(List.of("Fresh Amla", "Guava (Amrood)", "Bell peppers", "Fresh lemon juice", "Orange"))
                    .foodSourcesNonVeg(List.of("N/A - Plant sources"))
                    .safetyPrecaution("Heat destroys ascorbic acid; never boil fresh lemon juice or amla juice.")
                    .scientificRefKey("icmr_nin_2024")
                    .build());
            list.add(ConditionNutrientDTO.builder()
                    .nutrientName("Folate (Vitamin B9) & Vitamin B12")
                    .targetIntake("Folate: 300 mcg, B12: 2.2 mcg / day")
                    .function("Crucial coenzymes for erythropoiesis, erythrocyte nuclear maturation, and DNA synthesis.")
                    .conditionRelevance("Prevents megaloblastic anemia and ensures healthy functional erythrocyte morphology.")
                    .absorptionBooster("Consume fermented foods and sprouted pulses for enhanced intrinsic bioavailability.")
                    .foodSourcesVeg(List.of("Spinach (Palak)", "Methi leaves", "Fortified A2 curd", "Sprouted legumes"))
                    .foodSourcesNonVeg(List.of("Eggs", "Dairy paneer", "Fish"))
                    .safetyPrecaution("Strict vegans should monitor B12 levels regularly and use fortified foods or clinical advice.")
                    .scientificRefKey("icmr_nin_2024")
                    .build());
        } else if (d.contains("obesity") || d.contains("weight")) {
            list.add(ConditionNutrientDTO.builder()
                    .nutrientName("High Satiety Protein")
                    .targetIntake("1.0 - 1.2 g / kg target weight")
                    .function("Stimulates cholecystokinin (CCK) and PYY, reduces ghrelin hunger hormone, and preserves basal metabolic rate.")
                    .conditionRelevance("Protects lean muscle tissue during gradual negative energy balance.")
                    .absorptionBooster("Distribute evenly across all 5 daily meals (20-25g per meal).")
                    .foodSourcesVeg(List.of("Sprouted Moong", "Chana Dal", "Sattu", "Low-fat Paneer", "Soy chunks"))
                    .foodSourcesNonVeg(List.of("Boiled egg whites", "Steamed chicken breast", "White fish"))
                    .safetyPrecaution("Ensure proper hydration (30-35 ml/kg/day) to support nitrogenous renal clearance.")
                    .scientificRefKey("who_obesity_factsheet")
                    .build());
            list.add(ConditionNutrientDTO.builder()
                    .nutrientName("High-Volume Dietary Fiber")
                    .targetIntake("35 - 45 g / day")
                    .function("Increases intragastric volume, expands satiety signaling, and lowers metabolizable energy density.")
                    .conditionRelevance("Allows generous meal portions while maintaining controlled caloric intake.")
                    .absorptionBooster("Begin meals with raw vegetable salads seasoned with roasted jeera and lemon.")
                    .foodSourcesVeg(List.of("Cucumber", "Lauki (Bottle gourd)", "Apple with skin", "Whole millets (Bajra, Jowar)"))
                    .foodSourcesNonVeg(List.of("N/A - Plant sources"))
                    .safetyPrecaution("Avoid extreme starvation or crash diets below 1,200 kcal which suppress thyroid metabolism.")
                    .scientificRefKey("icmr_nin_2024")
                    .build());
        } else if (d.contains("cholesterol") || d.contains("lipid")) {
            list.add(ConditionNutrientDTO.builder()
                    .nutrientName("Soluble Viscous Fiber (Beta-Glucan & Pectin)")
                    .targetIntake("10 - 15 g soluble fiber / day (Total: 35g)")
                    .function("Binds intraluminal bile acids in the jejunum, accelerating hepatic LDL clearance from serum.")
                    .conditionRelevance("Directly reduces serum low-density lipoprotein (LDL-C) and non-HDL cholesterol.")
                    .absorptionBooster("Incorporate daily morning soaked oats, isabgol, or barley porridge.")
                    .foodSourcesVeg(List.of("Rolled Oats", "Barley (Jau)", "Psyllium husk (Isabgol)", "Fenugreek seeds", "Apples"))
                    .foodSourcesNonVeg(List.of("N/A - Plant sources"))
                    .safetyPrecaution("Drink plenty of water when increasing psyllium husk to avoid bowel impaction.")
                    .scientificRefKey("aha_healthy_eating")
                    .build());
            list.add(ConditionNutrientDTO.builder()
                    .nutrientName("Plant Phytosterols & Omega-3s")
                    .targetIntake("1.5 - 2.0 g / day")
                    .function("Competes with dietary cholesterol for micellar incorporation and reduces hepatic VLDL production.")
                    .conditionRelevance("Lowers circulating triglycerides and optimizes total cholesterol / HDL-C ratio.")
                    .absorptionBooster("Store nuts in cool places and consume raw unroasted walnuts and ground flaxseeds.")
                    .foodSourcesVeg(List.of("Walnuts (Akrot)", "Flaxseed meal", "Mustard oil", "Sesame seeds"))
                    .foodSourcesNonVeg(List.of("Fatty fish (Rohu, Hilsa, Sardines)"))
                    .safetyPrecaution("Never discontinue or alter prescribed statin medication without cardiologist consultation.")
                    .scientificRefKey("aha_healthy_eating")
                    .build());
        } else if (d.contains("thyroid")) {
            boolean isHyper = (subCondition != null && subCondition.toLowerCase().contains("hyper"));
            if (isHyper) {
                list.add(ConditionNutrientDTO.builder()
                        .nutrientName("Thyroid-Calming Antioxidants & Selenium")
                        .targetIntake("Selenium: 55 mcg / day")
                        .function("Neutralizes excessive oxidative thyroid follicular stress caused by elevated T3/T4 synthesis.")
                        .conditionRelevance("Protects glandular architecture and peripheral tissues in hyperthyroid states.")
                        .absorptionBooster("Consume whole grain and nut sources naturally complexed with amino acids.")
                        .foodSourcesVeg(List.of("Sunflower seeds", "Chia seeds", "Mushrooms", "Brown rice", "Whole lentils"))
                        .foodSourcesNonVeg(List.of("Eggs", "Chicken", "Fish"))
                        .safetyPrecaution("STRICTLY AVOID excess dietary iodine, iodized kelp, and seaweed supplements in hyperthyroidism.")
                        .scientificRefKey("icmr_nin_2024")
                        .build());
            } else {
                list.add(ConditionNutrientDTO.builder()
                        .nutrientName("Trace Minerals: Selenium & Zinc")
                        .targetIntake("Selenium: 55 mcg, Zinc: 12 - 17 mg / day")
                        .function("Essential cofactors for iodothyronine 5'-deiodinase converting inactive T4 to bioactive T3.")
                        .conditionRelevance("Directly optimizes cellular conversion of thyroxine and supports basal metabolic rate.")
                        .absorptionBooster("Soak whole grains and pulses to reduce phytate binding of zinc.")
                        .foodSourcesVeg(List.of("Pumpkin seeds", "Sunflower seeds", "Sesame seeds", "Chickpeas", "Cashews"))
                        .foodSourcesNonVeg(List.of("Eggs", "Poultry", "Fish"))
                        .safetyPrecaution("Avoid mega-dose zinc (>40mg/day) which can induce copper deficiency.")
                        .scientificRefKey("icmr_nin_2024")
                        .build());
                list.add(ConditionNutrientDTO.builder()
                        .nutrientName("Safe Dietary Iodine & Tyrosine")
                        .targetIntake("150 mcg iodine / day (ICMR-NIN 2024)")
                        .function("Substrate for thyroid peroxidase enzymatic iodination of thyroglobulin tyrosine residues.")
                        .conditionRelevance("Prevents nutritional goiter and supports physiological thyroid hormone production.")
                        .absorptionBooster("Use standard iodized cooking salt added towards the end of culinary preparation.")
                        .foodSourcesVeg(List.of("Iodized table salt", "A2 cow milk", "Curd", "Navy beans"))
                        .foodSourcesNonVeg(List.of("Marine fish", "Whole eggs"))
                        .safetyPrecaution("DO NOT take high-dose kelp/seaweed pills; excessive iodine worsens autoimmune Hashimoto's.")
                        .scientificRefKey("icmr_nin_2024")
                        .build());
            }
        } else {
            // General Digestive Health
            list.add(ConditionNutrientDTO.builder()
                    .nutrientName("Prebiotic & Probiotic Balance")
                    .targetIntake("Fermented curd / buttermilk + soluble fiber")
                    .function("Restores gut microbiome diversity, strengthens epithelial barrier, and modulates gut motility.")
                    .conditionRelevance("Addresses dysbiosis, relieves irregular bowel habits, and restores Agni balance.")
                    .absorptionBooster("Consume fresh buttermilk (Takra) churned with roasted jeera, ginger, and curry leaves.")
                    .foodSourcesVeg(List.of("Fresh homemade churned Takra", "Kanji (fermented carrot drink)", "Cooked oats", "Soaked raisins"))
                    .foodSourcesNonVeg(List.of("N/A - Plant and fermented dairy"))
                    .safetyPrecaution("Avoid sour or commercial shelf-stable yogurt during acute diarrheal episodes.")
                    .scientificRefKey("icmr_nin_2024")
                    .build());
            list.add(ConditionNutrientDTO.builder()
                    .nutrientName("Carminative Digestive Electrolytes & Water")
                    .targetIntake("2.5 - 3.0 L / day fluids")
                    .function("Maintains intraluminal hydration, prevents fecal compaction, and calms intestinal spasms.")
                    .conditionRelevance("Fundamental for smooth colonic peristalsis and reduction of visceral hypersensitivity.")
                    .absorptionBooster("Sip warm water infused with cumin, coriander, and fennel seeds (CCF tea) throughout the day.")
                    .foodSourcesVeg(List.of("Warm CCF herbal water", "Clear vegetable broth", "Thin moong dal water", "Tender coconut water"))
                    .foodSourcesNonVeg(List.of("Bone broth (light)"))
                    .safetyPrecaution("Never drink iced cold water with meals; it severely impairs hydrochloric acid and Agni.")
                    .scientificRefKey("niddk_gerd_guidelines")
                    .build());
        }

        return list;
    }

    private List<SafetyAlertDTO> generateSafetyAlerts(String disease, DietPlanGenerateRequest request) {
        List<SafetyAlertDTO> alerts = new ArrayList<>();
        String d = (disease != null) ? disease.toLowerCase() : "";

        // Clinical disclaimer alert
        alerts.add(SafetyAlertDTO.builder()
                .severity("CLINICAL_NOTICE")
                .category("Medical Disclaimer")
                .title("Supportive Nutrition System")
                .message("This personalized Ayurvedic nutrition plan is intended for dietary wellness and supportive health optimization. It does not replace medical consultation, pharmacology, or clinical treatment.")
                .actionRequired("Continue all prescribed medications. Consult your physician before making radical dietary changes.")
                .supportingSource("ICMR-NIN 2024 Dietary Guidelines for Indians")
                .build());

        // Kidney disease check
        if (Boolean.TRUE.equals(request.getHasKidneyDisease())) {
            alerts.add(SafetyAlertDTO.builder()
                    .severity("CRITICAL_ESCALATION")
                    .category("Renal Safety")
                    .title("Chronic Kidney Disease (CKD) Restriction")
                    .message("Patient indicates renal impairment. Strict restriction of potassium-rich foods, high-protein loading, and excessive phosphorus is mandatory to prevent life-threatening hyperkalemia and uremia.")
                    .actionRequired("Do NOT consume coconut water, high-potassium salts, or potassium supplements. Consult a nephrology dietitian.")
                    .supportingSource("Kidney Disease: Improving Global Outcomes (KDIGO) Clinical Practice Guidelines")
                    .build());
        }

        // Medication interactions check
        List<String> meds = request.getCurrentMedications();
        if (meds != null && !meds.isEmpty()) {
            for (String med : meds) {
                String m = med.toLowerCase();
                if (m.contains("levothyroxine") || m.contains("thyronorm") || m.contains("eltroxin")) {
                    alerts.add(SafetyAlertDTO.builder()
                            .severity("RESTRICTION")
                            .category("Drug-Nutrient Interaction")
                            .title("Levothyroxine Absorption Timing Rule")
                            .message("Levothyroxine binds irreversibly to dietary calcium, iron, soy isoflavones, and high insoluble fiber in the intestinal lumen, reducing drug bioavailability.")
                            .actionRequired("Take thyroid medication on an empty stomach with plain water. Maintain a minimum 4-HOUR separation before consuming calcium supplements, iron-rich meals, or soy foods.")
                            .supportingSource("American Thyroid Association (ATA) Guidelines")
                            .build());
                }
                if (m.contains("insulin") || m.contains("glimepiride") || m.contains("gliclazide") || m.contains("sulfonylurea")) {
                    alerts.add(SafetyAlertDTO.builder()
                            .severity("CRITICAL_ESCALATION")
                            .category("Hypoglycemia Prevention")
                            .title("Insulin & Secretagogue Hypoglycemia Precaution")
                            .message("Lowering dietary carbohydrate intake while on insulin or sulfonylureas can trigger severe acute hypoglycemia.")
                            .actionRequired("Do NOT skip designated meals. Always keep 15g of fast-acting glucose (fruit juice / glucose tablets) accessible. Monitor capillary blood glucose closely.")
                            .supportingSource("American Diabetes Association (ADA) Standards of Care 2024")
                            .build());
                }
                if (m.contains("ace") || m.contains("ramipril") || m.contains("enalapril") || m.contains("losartan") || m.contains("telmisartan") || m.contains("spironolactone")) {
                    alerts.add(SafetyAlertDTO.builder()
                            .severity("RESTRICTION")
                            .category("Hyperkalemia Warning")
                            .title("Renin-Angiotensin System Inhibitor Interaction")
                            .message("ACE inhibitors, ARBs, and potassium-sparing diuretics reduce renal potassium excretion.")
                            .actionRequired("Avoid commercial potassium chloride salt substitutes (Lona / Low Sodium salts) and excessive potassium concentrates.")
                            .supportingSource("AHA/ACC Hypertension Clinical Practice Guidelines")
                            .build());
                }
            }
        }

        // Allergies check
        List<String> allergies = request.getAllergies();
        if (allergies != null && !allergies.isEmpty()) {
            alerts.add(SafetyAlertDTO.builder()
                    .severity("ALLERGY_ALERT")
                    .category("Food Allergens")
                    .title("Personal Food Allergen Filter Active")
                    .message("All plan recipes have been screened to strictly eliminate declared allergens: " + String.join(", ", allergies) + ".")
                    .actionRequired("Always inspect ingredient labels when purchasing packaged food items to avoid cross-contamination.")
                    .supportingSource("FSSAI Food Safety and Standards Regulations")
                    .build());
        }

        // Condition-specific red flag escalation
        if (d.contains("gerd") || d.contains("reflux")) {
            alerts.add(SafetyAlertDTO.builder()
                    .severity("CLINICAL_NOTICE")
                    .category("Alarm Symptoms")
                    .title("GERD Red Flag Symptoms")
                    .message("Persistent dysphagia (difficulty swallowing), odynophagia (painful swallowing), unintentional weight loss, or persistent vomiting require urgent clinical endoscopy.")
                    .actionRequired("Seek immediate gastroenterological evaluation if any red flag symptoms occur.")
                    .supportingSource("American College of Gastroenterology (ACG) Guidelines")
                    .build());
        } else if (d.contains("digest")) {
            alerts.add(SafetyAlertDTO.builder()
                    .severity("CLINICAL_NOTICE")
                    .category("Alarm Symptoms")
                    .title("Digestive Red Flag Warnings")
                    .message("Presence of blood in stool (hematochezia/melena), nocturnal awakening pain, fever, or unexplained anemia must never be treated solely by dietary alterations.")
                    .actionRequired("Prompt medical workup by a physician is necessary.")
                    .supportingSource("World Gastroenterology Organisation (WGO) Guidelines")
                    .build());
        }

        return alerts;
    }

    private List<ScientificReferenceDTO> getConditionScientificReferences(String disease) {
        List<ScientificReferenceDTO> refs = new ArrayList<>();
        String d = (disease != null) ? disease.toLowerCase() : "";

        // Standard national references
        refs.add(ScientificReferenceDTO.builder()
                .id("ICMR-NIN-2024")
                .title("Dietary Guidelines for Indians: A Manual")
                .publisher("National Institute of Nutrition (ICMR-NIN), Hyderabad")
                .year(2024)
                .url("https://www.nin.res.in/")
                .guidelineSection("Section 4: Nutrient Requirements & Recommended Dietary Allowances for Indians")
                .evidenceClassification("Level I / Grade A (National Gold Standard)")
                .lastReviewedDate("2024-05-15")
                .build());

        refs.add(ScientificReferenceDTO.builder()
                .id("IFCT-2017")
                .title("Indian Food Composition Tables (IFCT 2017)")
                .publisher("National Institute of Nutrition, Indian Council of Medical Research")
                .year(2017)
                .url("https://www.nin.res.in/")
                .guidelineSection("Key Proximate Principles, Minerals, Vitamins and Bioactive Nutrients")
                .evidenceClassification("Level I / Analytical Database")
                .lastReviewedDate("2023-11-10")
                .build());

        if (d.contains("diabet")) {
            refs.add(ScientificReferenceDTO.builder()
                    .id("ADA-2024")
                    .title("Standards of Care in Diabetes – 2024: Facilitating Positive Health Behaviors and Well-being to Improve Health Outcomes")
                    .publisher("American Diabetes Association (ADA)")
                    .year(2024)
                    .url("https://diabetesjournals.org/care/issue")
                    .guidelineSection("Chapter 5: Medical Nutrition Therapy & Carbohydrate Management")
                    .evidenceClassification("Level I / Grade A")
                    .lastReviewedDate("2024-01-01")
                    .build());
        } else if (d.contains("hypertens") || d.contains("blood pressure")) {
            refs.add(ScientificReferenceDTO.builder()
                    .id("NHLBI-DASH")
                    .title("DASH Eating Plan (Dietary Approaches to Stop Hypertension)")
                    .publisher("National Heart, Lung, and Blood Institute (NHLBI / NIH)")
                    .year(2023)
                    .url("https://www.nhlbi.nih.gov/education/dash-eating-plan")
                    .guidelineSection("Mineral Balance, Sodium Reduction, and Vascular Endothelial Function")
                    .evidenceClassification("Level I / Grade A")
                    .lastReviewedDate("2023-12-01")
                    .build());
            refs.add(ScientificReferenceDTO.builder()
                    .id("WHO-SALT-2023")
                    .title("Massive Health Impact of Sodium Reduction: Global Report on Sodium Intake Reduction")
                    .publisher("World Health Organization (WHO)")
                    .year(2023)
                    .url("https://www.who.int/news-room/fact-sheets/detail/salt-reduction")
                    .guidelineSection("Target 4: Population Sodium Restriction (<2g Na/day)")
                    .evidenceClassification("Level I / Grade A")
                    .lastReviewedDate("2023-09-14")
                    .build());
        } else if (d.contains("pcos")) {
            refs.add(ScientificReferenceDTO.builder()
                    .id("MONASH-PCOS-2023")
                    .title("International Evidence-based Guideline for the Assessment and Management of Polycystic Ovary Syndrome 2023")
                    .publisher("Monash University / ESHRE / ASRM")
                    .year(2023)
                    .url("https://www.monash.edu/__data/assets/pdf_file/0003/3379521/Evidence-Based-Guidelines-2023.pdf")
                    .guidelineSection("Chapter 3: Lifestyle Management, Dietary Composition, and Insulin Sensitivity")
                    .evidenceClassification("Level I / Grade A")
                    .lastReviewedDate("2023-08-10")
                    .build());
        } else if (d.contains("gerd") || d.contains("reflux")) {
            refs.add(ScientificReferenceDTO.builder()
                    .id("NIDDK-GERD-2023")
                    .title("Acid Reflux (GER & GERD) in Adults: Diagnosis & Diet Management")
                    .publisher("National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK)")
                    .year(2023)
                    .url("https://www.niddk.nih.gov/health-information/digestive-diseases/acid-reflux-ger-gerd-adults")
                    .guidelineSection("Eating, Diet, and Nutrition for GER & GERD")
                    .evidenceClassification("Level II / Grade B")
                    .lastReviewedDate("2023-10-20")
                    .build());
        } else if (d.contains("anemia") || d.contains("iron")) {
            refs.add(ScientificReferenceDTO.builder()
                    .id("WHO-ANEMIA-2023")
                    .title("WHO Global Anaemia Reduction Efforts & Nutritional Iron Guidance")
                    .publisher("World Health Organization (WHO)")
                    .year(2023)
                    .url("https://www.who.int/publications/i/item/9789240000124")
                    .guidelineSection("Bioavailability of Dietary Iron, Ascorbic Acid Promoters, and Phytate Inhibitors")
                    .evidenceClassification("Level I / Grade A")
                    .lastReviewedDate("2023-06-30")
                    .build());
        } else if (d.contains("obesity") || d.contains("weight")) {
            refs.add(ScientificReferenceDTO.builder()
                    .id("WHO-OBESITY-2024")
                    .title("Obesity and Overweight Factsheet & Global Prevention Strategy")
                    .publisher("World Health Organization (WHO)")
                    .year(2024)
                    .url("https://www.who.int/news-room/fact-sheets/detail/obesity-and-overweight")
                    .guidelineSection("Dietary Energy Density, Satiety Index, and Sustainable Weight Management")
                    .evidenceClassification("Level I / Grade A")
                    .lastReviewedDate("2024-03-01")
                    .build());
        } else if (d.contains("cholesterol") || d.contains("lipid")) {
            refs.add(ScientificReferenceDTO.builder()
                    .id("AHA-LIPID-2023")
                    .title("Dietary Guidance to Improve Cardiovascular Health: A Scientific Statement")
                    .publisher("American Heart Association (AHA)")
                    .year(2023)
                    .url("https://www.heart.org/en/healthy-living/healthy-eating")
                    .guidelineSection("Dietary Fats, Soluble Fiber, Plant Sterols, and LDL Lowering")
                    .evidenceClassification("Level I / Grade A")
                    .lastReviewedDate("2023-11-15")
                    .build());
        }

        return refs;
    }
}

