//compares a user's saved preferences against our recall data and returns a match
import type { Recall, WatchlistPreferences } from "../types/types";
export function matchWatchlist(recalls: Recall[], preferences: WatchlistPreferences): Recall[] {
    const hasCategories = preferences.categories.length > 0;
    const hasAllergens = preferences.allergens.length > 0;

    //nothing selected means there is nothing to match
    if (!hasCategories && !hasAllergens) {
        return [];
    }

    return recalls.filter((recall) => {
        //a recall only needs to be in one of the selected categories, because each recall has just one food type
        const matchesCategory =
            !hasCategories ||
            preferences.categories.some(
                (category) =>
                    recall.categories.some((recallCategory) =>
                        recallCategory.toLowerCase() === category.toLowerCase())
            );

        //a recall has to include every selected allergen, extra allergens are fine
        const matchesAllergens =
            !hasAllergens ||
            preferences.allergens.every(
                (allergen) =>
                    recall.allergens.some((recallAllergen) =>
                        recallAllergen.toLowerCase() === allergen.toLowerCase())
            );

        //both groups have to pass, a group with nothing selected is skipped
        return matchesCategory && matchesAllergens;
    });
}
