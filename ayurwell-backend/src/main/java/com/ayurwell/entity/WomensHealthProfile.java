
package com.ayurwell.entity;

import com.ayurwell.enums.WomensHealthStage;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Table(name = "womens_health_profiles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WomensHealthProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Enumerated(EnumType.STRING)
    private WomensHealthStage healthStage;

    private Integer pregnancyTrimester; // 1, 2, 3
    private String cyclePhase; // Follicular, Luteal, Menstrual, Ovulatory
    private String reportedSymptoms; // CSV or JSON list of symptoms like fatigue, cramps, acne, hot flashes

    // Menstrual Cycle Tracking Settings
    private LocalDate lastPeriodDate;
    @Builder.Default
    private Integer cycleLengthDays = 28;
    @Builder.Default
    private Integer periodDurationDays = 5;
    private String flowLevel; // Light, Medium, Heavy, Spotting
    private String crampsSeverity; // None, Mild, Moderate, Severe
    private String mood; // Balanced, Sensitive, Irritable, Anxious, Low Energy
    private String energyLevel; // High, Moderate, Low, Sluggish

    // Menopause Tracking Settings
    private String menopauseSymptoms; // Hot Flashes, Night Sweats, Sleep Difficulty, Joint Discomfort, Mood Changes
    private Integer hotFlashFrequency; // per day
    private Integer sleepQualityRating; // 1-10

    // Anemia / Iron Tracking Settings
    @Builder.Default
    private Double dailyIronTargetMg = 18.0;
    private Double dailyIronIntakeMg;

    // Postpartum Specific Fields
    private Boolean isBreastfeeding;
    private String deliveryType; // Vaginal, C-Section
    private Integer daysPostpartum;

    // Menopause Specific Fields
    private String menopauseStage; // Perimenopause, Menopause, Postmenopause
    private Boolean boneHealthConcerns;

    // PCOS Specific Fields
    private Boolean pcosDiagnosed;

    // Personalization & Safety Fields
    private String dietaryPreference; // Vegetarian, Vegan, Eggetarian, Non-Vegetarian, Lactose-Free
    private String allergies; // Comma-separated list of allergens (e.g., Peanuts, Dairy)
    private String medicalConditions; // Comma-separated list of medical conditions

    // Extended Module 1 & 3 Clinical Profile Fields (nullable for backwards compatibility)
    private String intolerances; // e.g., Lactose Intolerance, Gluten Sensitivity
    private String currentMedications; // e.g., Metformin, Levothyroxine, Warfarin, Iron Supplements
    private String nutritionalDeficiencies; // e.g., Iron, Vitamin D, Vitamin B12, Calcium
    private String digestiveProblems; // e.g., Bloating, Acidity/GERD, Constipation
    private String foodPreferences;
    private String avoidedFoods;
    private Double dailyWaterIntakeLiters;
    private String sleepAndLifestyle;
    private Double availableBudgetInr;

    // Pregnancy & Postpartum clinical precision
    private Double prePregnancyWeightKg;
    private Integer gestationalWeeks;
    private Boolean multiplePregnancy;
    private LocalDate deliveryDate;
    private Boolean exclusiveBreastfeeding;
    private Boolean bloodLossOrAnemiaHistory;
    private String recoveryComplications;
    private Double waistCircumferenceCm;

    // Laboratory, Vitals & Clinical Assessment Fields
    private String bloodPressure; // e.g., 120/80
    private Double bloodSugarMgDl;
    private Double haemoglobinGdl;
    @Column(length = 500)
    private String doctorInstructions;
    private String menstrualRegularity; // Regular, Irregular, Oligomenorrhea, Amenorrhea
    private String metabolicHistory;
}
