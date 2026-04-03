const AIHealthSmart = {

    /**
     * 1. Comprehensive Medical and Health Alerts Check
     * @param {Object} userProfile - User's medical record (allergies, conditions)
     * @param {Object|null} product - AI model outputs for the meal (ingredients, sugar, sodium, fats, caffeine)
     */
    checkHealthAlerts(userProfile, product) {
        if (!product) return [];

        const alerts = [];
        const ingredients = Array.isArray(product.ingredients)
            ? product.ingredients.map(i => i.toLowerCase())
            : [];

        // --- 1. Comprehensive Allergy Check ---
        if (userProfile.allergies) {
            userProfile.allergies.forEach(allergy => {
                const alg = allergy.toLowerCase();
                if (ingredients.includes(alg)) {
                    alerts.push(`🚨 Severe Allergy Risk: The meal contains (${allergy})! Please avoid it immediately.`);
                }
            });
        }

        // --- 2. Chronic Diseases Check ---
        if (userProfile.conditions) {
            const conditions = userProfile.conditions.map(c => c.toLowerCase());

            // a. Diabetes - Sugar and Carbohydrates Check
            if (conditions.includes("diabetes") || conditions.includes("diabetic")) {
                if (product.sugar > 20) {
                    alerts.push(`⚠ Diabetes Alert: Sugar level is extremely dangerous (${product.sugar}g), it may cause a sharp spike in blood sugar.`);
                }
                if (product.carbs > 50) {
                    alerts.push(`⚠ Diabetes Alert: Carbohydrate amount is high, approaching (${product.carbs}g). Please take the appropriate insulin dose.`);
                }
            }

            // b. Hypertension - Sodium (Salt) Check
            if (conditions.includes("hypertension") || conditions.includes("pressure")) {
                if (product.sodium > 800) {
                    alerts.push(`⚠ Blood Pressure Warning: The meal contains a very high amount of sodium (${product.sodium}mg), which may suddenly raise blood pressure!`);
                }
            }

            // c. Cholesterol and Heart Disease - Saturated Fats Check
            if (conditions.includes("cholesterol")) {
                if (product.fats > 15 || product.saturatedFats > 5) {
                    alerts.push(`⚠ Cholesterol Warning: The meal is rich in saturated fats, which negatively affects cardiovascular health.`);
                }
            }

            // d. Gluten Sensitivity (Celiac Disease)
            if (conditions.includes("celiac") || conditions.includes("gluten sensitivity")) {
                if (ingredients.includes("wheat") || ingredients.includes("gluten")) {
                    alerts.push(`🚨 Celiac Disease Alert: The meal is not gluten-free! Please check the ingredients.`);
                }
            }
        }

        // --- 3. Safety and Time Warnings ---
        if (product.recalled === true) {
            alerts.push("⛔ Security Warning: This product is classified as recalled by the Ministry of Health and is unsafe for direct consumption!");
        }

        // Caffeine check if it's late (after 7 PM)
        if (product.caffeine > 50) {
            const currentHour = new Date().getHours();
            if (currentHour >= 19) {
                alerts.push(`🌙 Insomnia Alert: The meal/drink contains high caffeine levels late in the day, which will negatively impact your sleep quality.`);
            }
        }

        return alerts;
    },

    /**
     * 2. Advanced Sports Recommendations
     * @param {Object} userData - User activity (dailySteps, targetGoal)
     * @param {Number} totalCalories - Total calories (base calories + meal)
     */
    suggestActivity(userData, totalCalories) {
        const suggestions = [];
        const steps = userData.dailySteps || 0;
        const target = userData.targetGoal || "maintain"; // lose, maintain, gain

        // Calorie analysis relative to the goal
        if (totalCalories > 2500) {
            if (target === "lose") {
                suggestions.push("🔥 Huge Caloric Surplus! Your 'lose weight' goal is at risk. You urgently need 60 minutes of cardio (running or cycling).");
            } else {
                suggestions.push("💪 High Calories: Intensive weightlifting for 45 minutes is recommended today to convert this surplus into muscle mass.");
            }
        }
        else if (totalCalories > 1500) {
            if (steps < 5000) {
                suggestions.push("🚶♂️ Low Activity Today with Moderate Calories: Walk 5000 steps now to speed up metabolism and digestion.");
            } else {
                suggestions.push("✅ Excellent: The balance between your calories and physical activity is very good. Keep up this rate.");
            }
        }
        else if (totalCalories > 0 && totalCalories < 1000) {
            suggestions.push("⚠ Low Energy Warning: Your calorie rate is very low. Avoid intense workouts or weightlifting to prevent fainting.");
        }

        // Encourage completing daily steps
        if (steps < 3000) {
            suggestions.push("🛋️ Inactivity Alert: You've been sitting for long periods. Stand up and stretch every hour to improve blood circulation and avoid back pain.");
        }

        return suggestions;
    },

    /**
     * 3. Therapeutic and Lifestyle Recommendations (Hydration, Sleep, Recovery)
     * @param {Object} userData - User data (sleepHours, waterDrinks)
     * @param {Object|null} product - Meal data (sodium, etc)
     */
    analyzeLifestyle(userData, product) {
        const lifestyleTips = [];

        // --- Water intake recommendations ---
        let waterNeeded = 8; // minimum cups
        if (userData.dailySteps > 8000) waterNeeded += 2; // Active day
        if (product && product.sodium > 500) {
            waterNeeded += 2;
            lifestyleTips.push(`💧 Salt Therapy: The meal is high in sodium. It's recommended to drink ${waterNeeded} cups of water today to flush out retained salts and prevent bloating.`);
        } else {
            lifestyleTips.push(`💧 Daily Reminder: Your water intake should not be less than ${waterNeeded} cups to ensure body hydration and efficient kidney function.`);
        }

        // --- Sleep and Recovery Recommendations ---
        const sleepHours = userData.sleepHours || 7;
        if (sleepHours < 6) {
            lifestyleTips.push(`🥱 Sleep Deprivation: You only slept ${sleepHours} hours, your body is under stress. A 20-minute nap is recommended, and avoid heavy meals.`);
        }

        // --- Vitamins and Supplements Recommendations ---
        if (userData.dailySteps < 2000) {
            lifestyleTips.push(`🌞 Lack of Sun Exposure: Your outdoor activity is low, you might suffer from Vitamin D deficiency. Try to get 15 minutes of sun exposure daily.`);
        }

        return lifestyleTips;
    },

    /**
     * 4. Comprehensive Main Function (Post-Processing Pipeline)
     * @param {Object} userProfile - Medical record (allergies, conditions)
     * @param {Object} userData - Activity and sleep data (dailySteps, sleepHours, baseCalories, targetGoal)
     * @param {Object|null} aiMealOutput - Smart meal analysis from the AI model
     * @returns {Object} - Comprehensive integrated report
     */
    process(userProfile, userData, aiMealOutput = null) {
        let alerts = [];
        let lifestyle = [];
        let totalCaloriesForActivity = userData.baseCalories || 0;

        if (aiMealOutput) {
            // Isolate calories and risks
            totalCaloriesForActivity += (aiMealOutput.calories || 0);
            alerts = this.checkHealthAlerts(userProfile, aiMealOutput);
        }

        // Generate sports and lifestyle recommendations
        const activity = this.suggestActivity(userData, totalCaloriesForActivity);
        lifestyle = this.analyzeLifestyle(userData, aiMealOutput);

        return {
            mealData: aiMealOutput,
            analysisReport: {
                healthAlerts: alerts,             // Serious medical warnings
                activitySuggestions: activity,    // Sports and steps programs
                lifestyleTherapy: lifestyle,      // Water, sleep, and vitamins recommendations
                currentTotalCalories: totalCaloriesForActivity
            }
        };
    }
};

export default AIHealthSmart;
