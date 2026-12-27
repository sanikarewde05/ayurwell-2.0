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
                    .isGlutenFree(m.getIsGlutenFree())
                    .isDairyFree(m.getIsDairyFree())
                    .isNutFree(m.getIsNutFree())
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

    private MealItemDTO buildAmlaMintInfusionFromIfct(MealType slot) {
        double[][] fallbackIfct = {
                {35.0, 44.0, 0.9, 10.1, 0.6, 4.3, 1.2, 25.0, 6.0},
                {2.0, 44.0, 3.3, 4.9, 0.6, 5.9, 8.6, 200.0, 114.0},
                {0.5, 375.0, 17.8, 44.2, 22.3, 10.5, 66.4, 931.0, 10.0}
        };
        String[] codes = {"IFCT-D004", "IFCT-C004", "IFCT-H001"};
        return buildWeightedMealFromRawFood(
                slot,
                codes,
                fallbackIfct,
                "Fresh Amla & Mint Infusion",
                "Freshly blended Indian gooseberry (Amla ~35 g) with fresh mint leaves, a pinch of roasted cumin powder, and clean drinking water.",
                "1 medium amla (~35 g) + 5\u20136 mint leaves (~2 g) + 1 pinch roasted cumin (~0.5 g)",
                12.0,
                "TRIDOSHA",
                List.of(
                        "1 medium fresh Indian gooseberry (Amla/Amalaki), approximately 35 g",
                        "5\u20136 fresh mint leaves (Pudina)",
                        "1 pinch roasted cumin powder (Jeera)",
                        "1 glass clean drinking water"
                ),
                "Fresh Amla (Amalaki) is traditionally valued in Ayurveda for its cooling and rejuvenating properties. It is naturally rich in Vitamin C, which supports immune function and helps the body absorb non-haem iron from plant-based foods. Mint provides freshness, while roasted cumin adds flavour and is traditionally used in digestive preparations.",
                "Rasa: Pancharasa | Virya: Shita (Cooling) | Vipaka: Madhura | Dosha: Traditional Cooling Preparation"
        );
    }

    private MealItemDTO buildCoconutSabjaFromIfct(MealType slot) {
        double[][] fallbackIfct = {
                {250.0, 18.0, 0.3, 4.2, 0.0, 0.0, 0.1, 24.0, 3.0},
                {4.0, 442.0, 14.8, 42.0, 5.5, 38.0, 15.0, 620.0, 30.0}
        };
        String[] codes = {"IFCT-D011", "IFCT-G005"};
        return buildWeightedMealFromRawFood(
                slot,
                codes,
                fallbackIfct,
                "Tender Coconut Water with Soaked Sabja Seeds",
                "Tender coconut water is traditionally valued for its refreshing and cooling properties. It contains natural electrolytes, including potassium, which support normal fluid balance. Sabja seeds provide dietary fibre and form a gel-like texture when soaked, making this a refreshing hydration drink.",
                "250 ml tender coconut water + 1 tsp sabja seeds (~4 g) + 3 tbsp water",
                35.0,
                "PITTA",
                List.of(
                        "250 ml fresh tender coconut water",
                        "1 teaspoon sabja (sweet basil) seeds \u2013 approximately 4 g",
                        "3 tablespoons clean drinking water for soaking"
                ),
                "Tender coconut water is traditionally valued for its refreshing and cooling properties. It contains natural electrolytes, including potassium, which support normal fluid balance. Sabja seeds provide dietary fibre and form a gel-like texture when soaked, making this a refreshing hydration drink.",
                "Rasa: Madhura | Virya: Shita (Cooling) | Vipaka: Madhura | Dosha: Traditional Cooling Preparation"
        );
    }

    private MealItemDTO buildJeeraAjwainWalnutsFromIfct(MealType slot) {
        double[][] fallbackIfct = {
                {4.0, 671.0, 14.9, 10.1, 64.3, 5.4, 2.9, 98.0, 98.0, 1.0, 1.0},
                {1.0, 375.0, 17.8, 44.2, 22.3, 10.5, 66.4, 931.0, 10.0, 0.1, 0.0},
                {0.5, 357.0, 15.9, 24.5, 21.1, 20.6, 12.5, 1420.0, 0.0, 0.1, 0.0}
        };
        String[] codes = {"IFCT-G006", "IFCT-H001", "IFCT-H008"};
        return buildWeightedMealFromRawFood(
                slot,
                codes,
                fallbackIfct,
                "Jeera-Ajwain Digestive Warm Elixir with 2 Soaked Walnuts",
                "Traditional warm infusion of \u00bd tsp cumin (Jeera) and \u00bc tsp ajwain seeds simmered in 250 ml clean drinking water and strained, served alongside 2 overnight-soaked walnut halves (~4 g).",
                "250 ml strained jeera-ajwain warm infusion + 2 soaked walnut halves (~4 g)",
                20.0,
                "VATA",
                List.of(
                        "Cumin seeds (Jeera): \u00bd teaspoon (approximately 1 g)",
                        "Ajwain (Carom seeds): \u00bc teaspoon (approximately 0.5 g)",
                        "Walnut halves (Akhrot): 2 halves (approximately 4 g)",
                        "Clean drinking water: 250 ml"
                ),
                "Traditionally used in Ayurveda, cumin (Jeera) and ajwain are valued for their warming properties and digestive support. Walnuts provide plant-based omega-3 fatty acids (ALA), healthy fats and antioxidants, contributing to a balanced diet. This combination can be enjoyed as a light traditional digestive beverage with a nutritious serving of walnuts.",
                "Rasa: Katu (infusion) / Madhura (walnuts) | Virya: Ushna (Warming) | Dosha: Traditional Warming Digestive Beverage"
        );
    }

    private MealItemDTO buildPomegranateCuminFromIfct(MealType slot) {
        double[][] fallbackIfct = {
                {100.0, 83.0, 1.7, 18.7, 1.2, 4.0, 0.3, 10.0, 38.0},
                {0.5, 375.0, 17.8, 44.2, 22.3, 10.5, 66.4, 931.0, 10.0},
                {0.5, 44.0, 3.3, 4.9, 0.6, 5.9, 8.6, 200.0, 114.0}
        };
        String[] codes = {"IFCT-D001", "IFCT-H001", "IFCT-C004"};
        return buildWeightedMealFromRawFood(
                slot,
                codes,
                fallbackIfct,
                "Pomegranate (Dadima) Pearls with Roasted Cumin",
                "Fresh edible ruby pomegranate arils (100 g) lightly seasoned with \u00bc teaspoon (~0.5 g) freshly roasted cumin powder and garnished with 1 fresh mint leaf.",
                "100 g fresh pomegranate arils + \u00bc tsp (~0.5 g) roasted cumin + 1 mint leaf",
                25.0,
                "TRIDOSHA",
                List.of(
                        "Fresh pomegranate arils (Dadima): 100 g",
                        "Roasted cumin powder (Jeera): \u00bc teaspoon (approximately 0.5 g)",
                        "Fresh mint leaf (Pudina): 1 leaf"
                ),
                "Traditionally known as Dadima in Ayurveda, pomegranate is valued for its nourishing properties and is associated with Rakta Dhatu (blood tissue) in Ayurvedic literature. It contains natural antioxidants, polyphenols and dietary fibre. Roasted cumin adds flavour and is traditionally used in digestive preparations. Pomegranate can contribute to a balanced, heart-conscious diet.",
                "Rasa: Kashaya/Madhura | Virya: Shita (Cooling) | Vipaka: Madhura | Dosha: Tridosha Nourishing Snack"
        );
    }

    private MealItemDTO buildTulsiGingerPumpkinFromIfct(MealType slot) {
        double[][] fallbackIfct = {
                {10.0, 574.0, 29.8, 14.7, 49.0, 6.5, 8.1, 52.0, 57.0, 1.0, 1.0},
                {3.0, 23.0, 3.2, 2.7, 0.6, 1.6, 3.2, 177.0, 68.0, 0.1, 0.0},
                {5.0, 67.0, 2.3, 12.3, 0.9, 2.4, 3.5, 20.0, 11.0, 0.1, 0.0}
        };
        String[] codes = {"IFCT-G007", "IFCT-C006", "IFCT-H005"};
        return buildWeightedMealFromRawFood(
                slot,
                codes,
                fallbackIfct,
                "Tulsi-Ginger Morning Herbal Infusion with Pumpkin Seeds",
                "A warming herbal infusion prepared with fresh Tulsi leaves and ginger, served alongside lightly toasted pumpkin seeds. This combination provides hydration, plant-based protein, healthy fats and minerals.",
                "220 ml strained tulsi-ginger warm infusion + 10 g unsalted pumpkin seeds (~1 tbsp)",
                22.0,
                "KAPHA",
                List.of(
                        "Fresh Tulsi leaves \u2013 6\u20138 leaves",
                        "Fresh ginger \u2013 \u00bd inch",
                        "Water \u2013 220 ml",
                        "Unsalted pumpkin seeds \u2013 10 g (approximately 1 tablespoon)"
                ),
                "Traditionally used in Ayurveda, Tulsi (Holy Basil) is valued for its warming and wellness-supporting properties. Ginger is traditionally used to support digestion and adds a warming flavour. Pumpkin seeds provide plant-based protein, healthy fats, zinc and other minerals that contribute to normal immune function and overall nutritional health.",
                "Rasa: Katu/Tikta (infusion) | Virya: Ushna (Warming) | Dosha: Traditional Warming Herbal Preparation"
        );
    }

    private MealItemDTO buildBarleyUpmaFromIfct(MealType slot) {
        double[][] fallbackIfct = {
                {50.0, 354.0, 12.5, 73.5, 2.3, 17.3, 3.6, 33.0, 19.0},
                {60.0, 15.0, 0.6, 3.4, 0.1, 0.6, 0.2, 26.0, 6.0},
                {30.0, 48.0, 0.9, 10.6, 0.2, 4.4, 1.0, 34.0, 19.0},
                {2.0, 64.0, 7.4, 4.5, 1.1, 16.8, 0.9, 659.0, 93.0},
                {3.0, 67.0, 2.3, 12.3, 0.9, 2.4, 3.5, 20.0, 11.0},
                {1.5, 510.0, 19.5, 16.8, 40.2, 14.1, 13.5, 402.0, 162.0},
                {2.5, 899.0, 0.0, 0.0, 99.5, 0.0, 0.0, 2.0, 0.0}
        };
        String[] codes = {"IFCT-A008", "IFCT-C005", "IFCT-C015", "IFCT-C007", "IFCT-H005", "IFCT-H009", "IFCT-F001"};
        return buildWeightedMealFromRawFood(
                slot,
                codes,
                fallbackIfct,
                "Steamed Barley (Jav) Vegetable Upma",
                "Roasted pearled barley cooked with bottle gourd, carrots, curry leaves, mustard seeds and fresh ginger for a fibre-rich, nutritious breakfast.",
                "1 medium bowl (~200 g cooked: 50 g dry barley + 90 g vegetables + spices + optional \u00bd tsp ghee)",
                28.0,
                "TRIDOSHA",
                List.of(
                        "Pearled barley (Jav) \u2013 50 g",
                        "Bottle gourd \u2013 60 g",
                        "Carrots \u2013 30 g",
                        "Curry leaves \u2013 2 g",
                        "Fresh ginger \u2013 3 g",
                        "Mustard seeds \u2013 1.5 g",
                        "A2 cow ghee (optional) \u2013 2.5 g (\u00bd tsp)",
                        "Rock salt (limited quantity) \u2013 ~1.5 g",
                        "Water \u2013 125 ml"
                ),
                "Pearled barley provides beta-glucan soluble fibre, which supports healthy cholesterol levels and may help moderate post-meal blood glucose. Bottle gourd and carrots contribute dietary fibre and micronutrients.",
                "Rasa: Kashaya/Madhura | Virya: Shita (Cooling) | Contains Gluten | Sodium & Ghee Adjustable"
        );
    }

    private MealItemDTO buildRagiPorridgeFromIfct(MealType slot) {
        double[][] fallbackIfct = {
                {30.0, 336.0, 7.3, 72.0, 1.3, 11.5, 3.9, 344.0, 18.3, 1.0, 1.0, 0.0},
                {10.0, 579.0, 21.2, 21.6, 49.9, 12.5, 3.7, 269.0, 44.0, 1.0, 1.0, 0.0},
                {0.5, 311.0, 10.8, 68.5, 6.7, 28.0, 14.0, 383.0, 0.0, 1.0, 1.0, 0.0},
                {240.0, 15.0, 0.6, 0.6, 1.2, 0.2, 0.3, 187.5, 0.0, 1.0, 1.0, 41.7},
                {2.5, 899.0, 0.0, 0.0, 99.5, 0.0, 0.0, 2.0, 0.0, 1.0, 1.0, 15.0}
        };
        String[] codes = {"IFCT-A005", "IFCT-G002", "IFCT-H010", "IFCT-E006", "IFCT-F001"};
        return buildWeightedMealFromRawFood(
                slot,
                codes,
                fallbackIfct,
                "Calcium-Rich Warm Ragi (Finger Millet) Porridge",
                "Freshly prepared sprouted finger millet cooked gently with water or unsweetened fortified almond milk, aromatic green cardamom and soaked almonds.",
                "1 warm bowl: 30 g sprouted ragi + 240 ml unsweetened fortified almond milk (or water) + 10 g soaked almonds + optional \u00bd tsp ghee | Magnesium: 92.4 mg, Vitamin D: 2.5 \u00b5g",
                25.0,
                "VATA",
                List.of(
                        "Sprouted Ragi Flour \u2013 30 g (3 tablespoons)",
                        "Unsweetened fortified almond milk or water \u2013 240 ml (+ 60 ml water for slurry)",
                        "Soaked and peeled almonds \u2013 10 g",
                        "Green Cardamom \u2013 0.5 g",
                        "Optional small quantity of A2 ghee \u2013 2.5 g (\u00bd tsp)"
                ),
                "Ragi naturally provides calcium and dietary fibre, while almonds contribute healthy fats, magnesium and additional nutrients. Warm preparation and aromatic cardamom complement traditional Vata-friendly dietary principles.",
                "Rasa: Madhura/Kashaya | Virya: Shita (Cooling, served warm) | Dosha: Vata-Friendly Breakfast"
        );
    }

    private MealItemDTO buildMoongSpinachCheelaFromIfct(MealType slot) {
        double[][] fallbackIfct = {
                {60.0, 348.0, 24.5, 59.9, 1.2, 8.2, 3.9, 75.0, 140.0},
                {50.0, 26.0, 2.0, 2.9, 0.7, 2.5, 1.1, 73.0, 142.0},
                {1.0, 375.0, 17.8, 44.2, 22.3, 10.5, 66.4, 931.0, 10.0},
                {3.0, 67.0, 2.3, 12.3, 0.9, 2.4, 3.5, 20.0, 11.0},
                {10.0, 44.0, 3.3, 4.9, 0.6, 5.9, 8.6, 200.0, 114.0},
                {15.0, 31.0, 3.3, 3.7, 0.6, 4.4, 1.4, 91.0, 95.0},
                {5.0, 22.0, 0.4, 6.9, 0.2, 0.3, 0.1, 6.0, 20.0},
                {4.0, 899.0, 0.0, 0.0, 99.5, 0.0, 0.0, 2.0, 0.0}
        };
        String[] codes = {"IFCT-B001", "IFCT-C002", "IFCT-H001", "IFCT-H005", "IFCT-C004", "IFCT-C003", "IFCT-D012", "IFCT-F001"};
        return buildWeightedMealFromRawFood(
                slot,
                codes,
                fallbackIfct,
                "Yellow Moong Dal & Spinach Cheela with Mint Chutney",
                "Savory golden crepes prepared from soaked yellow moong dal batter, fresh spinach, ginger and cumin, served with refreshing coriander-mint chutney.",
                "2 medium cheelas (from 60 g dry moong dal + 50 g spinach + 4 g ghee) + 2 tbsp coriander-mint chutney | Magnesium: 172.4 mg, Vitamin C: 39.6 mg",
                32.0,
                "TRIDOSHA",
                List.of(
                        "Yellow Moong Dal \u2013 60 g (dry weight, soaked 3 hrs)",
                        "Fresh Spinach (Palak) \u2013 50 g",
                        "Cumin Seeds (Jeera) \u2013 1 g",
                        "Fresh Ginger \u2013 3 g",
                        "Fresh Mint Leaves \u2013 10 g",
                        "Fresh Coriander Leaves \u2013 15 g",
                        "Lemon Juice (optional) \u2013 5 ml",
                        "Water \u2013 ~105 ml",
                        "Pink Salt (limited quantity) \u2013 ~1.5 g",
                        "Measured Ghee \u2013 4 g (~1 tsp)"
                ),
                "Yellow moong dal provides plant-based protein and dietary fibre. Spinach contributes folate, non-heme iron and other micronutrients. Fresh lemon juice provides vitamin C, which can improve non-heme iron absorption.",
                "Rasa: Kashaya/Tikta | Virya: Shita (Cooling) | Measured Sodium & Ghee | Cook Thoroughly"
        );
    }

    private MealItemDTO buildMethiOatsIdliFromIfct(MealType slot) {
        double[][] fallbackIfct = {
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
        };
        String[] codes = {
                "IFCT-A009", "IFCT-C001", "IFCT-E003", "IFCT-H009", "IFCT-C007",
                "IFCT-F001", "IFCT-B004", "IFCT-C005", "IFCT-H004", "IFCT-H011"
        };
        return buildWeightedMealFromRawFood(
                slot,
                codes,
                fallbackIfct,
                "Steamed Methi & Oats Idli with Vegetable Sambar",
                "Soft steamed cakes prepared using roasted rolled oats, fresh fenugreek leaves and plain yogurt, served with mild turmeric and bottle gourd lentil sambar.",
                "Complete meal (3 steamed oats-methi idlis + 1 katori 150 ml vegetable sambar) | Beta-glucan: 1.5 g, Sodium: 432.6 mg (incl. 1 g limited salt)",
                30.0,
                "KAPHA",
                List.of(
                        "Idli: Rolled Oats \u2013 40 g",
                        "Idli: Fresh Methi Leaves \u2013 20 g",
                        "Idli: Plain Unsweetened Yogurt (40 g) or Water",
                        "Idli: Mustard Seeds \u2013 1 g & Curry Leaves \u2013 1.5 g",
                        "Idli: Measured Ghee or Oil \u2013 3 g",
                        "Sambar: Tur Dal \u2013 20 g (dry)",
                        "Sambar: Bottle Gourd \u2013 50 g",
                        "Sambar: Turmeric \u2013 0.5 g & Sambar Spice \u2013 1.5 g",
                        "Water (~140 ml total) & Limited Salt (~1.0 g split)"
                ),
                "Oats provide beta-glucan soluble fibre, which can support healthy LDL cholesterol levels. Fenugreek leaves contribute dietary fibre, folate and micronutrients, while tur dal provides plant-based protein.",
                "Rasa: Tikta/Kashaya | Virya: Ushna/Sama | Beta-Glucan & Sodium Accounted | Cook Thoroughly"
        );
    }

    private MealItemDTO buildRedRicePohaFromIfct(MealType slot) {
        double[][] fallbackIfct = {
                {50.0, 350.0, 7.4, 77.3, 1.2, 3.5, 4.5, 9.0, 10.0},
                {40.0, 81.0, 7.3, 11.9, 0.4, 6.3, 1.5, 25.0, 65.0},
                {2.0, 64.0, 7.4, 4.5, 1.1, 16.8, 0.9, 659.0, 93.0},
                {1.0, 375.0, 17.8, 44.2, 22.3, 10.5, 66.4, 931.0, 10.0},
                {1.0, 510.0, 19.5, 16.8, 40.2, 14.1, 13.5, 402.0, 162.0},
                {8.0, 31.0, 3.3, 3.7, 0.6, 4.4, 1.4, 91.0, 95.0},
                {0.5, 349.0, 7.8, 69.9, 9.9, 21.1, 41.4, 183.0, 0.0},
                {4.5, 884.0, 0.0, 0.0, 100.0, 0.0, 0.0, 0.0, 0.0},
                {5.0, 22.0, 0.4, 6.9, 0.2, 0.3, 0.1, 6.0, 20.0}
        };
        String[] codes = {
                "IFCT-A010", "IFCT-C016", "IFCT-C007", "IFCT-H001", "IFCT-H009",
                "IFCT-C003", "IFCT-H004", "IFCT-F002", "IFCT-D012"
        };
        MealItemDTO dto = buildWeightedMealFromRawFood(
                slot,
                codes,
                fallbackIfct,
                "Red Rice Poha with Steamed Peas & Curry Leaves",
                "Light and flavourful flattened red rice tempered with mustard seeds, cumin, green peas and fresh coriander using a measured quantity of cold-pressed oil.",
                "1 generous bowl (~200 g cooked: 50 g red rice flakes + 40 g green peas + 1 tsp oil + ~1 g limited pink salt) | Magnesium: 63.8 mg, Sodium: 399.0 mg",
                24.0,
                "PITTA",
                List.of(
                        "Red Rice Flakes \u2013 50 g",
                        "Green Peas \u2013 40 g",
                        "Curry Leaves \u2013 2 g",
                        "Cumin Seeds \u2013 1 g",
                        "Mustard Seeds \u2013 1 g",
                        "Fresh Coriander \u2013 8 g",
                        "Turmeric \u2013 0.5 g",
                        "Cold-Pressed Oil \u2013 4.5 g (1 tsp)",
                        "Pink Salt (limited quantity) \u2013 ~1.0 g",
                        "Lemon Juice (optional) \u2013 5 ml"
                ),
                "Red rice flakes provide carbohydrates for energy, while green peas contribute plant protein, fibre and micronutrients. Curry leaves, cumin and coriander add flavour and complement traditional Ayurvedic meal preparation.",
                "Rasa: Madhura/Kashaya | Virya: Shita (Cooling) | Certified Gluten-Free Only for Celiac | Dairy-Free | Nut-Free"
        );
        dto.setIsGlutenFree(true);
        dto.setIsDairyFree(true);
        dto.setIsNutFree(true);
        return dto;
    }

    private MealItemDTO buildMissiRotiFromIfct(MealType slot) {
        double[][] fallbackIfct = {
                {60.0, 329.0, 21.6, 46.7, 5.3, 15.2, 6.1, 46.0, 182.0},
                {60.0, 15.0, 0.6, 3.4, 0.1, 0.6, 0.2, 26.0, 6.0},
                {1.0, 357.0, 15.9, 24.5, 21.1, 20.6, 12.5, 1420.0, 0.0},
                {20.0, 31.0, 3.3, 3.7, 0.6, 4.4, 1.4, 91.0, 95.0},
                {0.5, 349.0, 7.8, 69.9, 9.9, 21.1, 41.4, 183.0, 0.0},
                {4.0, 899.0, 0.0, 0.0, 99.5, 0.0, 0.0, 2.0, 0.0},
                {5.0, 44.0, 3.3, 4.9, 0.6, 5.9, 8.6, 200.0, 114.0},
                {5.0, 22.0, 0.4, 6.9, 0.2, 0.3, 0.1, 6.0, 20.0}
        };
        String[] codes = {
                "IFCT-B006", "IFCT-C005", "IFCT-H008", "IFCT-C003",
                "IFCT-H004", "IFCT-F001", "IFCT-C004", "IFCT-D012"
        };
        return buildWeightedMealFromRawFood(
                slot,
                codes,
                fallbackIfct,
                "Besan & Bottle Gourd (Lauki) Missi Roti with Coriander Dip",
                "Protein-rich chickpea flour flatbread blended with freshly grated bottle gourd, coriander and ajwain, served with a refreshing coriander dip.",
                "2 medium missi rotis (60 g besan + 60 g lauki + 4 g ghee) + coriander dip | Sat. Fat: 3.3 g, Magnesium: 89.1 mg | Optional GERD mode: omit mint/lemon, reduce ajwain",
                28.0,
                "PITTA",
                List.of(
                        "Missi Roti: Besan (Chickpea Flour) \u2013 60 g",
                        "Missi Roti: Fresh Bottle Gourd (Lauki) \u2013 60 g",
                        "Missi Roti: Ajwain Seeds \u2013 1 g & Turmeric \u2013 0.5 g",
                        "Missi Roti: Fresh Coriander \u2013 5 g & Measured Ghee \u2013 4 g",
                        "Missi Roti: Water (~45 ml) & Limited Salt (~1.0 g)",
                        "Coriander Dip: Fresh Coriander \u2013 15 g & Water (~20 ml)",
                        "Coriander Dip: Fresh Mint Leaves (optional) \u2013 5 g",
                        "Coriander Dip: Lemon Juice (optional) \u2013 5 ml"
                ),
                "Chickpea flour provides plant-based protein, fibre and minerals, while bottle gourd contributes moisture and additional nutrients. Coriander and ajwain add flavour and complement traditional Ayurvedic meal preparation.",
                "Rasa: Kashaya/Madhura | Virya: Shita (Cooling) | Dosha: Pitta Dosha Friendly | GERD Spice-Adjustable"
        );
    }

    private MealItemDTO buildQuinoaMoongPohaFromIfct(MealType slot) {
        double[][] fallbackIfct = {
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
        };
        String[] codes = {
                "IFCT-A011", "IFCT-A010", "IFCT-B007", "IFCT-C007", "IFCT-D012",
                "IFCT-H004", "IFCT-H009", "IFCT-C015", "IFCT-C016", "IFCT-C003"
        };
        MealItemDTO dto = buildWeightedMealFromRawFood(
                slot,
                codes,
                fallbackIfct,
                "Vegetable Quinoa & Sprouted Moong Poha",
                "Steamed quinoa and thick flattened rice tossed with sprouted moong, carrots, green peas, mustard seeds, curry leaves, turmeric, fresh lemon and cilantro.",
                "1 bowl (~200 g cooked: 30 g quinoa + 30 g thick poha + 50 g sprouted moong + veggies) | Vitamin C: 33.2 mg",
                38.0,
                "TRIDOSHA",
                List.of(
                        "Quinoa \u2013 30 g",
                        "Thick flattened rice (Poha) \u2013 30 g",
                        "Sprouted moong \u2013 50 g",
                        "Curry leaves \u2013 2 g",
                        "Lemon \u2013 10 ml",
                        "Turmeric \u2013 0.5 g",
                        "Mustard seeds \u2013 1 g",
                        "Carrots \u2013 25 g",
                        "Green peas \u2013 25 g",
                        "Cilantro \u2013 8 g"
                ),
                "Provides plant-based protein, dietary fiber and essential nutrients. Lemon contributes vitamin C, which supports the absorption of non-heme iron from plant-based foods.",
                "Rasa: Madhura/Amla | Virya: Shita (Cooling) | Certified Gluten-Free Only for Celiac | Tridosha Friendly"
        );
        dto.setIsGlutenFree(true);
        dto.setIsDairyFree(true);
        dto.setIsNutFree(true);
        return dto;
    }

    private MealItemDTO buildDaliaCarrotPorridgeFromIfct(MealType slot) {
        double[][] fallbackIfct = {
                {55.0, 346.0, 11.8, 71.2, 1.5, 12.5, 5.3, 41.0, 36.6},
                {40.0, 48.0, 0.9, 10.6, 0.2, 4.4, 1.0, 34.0, 19.0},
                {3.5, 899.0, 0.0, 0.0, 99.5, 0.0, 0.0, 2.0, 0.0},
                {1.0, 375.0, 17.8, 44.2, 22.3, 10.5, 66.4, 931.0, 10.0},
                {3.0, 67.0, 2.3, 12.3, 0.9, 2.4, 3.5, 20.0, 11.0}
        };
        String[] codes = {"IFCT-A001", "IFCT-C015", "IFCT-F001", "IFCT-H001", "IFCT-H005"};
        MealItemDTO dto = buildWeightedMealFromRawFood(
                slot,
                codes,
                fallbackIfct,
                "Warm Broken Wheat (Dalia) & Carrot Porridge",
                "Coarse whole wheat broken grains simmered in water with thoroughly washed grated carrots, A2 cow ghee, jeera, ginger, and minimal rock salt or cardamom.",
                "1 warm bowl (~220 g cooked: 55 g whole wheat dalia + 40 g carrot + 3.5 g ghee + spices + water)",
                22.0,
                "VATA",
                List.of(
                        "Whole Wheat Dalia \u2013 55 g",
                        "Carrot \u2013 40 g",
                        "Jeera (Cumin) \u2013 1 g",
                        "Ginger \u2013 3 g",
                        "A2 Cow Ghee \u2013 3.5 g",
                        "Rock Salt or Cardamom \u2013 0.5 g",
                        "Water \u2013 ~300 ml"
                ),
                "A warm whole-grain porridge providing dietary fiber and carbohydrates. Carrots contribute beta-carotene, while ginger and cumin add flavor. Its fiber content may support bowel regularity when accompanied by adequate fluid intake.",
                "Rasa: Madhura | Virya: Ushna/Sama | Contains Wheat Gluten (Unsuitable for Celiac / Wheat Allergy) | Vata Friendly"
        );
        dto.setIsGlutenFree(false);
        dto.setIsDairyFree(false);
        dto.setIsNutFree(true);
        return dto;
    }

    private MealItemDTO buildEggWhiteBhurjiFromIfct(MealType slot) {
        double[][] fallbackIfct = {
                {100.0, 52.0, 10.9, 0.7, 0.2, 0.0, 0.1, 7.0, 4.0, 1.0, 1.0, 0.0, 0.09},
                {50.0, 26.0, 2.0, 2.9, 0.7, 2.5, 1.1, 73.0, 142.0},
                {40.0, 349.0, 10.4, 72.6, 1.9, 10.2, 4.1, 25.0, 20.0},
                {0.5, 349.0, 7.8, 69.9, 9.9, 21.1, 41.4, 183.0, 0.0},
                {1.0, 375.0, 17.8, 44.2, 22.3, 10.5, 66.4, 931.0, 10.0},
                {4.0, 884.0, 0.0, 0.0, 100.0, 0.0, 0.0, 0.0, 0.0}
        };
        String[] codes = {"IFCT-E007", "IFCT-C002", "IFCT-A004", "IFCT-H004", "IFCT-H001", "IFCT-F002"};
        MealItemDTO dto = buildWeightedMealFromRawFood(
                slot,
                codes,
                fallbackIfct,
                "Herb-Spiced Egg White & Spinach Bhurji with Jowar Toast",
                "Fluffy scrambled egg whites with chopped fresh spinach, turmeric and jeera, served alongside warm jowar bhakri prepared using a measured teaspoon of cold-pressed cooking oil or ghee.",
                "3 egg whites (100 g) + 50 g spinach bhurji + 1 medium jowar bhakri (40 g flour) + 4 g oil/ghee",
                40.0,
                "KAPHA",
                List.of(
                        "Egg Whites (3) \u2013 100 g",
                        "Fresh Spinach \u2013 50 g",
                        "Jowar Flour / Pre-cooked Jowar Bhakri \u2013 40 g (1 medium bhakri)",
                        "Turmeric \u2013 0.5 g",
                        "Jeera (Cumin Powder) \u2013 1 g",
                        "Cold-Pressed Cooking Oil or Ghee \u2013 4 g (~1 tsp)"
                ),
                "Provides high-quality egg-white protein to support muscle maintenance and satiety. Spinach contributes folate, iron and other micronutrients, while jowar provides complex carbohydrates and dietary fiber. This balanced combination can support overall nutritional needs.",
                "Diet Type: Eggetarian | Gluten Status: Naturally gluten-free if pure jowar flour is protected from cross-contamination"
        );
        dto.setIsGlutenFree(true);
        dto.setIsDairyFree(true);
        dto.setIsNutFree(true);
        return dto;
    }

    private MealItemDTO buildMoongEggOmeletteFromIfct(MealType slot) {
        double[][] fallbackIfct = {
                {100.0, 52.0, 10.9, 0.7, 0.2, 0.0, 0.1, 7.0, 4.0, 1.0, 1.0, 0.0, 0.09},
                {25.0, 348.0, 24.5, 59.9, 1.2, 8.2, 3.9, 75.0, 140.0},
                {30.0, 346.0, 11.8, 71.2, 1.5, 12.5, 5.3, 41.0, 36.6},
                {8.0, 31.0, 3.3, 3.7, 0.6, 4.4, 1.4, 91.0, 95.0},
                {1.0, 375.0, 17.8, 44.2, 22.3, 10.5, 66.4, 931.0, 10.0},
                {4.5, 884.0, 0.0, 0.0, 100.0, 0.0, 0.0, 0.0, 0.0}
        };
        String[] codes = {"IFCT-E007", "IFCT-B001", "IFCT-A001", "IFCT-C003", "IFCT-H001", "IFCT-F002"};
        MealItemDTO dto = buildWeightedMealFromRawFood(
                slot,
                codes,
                fallbackIfct,
                "Moong & Egg White Omelette with Fresh Coriander & Phulka",
                "Protein-rich omelette whisked with 3 egg whites, soaked ground yellow moong dal batter, cumin powder and fresh coriander, prepared with measured oil or ghee alongside 1 soft whole wheat phulka.",
                "1 omelette (3 egg whites = 100 g + 25 g moong dal + 4.5 g oil/ghee) + 1 medium phulka (30 g atta)",
                38.0,
                "TRIDOSHA",
                List.of(
                        "Egg Whites (3) \u2013 100 g",
                        "Yellow Moong Dal (2 tbsp, soaked & ground) \u2013 25 g dry",
                        "Fresh Coriander \u2013 8 g",
                        "Cumin Powder \u2013 1 g",
                        "Whole Wheat Atta (1 medium phulka) \u2013 30 g",
                        "Cooking Oil or Ghee \u2013 4.5 g (~1 tsp)",
                        "Water (for dough & batter) \u2013 ~45 ml"
                ),
                "Combines high-quality egg-white protein with plant-based protein from yellow moong dal. Fresh coriander and cumin add flavor, while whole wheat phulka provides carbohydrates and energy. This balanced combination can support muscle maintenance and overall nutritional needs.",
                "Diet Type: Eggetarian | Gluten Status: Contains Gluten (Whole Wheat Phulka) | Main Protein: Egg Whites & Yellow Moong Dal"
        );
        dto.setIsGlutenFree(false);
        dto.setIsDairyFree(true);
        dto.setIsNutFree(true);
        return dto;
    }

    private MealItemDTO buildTridoshicKhichdiFromIfct(MealType slot) {
        double[][] fallbackIfct = {
                {40.0, 348.0, 24.5, 59.9, 1.2, 8.2, 3.9, 75.0, 140.0},
                {40.0, 350.0, 7.5, 78.2, 0.5, 2.8, 1.0, 10.0, 8.0},
                {100.0, 15.0, 0.6, 3.4, 0.1, 0.6, 0.2, 26.0, 6.0},
                {7.5, 899.0, 0.0, 0.0, 99.5, 0.0, 0.0, 2.0, 0.0, 1.0, 1.0, 15.0, 0.0},
                {1.5, 375.0, 17.8, 44.2, 22.3, 10.5, 66.4, 931.0, 10.0},
                {1.0, 349.0, 7.8, 69.9, 9.9, 21.1, 41.4, 183.0, 0.0},
                {0.2, 297.0, 4.0, 67.8, 1.1, 4.1, 39.4, 690.0, 0.0}
        };
        String[] codes = {"IFCT-B001", "IFCT-A002", "IFCT-C005", "IFCT-F001", "IFCT-H001", "IFCT-H004", "IFCT-H012"};
        MealItemDTO dto = buildWeightedMealFromRawFood(
                slot,
                codes,
                fallbackIfct,
                "Tridoshic Moong Dal Khichdi with Steamed Lauki & Cow Ghee",
                "A traditional khichdi prepared with equal parts (by dry weight) split yellow moong dal and aged parboiled rice cooked with bottle gourd (lauki), cumin seeds, turmeric, hing, limited rock salt, and measured A2 cow ghee.",
                "1 bowl (~360 g cooked: 40 g dry moong dal + 40 g dry aged parboiled rice + 100 g lauki + 1 tsp (5 g) tempering ghee + 1/2 tsp (2.5 g) topping ghee + limited salt)",
                45.0,
                "TRIDOSHA",
                List.of(
                        "Split Yellow Moong Dal \u2013 40 g dry (equal part by dry weight)",
                        "Aged Parboiled Rice \u2013 40 g dry (equal part by dry weight)",
                        "Bottle Gourd (Lauki) \u2013 100 g",
                        "A2 Cow Ghee (for tempering) \u2013 5 g (1 tsp)",
                        "A2 Cow Ghee (for topping) \u2013 2.5 g (1/2 tsp)",
                        "Cumin Seeds \u2013 1.5 g (~1/2 tsp)",
                        "Turmeric \u2013 1 g (~1/3 tsp)",
                        "Hing (Asafoetida) \u2013 0.2 g (pinch; certified GF if avoiding gluten)",
                        "Rock Salt \u2013 1 g (~1/5 tsp, limited quantity)",
                        "Water \u2013 650 ml (~2.75 cups)"
                ),
                "A traditional Ayurvedic-style khichdi combining yellow moong dal, rice and bottle gourd. Provides plant-based protein, carbohydrates and some dietary fiber. Its soft, thoroughly cooked texture may be easier to tolerate for some individuals. Ghee adds flavor and fat, while portion size should be considered for blood glucose management.",
                "Diet Type: Vegetarian | Gluten Status: Gluten-Free (if all ingredients including hing are uncontaminated) | Main Protein Source: Yellow Moong Dal | Conditional: Limit salt (HTN); monitor carbs/portion (Diabetes)"
        );
        dto.setIsGlutenFree(true);
        dto.setIsDairyFree(false);
        dto.setIsNutFree(true);
        return dto;
    }

    private MealItemDTO buildJowarBhakriUsalFromIfct(MealType slot) {
        double[][] fallbackIfct = {
                {60.0, 349.0, 10.4, 72.6, 1.9, 10.2, 4.1, 25.0, 20.0},
                {35.0, 348.0, 24.5, 59.9, 1.2, 8.2, 3.9, 75.0, 140.0},
                {50.0, 98.0, 3.5, 4.7, 4.3, 0.0, 0.1, 121.0, 7.0, 1.0, 1.0, 10.0, 0.4},
                {3.0, 884.0, 0.0, 0.0, 100.0, 0.0, 0.0, 0.0, 0.0},
                {1.0, 510.0, 19.5, 16.8, 40.2, 14.1, 13.5, 402.0, 162.0},
                {2.0, 64.0, 7.4, 4.5, 1.1, 16.8, 0.9, 659.0, 93.0},
                {3.0, 67.0, 2.3, 12.3, 0.9, 2.4, 3.5, 20.0, 11.0},
                {0.5, 349.0, 7.8, 69.9, 9.9, 21.1, 41.4, 183.0, 0.0},
                {1.5, 375.0, 17.8, 44.2, 22.3, 10.5, 66.4, 931.0, 10.0},
                {3.0, 44.0, 3.3, 4.9, 0.6, 5.9, 8.6, 200.0, 114.0}
        };
        String[] codes = {"IFCT-A004", "IFCT-B001", "IFCT-E003", "IFCT-F002", "IFCT-H009", "IFCT-C007", "IFCT-H005", "IFCT-H004", "IFCT-H001", "IFCT-C004"};
        MealItemDTO dto = buildWeightedMealFromRawFood(
                slot,
                codes,
                fallbackIfct,
                "Jowar (Sorghum) Bhakri with Sprouted Moong Usal & Takra",
                "Flatbreads prepared from sorghum flour served with thoroughly cooked sprouted yellow moong usal tempered with mustard seeds, curry leaves and ginger, paired with unsweetened mint-cumin buttermilk (Takra).",
                "2 jowar bhakris (60 g flour) + 1 katori thoroughly cooked moong usal (~75 g sprouted = 35 g dry + 3 g oil + limited salt) + 1 glass unsweetened Takra (50 g curd + 150 ml water)",
                42.0,
                "PITTA",
                List.of(
                        "Jowar Flour \u2013 60 g (2 bhakris)",
                        "Sprouted Yellow Moong \u2013 ~75 g sprouted (from 35 g dry, thoroughly cooked)",
                        "Mustard Seeds \u2013 1 g (~1/3 tsp)",
                        "Curry Leaves \u2013 2 g (8\u201310 leaves)",
                        "Fresh Ginger \u2013 3 g (~1/2 tsp grated)",
                        "Turmeric \u2013 0.5 g (~1/4 tsp)",
                        "Cumin Seeds / Roasted Cumin Powder \u2013 1.5 g (~1/2 tsp)",
                        "Fresh Curd (for Takra) \u2013 50 g (~1/4 cup pasteurized unsweetened curd)",
                        "Mint Leaves \u2013 3 g (~8 leaves, chopped for Takra)",
                        "Cooking Oil \u2013 3 g (~2/3 tsp measured)",
                        "Rock Salt \u2013 1 g (~1/5 tsp, limited quantity)",
                        "Water \u2013 ~325 ml total (55 ml dough + 120 ml usal + 150 ml Takra)"
                ),
                "Combines fiber-containing sorghum, plant-based protein from sprouted moong, and calcium-containing buttermilk. Sorghum provides complex carbohydrates and beneficial plant compounds, while moong contributes protein and fiber. This balanced meal can support overall nutritional needs when consumed in appropriate portions.",
                "Dosha Compatibility: Pitta-friendly (traditional Ayurvedic) | Diet Type: Vegetarian | Gluten Status: Naturally gluten-free (cross-contamination control required) | Clinical Suitability: PCOS, Celiac Disease; Conditional: Diabetes (carbs), High Cholesterol (use low-fat unsweetened Takra), Hypertension (limit salt)"
        );
        dto.setIsGlutenFree(true);
        dto.setIsDairyFree(false);
        dto.setIsNutFree(true);
        return dto;
    }

    private MealItemDTO buildPhulkaDalKarelaFromIfct(MealType slot) {
        double[][] fallbackIfct = {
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
        };
        String[] codes = {"IFCT-A001", "IFCT-B004", "IFCT-C009", "IFCT-C010", "IFCT-F002", "IFCT-H001", "IFCT-H009", "IFCT-C007", "IFCT-H004", "IFCT-H012"};
        MealItemDTO dto = buildWeightedMealFromRawFood(
                slot,
                codes,
                fallbackIfct,
                "Whole Wheat Phulkas with Tur Dal, Karela Poriyal & Cucumber",
                "Two puffed whole wheat phulkas served with cumin-hing tempered pigeon pea dal (tur dal), sautéed bitter gourd (karela poriyal), and sliced fresh cucumber.",
                "2 whole wheat phulkas (60 g atta) + 1 katori tur dal (35 g dry / ~150 g cooked) + karela poriyal (100 g) + fresh cucumber (60 g) + 4.5 g oil + limited salt",
                38.0,
                "KAPHA",
                List.of(
                        "Whole Wheat Atta \u2013 60 g (2 medium phulkas)",
                        "Tur Dal (Pigeon Pea) \u2013 35 g dry (Main Protein Source)",
                        "Bitter Gourd (Karela) \u2013 100 g",
                        "Fresh Cucumber \u2013 60 g",
                        "Cumin Seeds \u2013 1.5 g (~1/2 tsp)",
                        "Mustard Seeds \u2013 1 g (~1/3 tsp)",
                        "Curry Leaves \u2013 2 g (8\u201310 leaves)",
                        "Turmeric \u2013 0.5 g (~1/4 tsp)",
                        "Hing (Asafoetida) \u2013 0.2 g (pinch)",
                        "Rock Salt \u2013 1 g (~1/5 tsp, limited quantity)",
                        "Cooking Oil \u2013 4.5 g (~1 tsp measured)",
                        "Water \u2013 ~245 ml total (~45 ml dough + ~200 ml dal)"
                ),
                "Combines plant-based protein from tur dal, complex carbohydrates from whole wheat phulkas and fiber from karela and cucumber. Bitter gourd contains bioactive plant compounds, while the combination of pulses, whole grains and vegetables contributes to a balanced meal. Portion size should be considered for blood glucose management.",
                "Diet Type: Vegetarian | Gluten Status: Contains Gluten (Whole Wheat Phulkas; Excluded for Celiac/Wheat Allergy/Gluten-Free) | Main Protein Source: Tur Dal | Ayurvedic Taste: Tikta Rasa (Bitter) from Karela"
        );
        dto.setIsGlutenFree(false);
        dto.setIsDairyFree(true);
        dto.setIsNutFree(true);
        return dto;
    }

    private MealItemDTO buildBajraPalakDalFromIfct(MealType slot) {
        double[][] fallbackIfct = {
                {60.0, 361.0, 11.6, 67.5, 5.0, 11.5, 8.0, 42.0, 45.5},
                {35.0, 348.0, 24.5, 59.9, 1.2, 8.2, 3.9, 75.0, 140.0},
                {75.0, 26.0, 2.0, 2.9, 0.7, 2.5, 1.1, 73.0, 142.0},
                {60.0, 48.0, 0.9, 10.6, 0.2, 4.4, 1.0, 34.0, 19.0},
                {5.0, 22.0, 0.4, 6.9, 0.2, 0.3, 0.1, 6.0, 20.0},
                {3.0, 67.0, 2.3, 12.3, 0.9, 2.4, 3.5, 20.0, 11.0},
                {0.5, 349.0, 7.8, 69.9, 9.9, 21.1, 41.4, 183.0, 0.0},
                {1.5, 375.0, 17.8, 44.2, 22.3, 10.5, 66.4, 931.0, 10.0},
                {4.0, 884.0, 0.0, 0.0, 100.0, 0.0, 0.0, 0.0, 0.0}
        };
        String[] codes = {"IFCT-A003", "IFCT-B001", "IFCT-C002", "IFCT-C015", "IFCT-D012", "IFCT-H005", "IFCT-H004", "IFCT-H001", "IFCT-F002"};
        MealItemDTO dto = buildWeightedMealFromRawFood(
                slot,
                codes,
                fallbackIfct,
                "Bajra Roti with Palak Dal Tadka & Steamed Carrot Salad",
                "Two warm pearl millet (bajra) flatbreads paired with cumin-tempered spinach and yellow moong dal, served alongside steamed grated carrot salad tossed with fresh lemon juice.",
                "2 bajra rotis (60 g flour) + 1 katori palak moong dal (35 g dry dal + 75 g spinach + 4 g oil/ghee + limited salt) + steamed carrot salad (60 g carrot + 5 g lemon juice)",
                40.0,
                "VATA",
                List.of(
                        "Bajra Flour (Pearl Millet) \u2013 60 g (2 rotis; Iron Source)",
                        "Yellow Moong Dal \u2013 35 g dry (Main Protein Source)",
                        "Fresh Spinach (Palak) \u2013 75 g (Iron & Folate Source)",
                        "Fresh Carrots \u2013 60 g",
                        "Lemon Juice \u2013 5 g (~1 tsp; Vitamin C Source)",
                        "Fresh Ginger \u2013 3 g (~1/2 tsp)",
                        "Turmeric \u2013 0.5 g (~1/4 tsp)",
                        "Cumin Seeds \u2013 1.5 g (~1/2 tsp)",
                        "Cooking Oil or Ghee \u2013 4 g (~1 tsp)",
                        "Rock Salt \u2013 1 g (~1/5 tsp, limited quantity)",
                        "Water \u2013 ~260 ml total (~60 ml dough + ~200 ml dal & steam)"
                ),
                "Combines plant-based iron and folate from spinach and bajra with protein from yellow moong dal. Lemon provides vitamin C, which helps enhance the absorption of non-heme iron. Bajra and vegetables also contribute dietary fiber and minerals, supporting a balanced and varied diet.",
                "Diet Type: Vegetarian | Gluten Status: Naturally Gluten-free (subject to purity & cross-contamination control) | Highlights: Plant Iron (8.9 mg), Folate (195.7 mcg), Protein (18.0 g), Fiber (14.6 g), Vitamin C (25.6 mg) | Conditional Thyroid: Not a thyroid treatment or thyroid-supporting food"
        );
        dto.setIsGlutenFree(true);
        dto.setIsDairyFree(true);
        dto.setIsNutFree(true);
        return dto;
    }

    private MealItemDTO buildBrownRiceRasamFromIfct(MealType slot) {
        double[][] fallbackIfct = {
                {55.0, 354.0, 7.9, 76.0, 2.2, 3.5, 1.5, 12.0, 20.0},
                {35.0, 348.0, 24.5, 59.9, 1.2, 8.2, 3.9, 75.0, 140.0},
                {100.0, 13.0, 0.4, 3.0, 0.1, 1.1, 0.4, 19.0, 5.0},
                {2.0, 375.0, 17.8, 44.2, 22.3, 10.5, 66.4, 931.0, 10.0},
                {15.0, 31.0, 3.3, 3.7, 0.6, 4.4, 1.4, 91.0, 95.0},
                {0.5, 349.0, 7.8, 69.9, 9.9, 21.1, 41.4, 183.0, 0.0},
                {0.5, 251.0, 10.4, 64.0, 3.3, 25.3, 9.7, 443.0, 17.0},
                {2.0, 64.0, 7.4, 4.5, 1.1, 16.8, 0.9, 659.0, 93.0},
                {3.0, 884.0, 0.0, 0.0, 100.0, 0.0, 0.0, 0.0, 0.0}
        };
        String[] codes = {"IFCT-A012", "IFCT-B001", "IFCT-C017", "IFCT-H001", "IFCT-C003", "IFCT-H004", "IFCT-H013", "IFCT-C007", "IFCT-F002"};
        MealItemDTO dto = buildWeightedMealFromRawFood(
                slot,
                codes,
                fallbackIfct,
                "Steamed Brown Rice with Pumpkin Moong Dal & Coriander Rasam",
                "Steamed unpolished brown rice served with yellow moong dal and diced ash gourd (white pumpkin) stew alongside spiced coriander stalk rasam (1 serving).",
                "1 serving: ~165 g steamed brown rice (55 g dry) + ~160 g ash gourd moong dal (35 g dry dal + 100 g ash gourd) + ~180 ml coriander rasam + 3 g oil + limited salt (omit pepper for GERD milder preparation)",
                38.0,
                "TRIDOSHA",
                List.of(
                        "Unpolished Brown Rice \u2013 55 g dry (Main Carbohydrate Source)",
                        "Yellow Moong Dal \u2013 35 g dry (Main Protein Source)",
                        "Ash Gourd (White Pumpkin) \u2013 100 g diced",
                        "Cumin Seeds \u2013 2 g (~2/3 tsp)",
                        "Coriander Stalks \u2013 15 g",
                        "Turmeric \u2013 0.5 g (~1/4 tsp)",
                        "Black Pepper \u2013 0.5 g (~1/4 tsp; omit/reduce for milder GERD prep)",
                        "Curry Leaves \u2013 2 g (8\u201310 leaves)",
                        "Cooking Oil \u2013 3 g (~2/3 tsp measured)",
                        "Rock Salt \u2013 1 g (~1/5 tsp, limited quantity)",
                        "Water \u2013 ~500 ml total (120 ml rice + 180 ml dal + 200 ml rasam)"
                ),
                "Provides carbohydrates from brown rice, plant-based protein and fiber from yellow moong dal, and additional fiber and water content from ash gourd. Cumin, coriander and other mild spices add traditional flavor. This nourishing combination can contribute to a varied and balanced diet.",
                "Diet Type: Vegetarian | Dairy-Free: Yes | Gluten-Free: Yes (subject to purity & cross-contamination control) | Nut-Free: Yes (subject to sourcing & practices) | Main Protein: Yellow Moong Dal | Main Carb: Brown Rice | Conditional: GERD (allow milder prep without black pepper), Diabetes (~68 g carbs), Digestive Sensitivity (moong dal tolerance)"
        );
        dto.setIsGlutenFree(true);
        dto.setIsDairyFree(true);
        dto.setIsNutFree(true);
        return dto;
    }

    private MealItemDTO buildWeightedMealFromRawFood(
            MealType slot,
            String[] codes,
            double[][] fallbackIfct,
            String recipeTitle,
            String recipeDescription,
            String plannedPortion,
            double costInr,
            String suitableDosha,
            List<String> keyIngredients,
            String whyRecommended,
            String ayurvedicProperties) {
        double cal = 0, prot = 0, carbs = 0, fat = 0, fiber = 0, iron = 0, calc = 0, folate = 0, vitD = 0, vitB12 = 0;

        for (int idx = 0; idx < codes.length; idx++) {
            double retention = fallbackIfct[idx].length > 9 ? fallbackIfct[idx][9] : 1.0;
            double fiberRetention = fallbackIfct[idx].length > 10 ? fallbackIfct[idx][10] : retention;
            double factor = (fallbackIfct[idx][0] / 100.0) * retention;
            double fiberFactor = (fallbackIfct[idx][0] / 100.0) * fiberRetention;
            RawFoodComposition row = null;
            try {
                if (rawFoodRepository != null) {
                    row = rawFoodRepository.findByFoodCode(codes[idx]).orElse(null);
                }
            } catch (Exception ignored) {}

            cal += (row != null && row.getEnergyKcal() != null ? row.getEnergyKcal() : fallbackIfct[idx][1]) * factor;
            prot += (row != null && row.getProteinGrams() != null ? row.getProteinGrams() : fallbackIfct[idx][2]) * factor;
            carbs += (row != null && row.getCarbsGrams() != null ? row.getCarbsGrams() : fallbackIfct[idx][3]) * factor;
            fat += (row != null && row.getFatGrams() != null ? row.getFatGrams() : fallbackIfct[idx][4]) * factor;
            fiber += (row != null && row.getFiberGrams() != null ? row.getFiberGrams() : fallbackIfct[idx][5]) * fiberFactor;
            iron += (row != null && row.getIronMg() != null ? row.getIronMg() : fallbackIfct[idx][6]) * factor;
            calc += (row != null && row.getCalciumMg() != null ? row.getCalciumMg() : fallbackIfct[idx][7]) * factor;
            folate += (row != null && row.getFolateMcg() != null ? row.getFolateMcg() : fallbackIfct[idx][8]) * factor;
            double rowVitD = (row != null && row.getVitaminDIu() != null)
                    ? row.getVitaminDIu()
                    : (fallbackIfct[idx].length > 11 ? fallbackIfct[idx][11] : 0.0);
            vitD += rowVitD * factor;
            double rowVitB12 = (row != null && row.getVitaminB12Mcg() != null)
                    ? row.getVitaminB12Mcg()
                    : (fallbackIfct[idx].length > 12 ? fallbackIfct[idx][12] : 0.0);
            vitB12 += rowVitB12 * factor;
        }

        return MealItemDTO.builder()
                .mealType(slot)
                .recipeTitle(recipeTitle)
                .recipeDescription(recipeDescription)
                .plannedPortion(plannedPortion)
                .calories(round1(cal))
                .protein(round1(prot))
                .carbs(round1(carbs))
                .fat(round1(fat))
                .fiber(round1(fiber))
                .ironMg(round1(iron))
                .calciumMg(round1(calc))
                .vitaminB12Mcg(round1(vitB12))
                .vitaminDIu(round1(vitD))
                .folateMcg(round1(folate))
                .costInr(costInr)
                .suitableDosha(suitableDosha)
                .keyIngredients(keyIngredients)
                .whyRecommended(whyRecommended)
                .ayurvedicProperties(ayurvedicProperties)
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

    private boolean portionOrPropsContains(MealItemDTO item, String token) {
        String combined = ((item.getPlannedPortion() != null ? item.getPlannedPortion() : "") + " "
                + (item.getAyurvedicProperties() != null ? item.getAyurvedicProperties() : "")).toLowerCase();
        return combined.contains(token.toLowerCase());
    }

    private boolean isMeatFishDish(String hay) {
        return hay.contains("chicken") || hay.contains("fish") || hay.contains("salmon")
                || hay.contains("rohu") || hay.contains("mutton") || hay.contains("keema")
                || hay.contains("yakhni") || hay.contains("shorba") || hay.contains("poultry");
    }

    private boolean isEggDish(String hay) {
        return hay.contains("egg") && !hay.contains("eggplant");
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
        boolean prioritizeDietaryProtein = prefLower.contains("egg") || prefLower.contains("non");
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

                List<MealItemDTO> cycleDeck = new ArrayList<>(pool.size());
                cycleDeck.addAll(primaryTier);
                cycleDeck.addAll(secondaryTier);
                cycleDeck.addAll(tridoshaTier);

                if (prioritizeDietaryProtein) {
                    // Surface matching Non-Veg (meat/fish first, then egg) or Eggetarian (egg) dishes across all days & cycles
                    cycleDeck.sort((a, b) -> Integer.compare(
                            dietaryAffinityRank(b, prefLower), dietaryAffinityRank(a, prefLower)));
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
                    .isGlutenFree(template.getIsGlutenFree())
                    .isDairyFree(template.getIsDairyFree())
                    .isNutFree(template.getIsNutFree())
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
            boolean hasMeatFish = isMeatFishDish(hay);
            boolean hasEgg = isEggDish(hay);
            boolean hasDairy = hay.contains("milk") || hay.contains("curd") || hay.contains("dahi") || hay.contains("paneer")
                    || hay.contains("ghee") || hay.contains("takra") || hay.contains("buttermilk") || hay.contains("yogurt");

            if (pref.contains("vegan") && (hasMeatFish || hasEgg || hasDairy)) continue;
            if (pref.equals("vegetarian") && (hasMeatFish || hasEgg)) continue;
            if (pref.contains("eggetarian") && hasMeatFish) continue;
            if (pref.contains("gluten") && (Boolean.FALSE.equals(item.getIsGlutenFree())
                    || ((hay.contains("wheat") || hay.contains("phulka") || hay.contains("roti")
                    || hay.contains("chapati") || hay.contains("dalia") || hay.contains("barley") || hay.contains("jav"))
                    && !hay.contains("jowar") && !hay.contains("bajra") && !hay.contains("ragi")))) {
                continue;
            }

            // 2. Allergies filter
            boolean allergyConflict = false;
            for (String al : cleanAllergies) {
                if (al.contains("dairy") && hasDairy) { allergyConflict = true; break; }
                if ((al.contains("gluten") || al.contains("celiac") || al.contains("wheat")) && (Boolean.FALSE.equals(item.getIsGlutenFree())
                        || hay.contains("wheat") || hay.contains("phulka") || hay.contains("roti")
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
                if ((al.contains("contamination") || al.contains("cross-contamination") || al.contains("trace gluten"))
                        && (hay.contains("contamination") || portionOrPropsContains(item, "cross-contamination"))) {
                    allergyConflict = true; break;
                }
                if ((al.contains("legume") || al.contains("pulse") || al.contains("lentil"))
                        && (hay.contains("dal") || hay.contains("moong") || hay.contains("chana") || hay.contains("rajma"))) {
                    allergyConflict = true; break;
                }
                if (hay.contains(al)) { allergyConflict = true; break; }
            }
            if (allergyConflict) continue;

            // 3. Clinical safety exclusions
            if (dis.contains("celiac") && (Boolean.FALSE.equals(item.getIsGlutenFree()) || hay.contains("wheat") || hay.contains("dalia"))) continue;
            if (hasKidneyDisease && (hay.contains("coconut water") || hay.contains("spinach") || hay.contains("palak"))) continue;
            boolean hasAddedSweetener = hay.contains("jaggery") || hay.contains("honey")
                    || java.util.regex.Pattern.compile("\\bsweetened\\b").matcher(hay).find();
            if (dis.contains("diabet") && hasAddedSweetener) continue;
            if (dis.contains("thyroid") && sub.contains("hyper") && (hay.contains("kelp") || hay.contains("seaweed"))) continue;

            filtered.add(item);
        }

        if (filtered.isEmpty()) {
            filtered = rawPool;
        }

        // Strict Dosha alignment filter (always keep Egg / Non-Veg options available when requested)
        if (dosha != null && dosha != DoshaType.TRIDOSHA) {
            boolean keepAllProteinDishes = pref.contains("egg") || pref.contains("non");
            List<MealItemDTO> doshaAligned = filtered.stream()
                    .filter(item -> isStrictDoshaMatch(item, dosha, secondaryDosha)
                            || (keepAllProteinDishes && dietaryAffinityRank(item, pref) > 0))
                    .collect(Collectors.toList());
            if (!doshaAligned.isEmpty()) {
                filtered = doshaAligned;
            }
        }

        // Score by Dietary Affinity (when Eggetarian/Non-Vegetarian) + Primary/Secondary Dosha + Disease affinity
        filtered.sort((a, b) -> {
            int affinityCmp = Integer.compare(dietaryAffinityRank(b, pref), dietaryAffinityRank(a, pref));
            if (affinityCmp != 0) return affinityCmp;
            return Integer.compare(
                    scoreCandidate(b, dosha, secondaryDosha, dis),
                    scoreCandidate(a, dosha, secondaryDosha, dis));
        });
        return filtered;
    }

    private int scoreCandidate(MealItemDTO item, DoshaType primaryDosha, DoshaType secondaryDosha, String diseaseLower) {
        int score = 0;
        int rank = doshaTierRank(item, primaryDosha, secondaryDosha);
        if (rank == 1) score += 8;
        else if (rank == 2) score += 5;
        else score += 3;

        String rationale = (item.getWhyRecommended() != null ? item.getWhyRecommended() : "").toLowerCase();
        String portionAndIngredients = ((item.getPlannedPortion() != null ? item.getPlannedPortion() : "") + " "
                + (item.getKeyIngredients() != null ? String.join(" ", item.getKeyIngredients()) : "") + " "
                + (item.getAyurvedicProperties() != null ? item.getAyurvedicProperties() : "")).toLowerCase();
        boolean isConditionalCaution = rationale.contains("portion size should be considered")
                || rationale.contains("triggers")
                || rationale.contains("tolerance")
                || rationale.contains("varies")
                || portionAndIngredients.contains("conditional");

        if (!diseaseLower.isEmpty()) {
            if (diseaseLower.contains("diabet")) {
                Double carbs = item.getCarbs();
                Double fiber = item.getFiber();
                if (carbs != null && carbs <= 45.0) {
                    score += 3;
                } else if (carbs != null && carbs <= 55.0 && fiber != null && fiber >= 8.0) {
                    score += 2;
                } else if (carbs != null && carbs > 65.0) {
                    score -= 1; // High total carbohydrate load requires strict portion adjustment
                } else if (carbs != null && carbs > 58.0 && (fiber == null || fiber < 8.0)) {
                    score -= 2; // Higher carbohydrate load requires stricter portion control
                }
                if (!isConditionalCaution && (rationale.contains("glycemic") || rationale.contains("insulin") || rationale.contains("slows"))) {
                    score += 2;
                }
            }
            if (diseaseLower.contains("gerd")) {
                if (!isConditionalCaution && (rationale.contains("acidity") || rationale.contains("pitta") || rationale.contains("esophageal") || rationale.contains("cooling"))) {
                    score += 3;
                } else if (rationale.contains("tolerate") && item.getFat() != null && item.getFat() <= 9.0) {
                    score += 1; // Conditional fit depending on individual triggers and ghee tolerance
                }
            }
            if (diseaseLower.contains("ibs") && rationale.contains("tolerate")) {
                score += 1; // Conditional digestive tolerance; portion-sensitive
            }
            if (diseaseLower.contains("hypertens")) {
                if (portionAndIngredients.contains("limited") || portionAndIngredients.contains("no added salt")
                        || rationale.contains("sodium") || rationale.contains("pressure")
                        || rationale.contains("potassium") || rationale.contains("cardiac")) {
                    score += 3;
                }
            }
            if (diseaseLower.contains("anemia") && !rationale.contains("not an anemia")) {
                boolean hasIron = item.getIronMg() != null && item.getIronMg() >= 4.5;
                boolean hasFolate = item.getFolateMcg() != null && item.getFolateMcg() >= 100.0;
                boolean hasVitC = rationale.contains("vitamin c") || portionAndIngredients.contains("lemon") || portionAndIngredients.contains("amla");
                if (hasIron && hasFolate && hasVitC) score += 4;
                else if (hasIron) score += 2;
                else if (rationale.contains("iron") || rationale.contains("blood") || rationale.contains("rakta") || rationale.contains("vitamin c")) score += 2;
            }
            if (diseaseLower.contains("pcos") && (rationale.contains("insulin") || rationale.contains("hormone") || rationale.contains("inflammation"))) score += 3;
            if (diseaseLower.contains("obesity") && (rationale.contains("kapha") || rationale.contains("lekhana") || rationale.contains("satiety"))) score += 3;
            if (diseaseLower.contains("cholesterol")) {
                if (rationale.contains("lipid") || rationale.contains("soluble fiber")) score += 3;
                else if (item.getFat() != null && item.getFat() <= 8.0 && item.getFiber() != null && item.getFiber() >= 8.0) score += 1;
            }
            if (diseaseLower.contains("thyroid") && !portionAndIngredients.contains("not a thyroid")
                    && (rationale.contains("thyroid") || rationale.contains("endocrine") || rationale.contains("metabolic"))) score += 3;
        }
        return score;
    }

    private List<MealItemDTO> getMealPoolForSlot(MealType slot) {
        List<MealItemDTO> list = new ArrayList<>();

        if (slot == MealType.EARLY_MORNING || slot == MealType.MID_MORNING) {
            list.add(MealItemDTO.builder()
                    .mealType(slot)
                    .recipeTitle("Soaked Methi Seeds with Warm Water")
                    .recipeDescription("Overnight-soaked whole methi (fenugreek) seeds chewed thoroughly and taken with lukewarm clean drinking water.")
                    .plannedPortion("1 teaspoon (~3.7 g) whole methi seeds + 1 glass clean drinking water")
                    .calories(12.0).protein(0.9).carbs(2.2).fat(0.2).fiber(0.9).ironMg(1.2).calciumMg(6.5).vitaminB12Mcg(0.0).vitaminDIu(0.0).folateMcg(2.0).costInr(10.0)
                    .suitableDosha("KAPHA").keyIngredients(List.of("1 tsp (~3.7 g) whole methi seeds", "1 glass of clean drinking water"))
                    .whyRecommended("Traditionally used in Ayurveda, methi seeds are valued for their warming properties and digestive support. They contain soluble fibre that may support digestion and healthy blood glucose levels. Some studies suggest potential benefits for blood sugar and cholesterol management, although further research is needed.")
                    .ayurvedicProperties("Rasa: Tikta (Bitter) | Virya: Ushna (Warm) | Vipaka: Katu | Dosha: Vata-Kapha Balancing")
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(slot)
                    .recipeTitle("Overnight Soaked Black Raisins with Peeled Almonds")
                    .recipeDescription("Overnight soaked black raisins (~10 g) paired with whole almonds (~5 g) prepared in clean drinking water.")
                    .plannedPortion("6 black raisins (~10 g) + 4 whole almonds (~5 g)")
                    .calories(60.0).protein(1.4).carbs(8.8).fat(2.6).fiber(1.0).ironMg(0.4).calciumMg(18.0).vitaminB12Mcg(0.0).vitaminDIu(0.0).folateMcg(3.0).costInr(18.0)
                    .suitableDosha("PITTA").keyIngredients(List.of("6 black raisins (Munakka) \u2013 approximately 10 g", "4 whole almonds (Vatama) \u2013 approximately 5 g", "Clean drinking water"))
                    .whyRecommended("Traditionally used in Ayurveda, Draksha (raisins) is valued for its nourishing and cooling properties. Almonds provide healthy fats, plant-based protein and vitamin E. Together, they offer energy and some dietary fibre as part of a balanced diet.")
                    .ayurvedicProperties("Rasa: Madhura (Sweet) | Virya: Shita (Cooling) | Vipaka: Madhura | Dosha: Traditional Cooling & Nourishing Snack")
                    .build());

            list.add(buildAmlaMintInfusionFromIfct(slot));

            list.add(buildCoconutSabjaFromIfct(slot));

            list.add(buildJeeraAjwainWalnutsFromIfct(slot));

            list.add(buildPomegranateCuminFromIfct(slot));

            list.add(buildTulsiGingerPumpkinFromIfct(slot));
        } else if (slot == MealType.BREAKFAST) {
            list.add(buildBarleyUpmaFromIfct(slot));

            list.add(buildRagiPorridgeFromIfct(slot));

            list.add(buildMoongSpinachCheelaFromIfct(slot));

            list.add(buildMethiOatsIdliFromIfct(slot));

            list.add(buildRedRicePohaFromIfct(slot));

            list.add(buildMissiRotiFromIfct(slot));

            list.add(buildQuinoaMoongPohaFromIfct(slot));

            list.add(buildDaliaCarrotPorridgeFromIfct(slot));

            list.add(buildEggWhiteBhurjiFromIfct(slot));

            list.add(buildMoongEggOmeletteFromIfct(slot));

            list.add(MealItemDTO.builder()
                    .mealType(slot)
                    .recipeTitle("Poached Whole Eggs on Spiced Oats & Methi Porridge Bowl")
                    .recipeDescription("Warm creamy rolled oats simmered with chopped fenugreek leaves and cumin, topped with two freshly poached whole eggs and cracked pepper.")
                    .plannedPortion("2 poached whole eggs + 1 warm bowl spiced oats porridge (180g)")
                    .calories(335.0).protein(18.5).carbs(31.0).fat(13.8).fiber(5.8).ironMg(3.4).calciumMg(85.0).vitaminB12Mcg(1.1).vitaminDIu(82.0).folateMcg(62.0).costInr(42.0)
                    .suitableDosha("VATA").keyIngredients(List.of("Whole Eggs (2)", "Rolled Oats (40g)", "Fresh Methi Leaves", "Cumin", "Cracked Black Pepper"))
                    .whyRecommended("Diet Type: Eggetarian | Warm, moist whole eggs and oats deeply ground Vata while delivering bioavailable choline, Vitamin D, and Vitamin B12.")
                    .ayurvedicProperties("Diet Type: Eggetarian | Rasa: Madhura | Virya: Ushna (Warming) | Dosha: Vata Pacifying")
                    .isGlutenFree(true).isDairyFree(true).isNutFree(true)
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(slot)
                    .recipeTitle("Soft Boiled Eggs with Vegetable Ragi Idli & Coriander Chutney")
                    .recipeDescription("Two soft-boiled whole eggs paired with light steamed finger-millet (ragi) vegetable idlis and fresh coriander-mint chutney.")
                    .plannedPortion("2 boiled eggs + 2 steamed ragi idlis + 2 tbsp chutney")
                    .calories(315.0).protein(17.2).carbs(36.0).fat(10.8).fiber(5.2).ironMg(3.1).calciumMg(145.0).vitaminB12Mcg(1.1).vitaminDIu(80.0).folateMcg(54.0).costInr(40.0)
                    .suitableDosha("KAPHA").keyIngredients(List.of("Whole Eggs (2)", "Ragi Flour", "Oats", "Fresh Coriander", "Mint", "Ginger"))
                    .whyRecommended("Diet Type: Eggetarian | Oil-free steamed idlis paired with lean boiled eggs stimulate Kapha metabolism cleanly without sluggishness.")
                    .ayurvedicProperties("Diet Type: Eggetarian | Rasa: Madhura/Kashaya | Virya: Balanced Warm | Dosha: Kapha-Pitta Balancing")
                    .isGlutenFree(true).isDairyFree(true).isNutFree(true)
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(slot)
                    .recipeTitle("Herb-Scramble Whole Egg & Bottle Gourd Pesarattu with Mint Dip")
                    .recipeDescription("Crisp green moong pesarattu crêpe folded with lightly spiced whole egg scramble, grated lauki, and cooling mint chutney.")
                    .plannedPortion("1 moong pesarattu + 2 scrambled eggs + 2 tbsp mint dip")
                    .calories(330.0).protein(20.4).carbs(27.0).fat(13.5).fiber(5.6).ironMg(3.5).calciumMg(78.0).vitaminB12Mcg(1.0).vitaminDIu(78.0).folateMcg(76.0).costInr(44.0)
                    .suitableDosha("PITTA").keyIngredients(List.of("Whole Eggs (2)", "Green Moong Dal", "Bottle Gourd (Lauki)", "Fresh Mint", "Coriander"))
                    .whyRecommended("Diet Type: Eggetarian | Cooling moong dal and bottle gourd balance the warmth of whole eggs for gentle Pitta-safe morning protein.")
                    .ayurvedicProperties("Diet Type: Eggetarian | Rasa: Madhura/Kashaya | Virya: Balanced Cooling | Dosha: Pitta Pacifying")
                    .isGlutenFree(true).isDairyFree(true).isNutFree(true)
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(slot)
                    .recipeTitle("Steamed Chicken Keema & Mint Stuffed Jowar Paratha")
                    .recipeDescription("Hand-patted gluten-free jowar flatbread filled with moist ginger-mint minced lean chicken keema and toasted with 1 tsp A2 ghee.")
                    .plannedPortion("2 small stuffed jowar parathas (90g minced chicken + 50g jowar)")
                    .calories(360.0).protein(25.5).carbs(38.0).fat(10.5).fiber(6.2).ironMg(2.9).calciumMg(48.0).vitaminB12Mcg(0.6).vitaminDIu(8.0).folateMcg(38.0).costInr(68.0)
                    .suitableDosha("VATA").keyIngredients(List.of("Minced Chicken Breast", "Jowar Flour", "Fresh Mint", "Fresh Ginger", "Cumin", "A2 Ghee (1 tsp)"))
                    .whyRecommended("Diet Type: Non-Vegetarian | Mamsa-nourished lean poultry with warming ginger and jowar fuels Vata stamina without mid-morning hunger.")
                    .ayurvedicProperties("Diet Type: Non-Vegetarian | Rasa: Madhura/Katu | Virya: Ushna (Warm) | Dosha: Vata-Kapha Balancing")
                    .isGlutenFree(true).isDairyFree(false).isNutFree(true)
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(slot)
                    .recipeTitle("Light Ginger-Garlic Shredded Chicken & Vegetable Dalia Bowl")
                    .recipeDescription("Savory cracked-wheat dalia cooked with carrots, zucchini, turmeric, and tender shredded poached chicken breast.")
                    .plannedPortion("1 warm bowl (80g shredded chicken + 160g vegetable dalia)")
                    .calories(340.0).protein(24.0).carbs(39.0).fat(7.8).fiber(6.8).ironMg(3.1).calciumMg(52.0).vitaminB12Mcg(0.5).vitaminDIu(6.0).folateMcg(42.0).costInr(65.0)
                    .suitableDosha("TRIDOSHA").keyIngredients(List.of("Poached Chicken Breast", "Broken Wheat (Dalia)", "Carrots", "Zucchini", "Turmeric", "Ginger"))
                    .whyRecommended("Diet Type: Non-Vegetarian | High-satiety morning poultry protein paired with slow-release dalia fiber supports stable glucose and muscle tone.")
                    .ayurvedicProperties("Diet Type: Non-Vegetarian | Rasa: Madhura/Kashaya | Virya: Balanced Warm | Dosha: Tridoshic")
                    .isGlutenFree(false).isDairyFree(true).isNutFree(true)
                    .build());
        } else if (slot == MealType.LUNCH) {
            list.add(buildTridoshicKhichdiFromIfct(slot));

            list.add(buildJowarBhakriUsalFromIfct(slot));

            list.add(buildPhulkaDalKarelaFromIfct(slot));

            list.add(buildBajraPalakDalFromIfct(slot));

            list.add(buildBrownRiceRasamFromIfct(slot));

            list.add(MealItemDTO.builder()
                    .mealType(MealType.LUNCH)
                    .recipeTitle("Foxtail Millet (Kangni) Pulao with Roasted Chana Dal & Lauki Raita")
                    .recipeDescription("Steamed foxtail millet cooked with green peas, cumin, and vegetables, topped with crisp roasted chana dal and served alongside cooling bottle gourd curd raita.")
                    .plannedPortion("1 plate pulao + 1 small bowl lauki raita (Approximate nutritional values per serving; actual values may vary depending on ingredient quantities, preparation methods and serving size)")
                    .calories(390.0).protein(13.5).carbs(64.0).fat(7.0).fiber(11.8).ironMg(4.1).calciumMg(125.0).vitaminB12Mcg(0.3).vitaminDIu(5.0).folateMcg(95.0).costInr(45.0)
                    .suitableDosha("TRIDOSHA").keyIngredients(List.of("Foxtail Millet (Kangni)", "Roasted Chana Dal", "Bottle Gourd (Lauki)", "Fresh Curd", "Green Peas & Mixed Vegetables", "Cumin Seeds / Roasted Jeera", "A2 Ghee (1 tsp)"))
                    .whyRecommended("Foxtail millet provides complex carbohydrates and dietary fibre, chana dal contributes plant-based protein, and curd provides protein and calcium. Together with vegetables and mild spices, this balanced combination supports everyday nutrition and satiety.")
                    .ayurvedicProperties("Diet Type: Vegetarian | Gluten-Free (use certified GF ingredients & avoid cross-contamination) | Conditional: Consider carbs/portions (Diabetes), calorie-controlled diet (Obesity) | Approximate nutritional values per serving (actual values may vary)")
                    .isGlutenFree(true).isDairyFree(false).isNutFree(true)
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.LUNCH)
                    .recipeTitle("Red Rice with Rajma Masala & Steamed French Beans")
                    .recipeDescription("Unpolished red rice paired with thoroughly cooked kidney bean (rajma) masala infused with ginger, cumin, coriander powder, and hing, served alongside steamed French beans.")
                    .plannedPortion("Estimated 1 serving: 1 cup red rice (150g) + 1 bowl rajma (160g) + steamed French beans")
                    .calories(430.0).protein(16.8).carbs(70.0).fat(5.5).fiber(15.0).ironMg(5.4).calciumMg(88.0).vitaminB12Mcg(0.0).vitaminDIu(0.0).folateMcg(190.0).costInr(42.0)
                    .suitableDosha("KAPHA").keyIngredients(List.of("Red Rice", "Kidney Beans (Rajma)", "French Beans", "Ginger", "Cumin & Coriander Powder", "Hing", "Lemon (optional)"))
                    .whyRecommended("Red rice and kidney beans provide dietary fibre, plant protein and complex carbohydrates. Their combination supports digestive health, satiety and heart-conscious nutrition. Fibre-rich meals may also help support healthy cholesterol and post-meal glucose management.")
                    .ayurvedicProperties("Diet Type: Vegetarian | Fibre-rich heart-conscious meal | Conditional: Monitor rice portions (Diabetes); plant iron source, not anemia treatment | Nutritional Estimates")
                    .isGlutenFree(true).isDairyFree(true).isNutFree(true)
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.LUNCH)
                    .recipeTitle("Steamed Fish / Grilled Tofu Curry with Brown Rice & Ridge Gourd")
                    .recipeDescription("Gentle turmeric-coriander steamed freshwater fish or grilled firm tofu served in a light coconut-coriander broth alongside separately cooked brown rice and cumin-cooked ridge gourd.")
                    .plannedPortion("Variant A (Fish): 120g fish (408.7 kcal, 26.1g P, 49.8g C, 10.1g F, 1.6 µg B12) | Variant B (Tofu): 120g tofu (391.9 kcal, 18.2g P, 51.2g C, 14.8g F, 0 µg B12) + 55g dry brown rice + 100g ridge gourd (Approximate values per serving)")
                    .calories(408.7).protein(26.1).carbs(49.8).fat(10.1).fiber(5.3).ironMg(4.2).calciumMg(127.9).vitaminB12Mcg(1.6).vitaminDIu(0.0).folateMcg(54.1).costInr(65.0)
                    .suitableDosha("TRIDOSHA").keyIngredients(List.of("Freshwater Fish (120g) or Firm Tofu (120g)", "Brown Rice (55g dry)", "Ridge Gourd (100g)", "Turmeric", "Coriander", "Lemon", "Curry Leaves"))
                    .whyRecommended("Freshwater fish provides high-quality protein, vitamin B12 and selenium, while tofu offers plant-based protein. Brown rice contributes complex carbohydrates and dietary fibre, and ridge gourd adds hydration and fibre. Together, these ingredients support balanced nutrition and heart-conscious eating.")
                    .ayurvedicProperties("Variants: Fish (B12 1.6 µg) vs Tofu (0 µg B12, plant protein) | Thyroid: general nutritional suitability only | Hypertension: limit added salt | Approximate values per serving")
                    .isGlutenFree(true).isDairyFree(true).isNutFree(true)
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.LUNCH)
                    .recipeTitle("Pepper-Coriander Grilled Chicken with Jowar Roti & Mint Slaw")
                    .recipeDescription("Lean herb-grilled chicken strips seasoned with cracked black pepper, turmeric, ginger, lime and fresh coriander, paired with two jowar rotis and fresh shredded cucumber-mint slaw.")
                    .plannedPortion("1 serving: grilled chicken breast + 2 jowar rotis + cucumber-mint slaw (Approximate nutritional values per serving; actual values may vary depending on chicken portion size, jowar flour quantity and preparation method)")
                    .calories(395.0).protein(32.0).carbs(40.0).fat(8.0).fiber(7.5).ironMg(2.8).calciumMg(55.0).vitaminB12Mcg(0.6).vitaminDIu(0.0).folateMcg(42.0).costInr(80.0)
                    .suitableDosha("KAPHA").keyIngredients(List.of("Chicken Breast", "Jowar Flour", "Black Pepper", "Fresh Coriander", "Turmeric", "Ginger", "Lime", "Cucumber", "Mint"))
                    .whyRecommended("Lean chicken breast provides high-quality protein with relatively low saturated fat. Jowar contributes complex carbohydrates and dietary fibre, while cucumber and mint add freshness and hydration. This combination supports muscle maintenance, satiety and balanced everyday nutrition.")
                    .ayurvedicProperties("Diet Type: Non-Vegetarian | Gluten-Free (use pure jowar flour & avoid cross-contamination) | Approximate nutritional values per serving")
                    .isGlutenFree(true).isDairyFree(true).isNutFree(true)
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.LUNCH)
                    .recipeTitle("Coconut-Coriander Freshwater Fish Curry with Steamed Red Rice")
                    .recipeDescription("Mild coconut-coriander simmered freshwater fish curry tempered with curry leaves, turmeric and cumin, served with separately steamed unpolished red rice.")
                    .plannedPortion("1 serving fish curry + steamed red rice (Approximate nutritional values per serving; actual values may vary depending on fish species, ingredient quantities and preparation method)")
                    .calories(410.0).protein(28.0).carbs(46.0).fat(10.5).fiber(4.5).ironMg(2.6).calciumMg(68.0).vitaminB12Mcg(2.2).vitaminDIu(0.0).folateMcg(48.0).costInr(85.0)
                    .suitableDosha("PITTA").keyIngredients(List.of("Freshwater Fish", "Coconut", "Fresh Coriander", "Curry Leaves", "Red Rice", "Turmeric", "Cumin"))
                    .whyRecommended("Freshwater fish provides high-quality protein and may contribute vitamin B12 and omega-3 fatty acids, depending on the species. Coconut adds dietary fats, while fresh coriander and curry leaves provide flavour and plant compounds. Red rice contributes complex carbohydrates and dietary fibre, supporting balanced everyday nutrition.")
                    .ayurvedicProperties("Diet Type: Non-Vegetarian | Gluten-Free | Provisional nutritional estimate (species-dependent B12, omega-3 & fat) | Limit added salt for hypertension")
                    .isGlutenFree(true).isDairyFree(true).isNutFree(true)
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.LUNCH)
                    .recipeTitle("Mild Spiced Boiled Egg Curry (Anda Rassa) with Brown Rice & Salad")
                    .recipeDescription("Whole boiled eggs simmered in light cumin-turmeric-coriander tomato-onion broth served with steamed brown rice and cucumber slices.")
                    .plannedPortion("2 boiled eggs in curry (180g) + 1 cup brown rice (140g) + cucumber salad")
                    .calories(425.0).protein(20.5).carbs(48.0).fat(15.0).fiber(6.2).ironMg(3.8).calciumMg(92.0).vitaminB12Mcg(1.2).vitaminDIu(86.0).folateMcg(66.0).costInr(55.0)
                    .suitableDosha("TRIDOSHA").keyIngredients(List.of("Boiled Whole Eggs (2)", "Brown Rice", "Cumin", "Turmeric", "Fresh Coriander", "Cucumber"))
                    .whyRecommended("Diet Type: Eggetarian | Bioavailable egg protein, Vitamin B12, and choline paired with whole-grain fiber make a wholesome midday meal.")
                    .ayurvedicProperties("Diet Type: Eggetarian | Rasa: Madhura/Katu | Virya: Balanced Warm | Dosha: Tridoshic")
                    .isGlutenFree(true).isDairyFree(true).isNutFree(true)
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.LUNCH)
                    .recipeTitle("Ghee-Tempered Egg & Spinach Roast with 2 Jowar Bhakris")
                    .recipeDescription("Soft-boiled eggs halved and tossed in warm spinach, ginger, garlic, and roasted cumin gravy served with two fresh jowar bhakris.")
                    .plannedPortion("2 boiled eggs + 100g palak masala + 2 jowar bhakris")
                    .calories(430.0).protein(21.2).carbs(50.0).fat(14.5).fiber(8.5).ironMg(4.9).calciumMg(142.0).vitaminB12Mcg(1.1).vitaminDIu(82.0).folateMcg(118.0).costInr(52.0)
                    .suitableDosha("KAPHA").keyIngredients(List.of("Whole Eggs (2)", "Fresh Spinach (Palak)", "Jowar Flour", "Roasted Cumin", "Ginger", "A2 Ghee (1 tsp)"))
                    .whyRecommended("Diet Type: Eggetarian | Light sorghum flatbreads and warming spinach-egg protein energize Kapha digestion while boosting folate and iron.")
                    .ayurvedicProperties("Diet Type: Eggetarian | Rasa: Tikta/Madhura | Virya: Ushna (Warm) | Dosha: Kapha-Vata Balancing")
                    .isGlutenFree(true).isDairyFree(false).isNutFree(true)
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.LUNCH)
                    .recipeTitle("Coconut-Fennel Poached Egg Stew (Mutta Kurma) with Red Rice")
                    .recipeDescription("Fragrant Kerala-inspired mild stew of crushed fennel, curry leaves, green beans, and whole boiled eggs simmered in light coconut milk with red rice.")
                    .plannedPortion("2 eggs in mild stew (200g) + 1 cup red rice (140g)")
                    .calories(435.0).protein(19.8).carbs(49.0).fat(16.2).fiber(5.8).ironMg(3.5).calciumMg(84.0).vitaminB12Mcg(1.1).vitaminDIu(84.0).folateMcg(58.0).costInr(58.0)
                    .suitableDosha("PITTA").keyIngredients(List.of("Whole Eggs (2)", "Light Coconut Milk", "Fennel Seeds", "Curry Leaves", "Green Beans", "Red Rice"))
                    .whyRecommended("Diet Type: Eggetarian | Cooling fennel and light coconut soothe Pitta stomach fire while preserving full egg amino acids and Vitamin B12.")
                    .ayurvedicProperties("Diet Type: Eggetarian | Rasa: Madhura | Virya: Shita (Cooling) | Dosha: Pitta Pacifying")
                    .isGlutenFree(true).isDairyFree(true).isNutFree(true)
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.LUNCH)
                    .recipeTitle("Warm Mustard-Ajwain Whole Egg & Moong Khichdi with Ghee")
                    .recipeDescription("Soft comforting yellow moong and aged basmati khichdi folded with diced warm boiled egg whites/yolk, ajwain, and 1 tsp A2 ghee.")
                    .plannedPortion("1 large bowl khichdi (220g) + 2 warm boiled eggs")
                    .calories(440.0).protein(22.0).carbs(52.0).fat(13.8).fiber(6.5).ironMg(3.9).calciumMg(88.0).vitaminB12Mcg(1.1).vitaminDIu(82.0).folateMcg(92.0).costInr(50.0)
                    .suitableDosha("VATA").keyIngredients(List.of("Whole Eggs (2)", "Yellow Moong Dal", "Basmati Rice", "Ajwain", "Turmeric", "A2 Ghee (1 tsp)"))
                    .whyRecommended("Diet Type: Eggetarian | Unctuous moong khichdi enriched with warm eggs nourishes Mamsa Dhatu and calms Vata dryness cleanly.")
                    .ayurvedicProperties("Diet Type: Eggetarian | Rasa: Madhura | Virya: Ushna & Snigdha | Dosha: Vata Pacifying")
                    .isGlutenFree(true).isDairyFree(false).isNutFree(true)
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.LUNCH)
                    .recipeTitle("Ayurvedic Turmeric-Ajwain Rohu Fish Curry with Steamed Basmati Rice")
                    .recipeDescription("Fresh river Rohu steaks poached gently in warming ginger, turmeric, ajwain, and coriander curry alongside aged steamed basmati rice.")
                    .plannedPortion("130g Rohu fish curry + 1 cup steamed basmati rice (150g)")
                    .calories(425.0).protein(29.5).carbs(45.0).fat(12.2).fiber(3.4).ironMg(2.8).calciumMg(96.0).vitaminB12Mcg(2.6).vitaminDIu(140.0).folateMcg(44.0).costInr(90.0)
                    .suitableDosha("VATA").keyIngredients(List.of("Fresh Rohu Fish", "Aged Basmati Rice", "Ajwain", "Fresh Ginger", "Turmeric", "Coriander"))
                    .whyRecommended("Diet Type: Non-Vegetarian | Warming ajwain and fresh ginger aid digestibility of nutrient-dense Rohu omega-3 fatty acids and Vitamin B12.")
                    .ayurvedicProperties("Diet Type: Non-Vegetarian | Rasa: Madhura/Katu | Virya: Ushna (Warming) | Dosha: Vata Pacifying")
                    .isGlutenFree(true).isDairyFree(true).isNutFree(true)
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.LUNCH)
                    .recipeTitle("Home-Style Coriander Chicken & Bottle Gourd Curry with 2 Phulkas")
                    .recipeDescription("Tender lean skinless chicken pieces braised with bottle gourd (lauki), fresh coriander, cumin, and mild turmeric beside two soft wheat phulkas.")
                    .plannedPortion("120g chicken-lauki curry + 2 whole wheat phulkas")
                    .calories(415.0).protein(30.5).carbs(44.0).fat(10.8).fiber(6.4).ironMg(3.2).calciumMg(64.0).vitaminB12Mcg(0.7).vitaminDIu(12.0).folateMcg(54.0).costInr(85.0)
                    .suitableDosha("TRIDOSHA").keyIngredients(List.of("Chicken Breast", "Bottle Gourd (Lauki)", "Whole Wheat Atta", "Fresh Coriander", "Cumin", "Turmeric"))
                    .whyRecommended("Diet Type: Non-Vegetarian | Pairing cooling alkaline bottle gourd with lean chicken makes poultry remarkably light on Jatharagni.")
                    .ayurvedicProperties("Diet Type: Non-Vegetarian | Rasa: Madhura/Kashaya | Virya: Balanced | Dosha: Tridoshic")
                    .isGlutenFree(false).isDairyFree(true).isNutFree(true)
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.LUNCH)
                    .recipeTitle("Slow-Simmered Mutton Yakhni (Fennel-Cardamom Broth) with Red Rice")
                    .recipeDescription("Aromatic Kashmiri-inspired slow-simmered lean mutton yakhni seasoned with dry ginger, fennel, and green cardamom served with unpolished red rice.")
                    .plannedPortion("120g lean mutton & broth + 1 cup steamed red rice (140g)")
                    .calories(445.0).protein(28.0).carbs(45.0).fat(14.5).fiber(4.2).ironMg(4.1).calciumMg(58.0).vitaminB12Mcg(2.4).vitaminDIu(15.0).folateMcg(38.0).costInr(110.0)
                    .suitableDosha("VATA").keyIngredients(List.of("Lean Mutton", "Fennel Seeds", "Dry Ginger", "Green Cardamom", "Red Rice", "Fresh Coriander"))
                    .whyRecommended("Diet Type: Non-Vegetarian | Traditional Mamsa-Rasa preparation richly rebuilds strength, heme iron, and Vitamin B12 while calming Vata depletion.")
                    .ayurvedicProperties("Diet Type: Non-Vegetarian | Rasa: Madhura | Virya: Ushna & Snigdha | Dosha: Vata Pacifying")
                    .isGlutenFree(true).isDairyFree(true).isNutFree(true)
                    .build());
        } else if (slot == MealType.EVENING_SNACK) {
            list.add(MealItemDTO.builder()
                    .mealType(MealType.EVENING_SNACK)
                    .recipeTitle("CCF Digestive Elixir (Cumin, Coriander, Fennel) with Roasted Chana")
                    .recipeDescription("Warm strained herbal infusion of cumin, coriander, and fennel seeds paired with 30 g unsalted dry-roasted Bengal gram.")
                    .plannedPortion("250 ml strained infusion (1/2 tsp each seed) + 30 g unsalted roasted Bengal gram (Approximate nutritional values per serving; strained verification ~111.9 kcal, 5.8 g P, 18.0 g C, 1.8 g F)")
                    .calories(120.0).protein(5.8).carbs(18.0).fat(2.2).fiber(5.0).ironMg(2.3).calciumMg(45.3).vitaminB12Mcg(0.0).vitaminDIu(0.0).folateMcg(44.6).costInr(15.0)
                    .suitableDosha("TRIDOSHA").keyIngredients(List.of("Cumin Seeds", "Coriander Seeds", "Fennel Seeds", "Roasted Bengal Gram (30 g)", "Water (250 ml)"))
                    .whyRecommended("An Ayurvedic-inspired infusion of cumin, coriander and fennel, traditionally used to support digestive comfort. Roasted Bengal gram adds plant-based protein and dietary fibre, making this a light snack combination. Individual tolerance may vary, particularly in people with digestive sensitivities.")
                    .ayurvedicProperties("Diet Type: Vegetarian / Vegan | Conditional: GERD (spice sensitivity), IBS (legume bloating), Diabetes (chana portion), Hypertension (unsalted; not a BP treatment) | Approximate values per serving")
                    .isGlutenFree(true).isDairyFree(true).isNutFree(true)
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.EVENING_SNACK)
                    .recipeTitle("Roasted Phool Makhana (Foxnuts) with Turmeric & Pink Salt")
                    .recipeDescription("Roasted lotus seeds (phool makhana) tossed with turmeric and a minimal pinch of sendha namak (rock salt), prepared dry-roasted or with optional 1/2 tsp cow ghee.")
                    .plannedPortion("1 bowl (30 g) makhana + 0.5 g turmeric + optional 2.5 g ghee + 0.3 g pinch rock salt (~128.3 kcal with ghee; ~105.8 kcal dry-roasted)")
                    .calories(128.3).protein(2.9).carbs(23.4).fat(2.6).fiber(4.5).ironMg(0.6).calciumMg(19.0).vitaminB12Mcg(0.0).vitaminDIu(0.0).folateMcg(0.0).costInr(22.0)
                    .suitableDosha("VATA").keyIngredients(List.of("Foxnuts / Phool Makhana (30 g)", "Turmeric (0.5 g)", "Sendha Namak / Rock Salt (0.3 g pinch, optional/limited)", "A2 Cow Ghee (2.5 g, optional)"))
                    .whyRecommended("Foxnuts (makhana) provide carbohydrates, dietary fibre and minerals as a light roasted snack. Roasting with turmeric adds culinary warmth while keeping preparation lighter than deep-fried snacks. Traditional Ayurvedic views consider roasted makhana Vata-calming.")
                    .ayurvedicProperties("Diet Type: Vegetarian (Dairy-Free if dry-roasted) | Conditional: Hypertension/CKD (omit/limit rock salt; ~150 mg K/30g in CKD), Diabetes (~23.4 g carbs)")
                    .isGlutenFree(true).isDairyFree(false).isNutFree(true)
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.EVENING_SNACK)
                    .recipeTitle("Sprouted Moong & Pomegranate Salad with Lemon Zest")
                    .recipeDescription("Thoroughly cooked sprouted green moong tossed with fresh pomegranate arils, chopped cucumber, fresh coriander, lemon juice, lemon zest and roasted cumin powder.")
                    .plannedPortion("1 serving (Approximate nutritional values per serving; actual values may vary depending on ingredient quantities, serving size and preparation method)")
                    .calories(130.0).protein(6.5).carbs(22.0).fat(1.0).fiber(5.2).ironMg(2.2).calciumMg(35.0).vitaminB12Mcg(0.0).vitaminDIu(0.0).folateMcg(85.0).costInr(20.0)
                    .suitableDosha("TRIDOSHA").keyIngredients(List.of("Sprouted Green Moong", "Fresh Pomegranate Arils", "Fresh Cucumber", "Fresh Lemon Juice", "Fresh Lemon Zest", "Fresh Coriander", "Roasted Cumin Powder"))
                    .whyRecommended("Sprouted green moong provides plant-based protein, fibre and some non-heme iron. Pomegranate and fresh lemon add antioxidants and vitamin C, which may help improve the absorption of plant-based iron. This fibre-rich salad can be part of a balanced diet.")
                    .ayurvedicProperties("Diet Type: Vegetarian / Vegan | Cook sprouts thoroughly until steaming hot | No added salt | Approximate values per serving")
                    .isGlutenFree(true).isDairyFree(true).isNutFree(true)
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.EVENING_SNACK)
                    .recipeTitle("Ginger-Tulsi Herbal Tea with 2 Soaked Walnuts")
                    .recipeDescription("Unsweetened strained herbal infusion of 6 fresh tulsi leaves and crushed ginger simmered in 200 ml water, served warm with 2 soaked whole walnut kernels (4 halves; peeling optional).")
                    .plannedPortion("200 ml strained infusion + 2 whole walnut kernels (4 halves) (Approximate nutritional values per serving; IFCT strained calculation for ~12 g walnuts is ~80.9 kcal, 1.8 g P, 1.3 g C, 7.7 g F)")
                    .calories(105.0).protein(2.6).carbs(6.0).fat(8.2).fiber(1.1).ironMg(0.4).calciumMg(15.0).vitaminB12Mcg(0.0).vitaminDIu(0.0).folateMcg(12.0).costInr(25.0)
                    .suitableDosha("KAPHA").keyIngredients(List.of("Fresh Tulsi Leaves – 6 leaves", "Fresh Ginger – 1 small measured piece", "Water – 200 ml", "Walnuts – 2 whole kernels (4 halves), soaked", "No added sugar"))
                    .whyRecommended("Ginger and tulsi are traditionally used in Ayurvedic herbal preparations and provide aromatic plant compounds. Walnuts provide ALA, a plant-based omega-3 fatty acid, along with unsaturated fats and small amounts of protein. This combination can be included as part of a balanced diet but does not treat thyroid or hormonal conditions.")
                    .ayurvedicProperties("Diet Type: Vegetarian / Vegan | Contains Tree Nuts (Walnuts) | Do not replace prescribed medical treatment | Approximate values per serving")
                    .isGlutenFree(true).isDairyFree(true).isNutFree(false)
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.EVENING_SNACK)
                    .recipeTitle("Roasted Chana Sattu Cooler with Roasted Jeera")
                    .recipeDescription("Nutritious unsweetened beverage prepared by whisking 2 tablespoons (30 g) roasted chana sattu into 250 ml clean drinking water with roasted cumin powder, chopped fresh mint and optional lemon juice.")
                    .plannedPortion("1 glass (250 ml water + 2 tbsp / 30 g sattu + 1/4 tsp cumin + mint + optional 5 ml lemon juice) (Approximate nutritional values per serving)")
                    .calories(135.0).protein(7.2).carbs(21.0).fat(2.0).fiber(4.8).ironMg(2.1).calciumMg(32.0).vitaminB12Mcg(0.0).vitaminDIu(0.0).folateMcg(40.0).costInr(15.0)
                    .suitableDosha("PITTA").keyIngredients(List.of("Roasted Chana Sattu – 2 tablespoons (30 g)", "Drinking Water – 250 ml", "Roasted Cumin Powder – ¼ teaspoon", "Fresh Lemon Juice – 1 teaspoon (5 ml, optional)", "Fresh Mint Leaves – 5–6 leaves (3 g)", "No refined sugar"))
                    .whyRecommended("Roasted chana sattu provides plant-based protein, dietary fibre and complex carbohydrates. It can contribute to fullness and provide a convenient nutritious beverage. Lemon adds vitamin C, while roasted cumin and mint provide flavour. Its suitability depends on portion size and individual digestive and blood glucose responses.")
                    .ayurvedicProperties("Diet Type: Vegetarian / Vegan (Beverage) | GERD: omit optional lemon if reflux occurs | No added sugar/salt | Approximate values per serving")
                    .isGlutenFree(true).isDairyFree(true).isNutFree(true)
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.EVENING_SNACK)
                    .recipeTitle("Fresh Guava (Amrood) Slices with Cinnamon & Black Salt")
                    .recipeDescription("One medium ripe fresh guava (140 g edible weight) washed, sliced, and lightly sprinkled with Ceylon cinnamon powder and optional kala namak (black salt).")
                    .plannedPortion("1 medium guava (140 g edible weight) + pinch Ceylon cinnamon + optional pinch kala namak (Approximate nutritional values per serving)")
                    .calories(95.0).protein(2.6).carbs(19.0).fat(0.9).fiber(7.5).ironMg(0.6).calciumMg(26.0).vitaminB12Mcg(0.0).vitaminDIu(0.0).folateMcg(35.0).costInr(18.0)
                    .suitableDosha("TRIDOSHA").keyIngredients(List.of("Fresh Ripe Guava (Amrood) – 1 medium guava (140 g edible weight)", "Ceylon Cinnamon Powder – small pinch", "Kala Namak (Black Salt) – tiny pinch, optional (contains sodium)"))
                    .whyRecommended("Fresh guava provides dietary fibre, vitamin C and plant-based antioxidants. Its fibre contributes to digestive health and can be part of a balanced diet for blood glucose and cholesterol management. Vitamin C may improve the absorption of non-heme iron from plant-based foods consumed in the same meal.")
                    .ayurvedicProperties("Diet Type: Vegetarian / Vegan | Kala namak contains sodium (omit to restrict sodium) | Approximate values per serving")
                    .isGlutenFree(true).isDairyFree(true).isNutFree(true)
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.EVENING_SNACK)
                    .recipeTitle("Boiled Kala Chana (Black Chickpea) Chaat with Coriander")
                    .recipeDescription("Thoroughly cooked boiled black chickpeas (100 g cooked weight) tossed with diced fresh tomato and cucumber, finely chopped coriander, roasted cumin powder and fresh lemon juice.")
                    .plannedPortion("100 g cooked kala chana + 30 g tomato + 30 g cucumber + 8 g coriander + 1/4 tsp cumin + 5 ml lemon + optional pinch salt (Approximate values; 15-min prep excludes soaking & cooking)")
                    .calories(150.0).protein(8.4).carbs(24.0).fat(2.2).fiber(6.8).ironMg(3.1).calciumMg(45.0).vitaminB12Mcg(0.0).vitaminDIu(0.0).folateMcg(78.0).costInr(18.0)
                    .suitableDosha("KAPHA").keyIngredients(List.of("Black Chickpeas (Kala Chana) – 100 g cooked weight", "Fresh Coriander – 8 g", "Roasted Cumin Powder – ¼ teaspoon", "Fresh Lemon Juice – 1 teaspoon (5 ml)", "Fresh Tomato – 30 g", "Fresh Cucumber – 30 g", "Water (for soaking & cooking)", "Salt – optional small pinch"))
                    .whyRecommended("Boiled black chickpeas provide plant-based protein, dietary fibre and some non-heme iron. Fibre and protein can contribute to fullness as part of a balanced diet. Fresh lemon adds vitamin C, which may help improve the absorption of plant-based iron. The chickpeas also provide carbohydrates, so portion size matters for blood glucose management.")
                    .ayurvedicProperties("Diet Type: Vegetarian / Vegan | Cook until completely soft | Digestive note: fermentable carbs/fibre may cause bloating in larger portions | Approximate values per serving")
                    .isGlutenFree(true).isDairyFree(true).isNutFree(true)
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

            list.add(MealItemDTO.builder()
                    .mealType(MealType.EVENING_SNACK)
                    .recipeTitle("Peppered Egg White & Sprouted Moong Salad with Lemon-Coriander")
                    .recipeDescription("Diced boiled egg whites tossed with lightly steamed sprouted green moong, crisp cucumber, fresh coriander, and lemon dressing.")
                    .plannedPortion("2 egg whites + 60g steamed moong sprouts + lemon-herb toss")
                    .calories(148.0).protein(15.2).carbs(14.5).fat(1.8).fiber(4.2).ironMg(1.9).calciumMg(34.0).vitaminB12Mcg(0.3).vitaminDIu(8.0).folateMcg(48.0).costInr(30.0)
                    .suitableDosha("KAPHA").keyIngredients(List.of("Boiled Egg Whites (2)", "Sprouted Moong", "Cucumber", "Fresh Coriander", "Cracked Black Pepper", "Lemon"))
                    .whyRecommended("Diet Type: Eggetarian | Lean egg-white and moong protein stabilize late-evening appetite while stimulating sluggish Kapha digestion.")
                    .ayurvedicProperties("Diet Type: Eggetarian | Rasa: Kashaya/Madhura | Virya: Balanced Light | Dosha: Kapha-Pitta Pacifying")
                    .isGlutenFree(true).isDairyFree(true).isNutFree(true)
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.EVENING_SNACK)
                    .recipeTitle("Clear Spiced Chicken Shorba (Turmeric-Ginger Broth)")
                    .recipeDescription("Warm restorative clear chicken soup simmered with julienned ginger, turmeric, cracked pepper, and coriander leaves.")
                    .plannedPortion("1 warm bowl (220 ml clear chicken shorba)")
                    .calories(145.0).protein(16.5).carbs(4.5).fat(5.8).fiber(0.8).ironMg(1.2).calciumMg(24.0).vitaminB12Mcg(0.4).vitaminDIu(6.0).folateMcg(14.0).costInr(48.0)
                    .suitableDosha("VATA").keyIngredients(List.of("Chicken Breast / Bone Broth", "Fresh Ginger", "Turmeric", "Black Pepper", "Fresh Coriander"))
                    .whyRecommended("Diet Type: Non-Vegetarian | Warm clear chicken shorba ignites evening Deepana without heaviness and soothes Vata fatigue.")
                    .ayurvedicProperties("Diet Type: Non-Vegetarian | Rasa: Madhura/Katu | Virya: Ushna (Warm) | Dosha: Vata-Kapha Balancing")
                    .isGlutenFree(true).isDairyFree(true).isNutFree(true)
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.EVENING_SNACK)
                    .recipeTitle("Herb-Grilled Chicken Strips with Mint-Coriander Dip")
                    .recipeDescription("Lightly seared boneless chicken breast strips marinated in turmeric, cumin, and lemon, served alongside cool mint-coriander dip.")
                    .plannedPortion("85g grilled chicken strips + 2 tbsp mint-coriander dip")
                    .calories(162.0).protein(21.5).carbs(3.2).fat(6.4).fiber(1.0).ironMg(1.3).calciumMg(26.0).vitaminB12Mcg(0.4).vitaminDIu(6.0).folateMcg(18.0).costInr(55.0)
                    .suitableDosha("PITTA").keyIngredients(List.of("Chicken Breast (85g)", "Turmeric", "Cumin", "Fresh Mint", "Fresh Coriander", "Lemon"))
                    .whyRecommended("Diet Type: Non-Vegetarian | Clean high-protein chicken strips cooled with fresh mint-coriander dip curb sugar cravings without overheating Pitta.")
                    .ayurvedicProperties("Diet Type: Non-Vegetarian | Rasa: Madhura/Tikta | Virya: Balanced Cooling | Dosha: Tridoshic")
                    .isGlutenFree(true).isDairyFree(true).isNutFree(true)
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

            list.add(MealItemDTO.builder()
                    .mealType(MealType.DINNER)
                    .recipeTitle("Light Spiced Egg Drop & Yellow Moong Soup with 1 Phulka")
                    .recipeDescription("Silky protein-rich yellow moong and vegetable broth swirled with delicate egg drop ribbons, ginger, and roasted cumin beside one soft phulka.")
                    .plannedPortion("1 bowl egg drop moong soup (240 ml) + 1 whole wheat phulka")
                    .calories(290.0).protein(17.5).carbs(37.0).fat(7.2).fiber(5.8).ironMg(3.1).calciumMg(62.0).vitaminB12Mcg(0.6).vitaminDIu(42.0).folateMcg(74.0).costInr(42.0)
                    .suitableDosha("TRIDOSHA").keyIngredients(List.of("Whole Egg (1) + 1 Egg White", "Yellow Moong Dal", "Ginger", "Roasted Cumin", "Whole Wheat Phulka"))
                    .whyRecommended("Diet Type: Eggetarian | Easy-to-digest warm evening egg drop moong soup supports overnight tissue recovery without heavy reflux.")
                    .ayurvedicProperties("Diet Type: Eggetarian | Rasa: Madhura/Kashaya | Virya: Balanced Warm | Dosha: Tridoshic")
                    .isGlutenFree(false).isDairyFree(true).isNutFree(true)
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.DINNER)
                    .recipeTitle("Steamed Ridge Gourd (Turai) & Crumbled Egg Stir-Fry with 1 Jowar Roti")
                    .recipeDescription("Lightly stewed ridge gourd tossed with crumbled boiled eggs, curry leaves, turmeric, and black pepper alongside one soft jowar roti.")
                    .plannedPortion("1 bowl turai & 2 eggs stir-fry + 1 jowar roti")
                    .calories(305.0).protein(17.8).carbs(32.0).fat(11.2).fiber(6.6).ironMg(3.4).calciumMg(78.0).vitaminB12Mcg(1.0).vitaminDIu(78.0).folateMcg(62.0).costInr(45.0)
                    .suitableDosha("KAPHA").keyIngredients(List.of("Boiled Eggs (2)", "Ridge Gourd (Turai)", "Jowar Flour", "Turmeric", "Black Pepper", "Curry Leaves"))
                    .whyRecommended("Diet Type: Eggetarian | High-water, low-carb ridge gourd with peppery egg protein keeps Kapha digestion light before bedtime.")
                    .ayurvedicProperties("Diet Type: Eggetarian | Rasa: Tikta/Madhura | Virya: Balanced Warm | Dosha: Kapha Pacifying")
                    .isGlutenFree(true).isDairyFree(true).isNutFree(true)
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.DINNER)
                    .recipeTitle("Coriander-Coconut Poached Egg Stew with Small Steamed Basmati Rice")
                    .recipeDescription("Soothing aromatic coriander, fennel, and light coconut broth with soft poached eggs over a light evening portion of aged basmati rice.")
                    .plannedPortion("2 poached eggs in light stew + 3/4 cup steamed basmati rice")
                    .calories(315.0).protein(16.4).carbs(35.0).fat(11.8).fiber(3.5).ironMg(2.8).calciumMg(68.0).vitaminB12Mcg(1.0).vitaminDIu(78.0).folateMcg(52.0).costInr(48.0)
                    .suitableDosha("PITTA").keyIngredients(List.of("Eggs (2)", "Light Coconut Milk", "Fresh Coriander", "Fennel Seeds", "Aged Basmati Rice"))
                    .whyRecommended("Diet Type: Eggetarian | Gently cooling coriander and aged basmati make egg protein calming for warm Pitta evenings.")
                    .ayurvedicProperties("Diet Type: Eggetarian | Rasa: Madhura | Virya: Shita (Cooling) | Dosha: Pitta Pacifying")
                    .isGlutenFree(true).isDairyFree(true).isNutFree(true)
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.DINNER)
                    .recipeTitle("Warm Ginger-Ajwain Egg Drop & Barley Soup Bowl")
                    .recipeDescription("Restorative roasted barley broth finished with whisked whole egg ribbons, fresh ginger, ajwain, and 1/2 tsp A2 ghee.")
                    .plannedPortion("1 warm bowl (260 ml broth with 2 eggs)")
                    .calories(295.0).protein(18.0).carbs(30.0).fat(11.2).fiber(6.2).ironMg(3.2).calciumMg(64.0).vitaminB12Mcg(1.0).vitaminDIu(76.0).folateMcg(54.0).costInr(44.0)
                    .suitableDosha("VATA").keyIngredients(List.of("Eggs (2)", "Barley (Jav)", "Fresh Ginger", "Ajwain", "A2 Ghee (1/2 tsp)"))
                    .whyRecommended("Diet Type: Eggetarian | Warm spiced egg and barley soup deeply calms evening Vata without causing bloating or gas.")
                    .ayurvedicProperties("Diet Type: Eggetarian | Rasa: Madhura/Katu | Virya: Ushna & Snigdha | Dosha: Vata Pacifying")
                    .isGlutenFree(false).isDairyFree(false).isNutFree(true)
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.DINNER)
                    .recipeTitle("Steamed Turmeric-Coriander White Fish with Light Lauki & 1 Phulka")
                    .recipeDescription("Delicate white freshwater fish fillet steamed in fresh coriander, fennel, and turmeric with tender stewed bottle gourd and one thin wheat phulka.")
                    .plannedPortion("110g steamed fish + 100g stewed lauki + 1 soft phulka")
                    .calories(295.0).protein(24.5).carbs(29.0).fat(7.5).fiber(4.8).ironMg(2.4).calciumMg(72.0).vitaminB12Mcg(1.8).vitaminDIu(95.0).folateMcg(46.0).costInr(78.0)
                    .suitableDosha("PITTA").keyIngredients(List.of("Freshwater White Fish", "Bottle Gourd (Lauki)", "Whole Wheat Phulka", "Turmeric", "Fresh Coriander"))
                    .whyRecommended("Diet Type: Non-Vegetarian | Cooling stewed bottle gourd and steamed white fish digest cleanly at night while nourishing omega-3 and Vitamin B12.")
                    .ayurvedicProperties("Diet Type: Non-Vegetarian | Rasa: Madhura | Virya: Shita (Cooling) | Dosha: Pitta Pacifying")
                    .isGlutenFree(false).isDairyFree(true).isNutFree(true)
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.DINNER)
                    .recipeTitle("Light Grilled Chicken & Zucchini Herb Bowl with Jeera Quinoa")
                    .recipeDescription("Tender herb-marinated grilled chicken breast sliced over lightly sauteed zucchini ribbons and cumin-scented fluffy quinoa.")
                    .plannedPortion("110g grilled chicken + 100g zucchini + 1 small bowl jeera quinoa (100g)")
                    .calories(320.0).protein(28.5).carbs(26.0).fat(9.5).fiber(5.2).ironMg(2.6).calciumMg(48.0).vitaminB12Mcg(0.6).vitaminDIu(8.0).folateMcg(45.0).costInr(75.0)
                    .suitableDosha("KAPHA").keyIngredients(List.of("Chicken Breast", "Zucchini", "Quinoa", "Roasted Jeera", "Black Pepper", "Coriander"))
                    .whyRecommended("Diet Type: Non-Vegetarian | High-protein, low-starch evening poultry bowl prevents nocturnal insulin spikes and Kapha stagnation.")
                    .ayurvedicProperties("Diet Type: Non-Vegetarian | Rasa: Madhura/Katu | Virya: Ushna (Light) | Dosha: Kapha Pacifying")
                    .isGlutenFree(true).isDairyFree(true).isNutFree(true)
                    .build());

            list.add(MealItemDTO.builder()
                    .mealType(MealType.DINNER)
                    .recipeTitle("Clear Mutton Yakhni & Yellow Moong Broth with Steamed Red Rice")
                    .recipeDescription("Slow-simmered golden mutton yakhni enriched with light yellow moong broth, dry ginger, and fennel alongside a small bowl of steamed red rice.")
                    .plannedPortion("1 bowl yakhni-moong broth (220 ml, 85g lean mutton) + 1/2 cup steamed red rice")
                    .calories(325.0).protein(23.5).carbs(31.0).fat(10.5).fiber(4.2).ironMg(3.8).calciumMg(52.0).vitaminB12Mcg(1.9).vitaminDIu(12.0).folateMcg(42.0).costInr(95.0)
                    .suitableDosha("TRIDOSHA").keyIngredients(List.of("Lean Mutton Broth", "Yellow Moong Dal", "Red Rice", "Fennel Seeds", "Ginger", "Coriander"))
                    .whyRecommended("Diet Type: Non-Vegetarian | Mineral-rich traditional evening broth provides natural collagen, heme iron, and Vitamin B12 with gentle digestibility.")
                    .ayurvedicProperties("Diet Type: Non-Vegetarian | Rasa: Madhura | Virya: Warm Balanced | Dosha: Vata-Tridosha Balancing")
                    .isGlutenFree(true).isDairyFree(true).isNutFree(true)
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

