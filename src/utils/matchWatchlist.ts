// Compares a user's saved preferences against our recall data and returns matching recalls.
import type { Recall, WatchlistPreferences } from "../types/types";

// Normalizes text so capitalization, punctuation, & extra spaces don't prevent a match.
function normalize(value: string): string {
    return value
        .toLowerCase()
        .trim()
        .replace(/&/g, "and")
        .replace(/[^a-z0-9]/g, "");
}

export function matchWatchlist(
    recalls: Recall[],
    preferences: WatchlistPreferences
): Recall[] {
    // Normalizes the selected categories before comparing them.
    const selectedCategories = preferences.categories
        .map(normalize)
        .filter(Boolean);

    // Normalizes the selected allergens before comparing them.
    const selectedAllergens = preferences.allergens
        .map(normalize)
        .filter(Boolean);

    // Returns no recalls if the user hasn't selected any preferences.
    if (selectedCategories.length === 0 && selectedAllergens.length === 0) {
        return [];
    }

    // Checks each recall to see whether it matches a selected preference.
    return recalls.filter((recall) => {
        // Normalizes the recall's categories.
        const recallCategories = recall.categories.map(normalize).filter(Boolean);

        // Normalizes the recall's allergens.
        const recallAllergens = recall.allergens.map(normalize).filter(Boolean);

        // Checks whether a selected category matches one of the recall's categories.
        const matchesCategory = selectedCategories.length === 0 ||
            selectedCategories.some((category) =>
                recallCategories.some((recallCategory) =>
                    recallCategory === category
                )
            );

        // Checks whether a selected allergen matches one of the recall's allergens.
        const matchesAllergen = selectedAllergens.length === 0 ||
            selectedAllergens.some((allergen) =>
                recallAllergens.some((recallAllergen) =>
                    recallAllergen === allergen
                )
            );

        // Includes the recall only if it matches BOTH selected preference groups.
        return matchesCategory && matchesAllergen;
    });
}
