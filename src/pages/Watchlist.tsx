// to view in different screens, for mac: cmd + option + i, then cmd + shift + m

import { useMemo } from "react";
import { useRecalls } from "../hooks/useRecalls";
import { useWatchlist } from "../hooks/useWatchlist";
import type { Recall } from "../types/types";
import "./DiscoverWatchlist.css";

interface PickerProps {
    legend: string;
    options: string[];
    selected: string[];
    onChange: (next: string[]) => void;
}

// defines info needed to display preference picker & update its selections
function PreferencePicker({ legend, options, selected, onChange }: PickerProps) {
    // creates reusable React component instead of separately writing checkbox UI
    function toggle(option: string) { // handles what happens when user clicks checkbox
        onChange( // adds option if isn't selected, or removes it if it alr is
            selected.includes(option) // option alr is selected
                ? selected.filter((item) => item !== option) // removes option from selected array
                : [...selected, option] // option isn't selected, so adds it to array
        );
    }

    // returns HTML structure React displays on the page
    return (
        <fieldset className="dw-picker">
            <legend>{legend}</legend>
            {options.length === 0 ? ( // displays message if there aren't any options available
                <p className="dw-muted">No options available in the current data.</p>
            ) : (
                <div className="dw-chips">
                    {options.map((option) => ( // loops through all elements in options array & creates JSX for each
                        <label key={option} className={selected.includes(option) ? "dw-chip dw-on" : "dw-chip"}>
                            <input
                                type="checkbox"
                                checked={selected.includes(option)} // checks box if option alr is selected
                                onChange={() => toggle(option)} // calls toggle when checkbox is clicked
                            />
                            {option}
                        </label>
                    ))}
                </div>
            )}
        </fieldset>
    );
}

// Simple stand-in card, swap later for shared RecallCard once other teammate builds it
// receives one recall object, displays the information about that recall
function MatchCard({ recall }: { recall: Recall }) {
    return (
        <li className="dw-match"> {/* product name */}
            <h3>{recall.product}</h3>
            <p className="dw-muted"> {/* displays recall information */}
                {recall.brand} · {recall.classification} · {recall.source} · {recall.recallDate}
            </p>
            <p>{recall.reason}</p> {/* displays recall reason */}
            {recall.allergens.length > 0 && ( // displays allergens conditionally
                <p className="dw-muted">Allergens: {recall.allergens.join(", ")}</p>
            )}
            {recall.sourceUrl && ( // official notice link
                <a href={recall.sourceUrl} target="_blank" rel="noreferrer">
                    View official notice
                </a>
            )}
        </li>
    );
}

export default function Watchlist() {
    // fetches current recall data from API
    const { recalls, loading, error: loadError } = useRecalls("", "", "", "");

    // gets saved watchlist preferences, recalls matching those preferences, & functions to update them
    const {
        preferences,
        matchedRecalls,
        updateCategories,
        updateAllergens,
        error: saveError,
    } = useWatchlist(recalls);

    // creates list of category options from current recalls & saved preferences
    const categoryOptions = useMemo(
        () => [...new Set([...recalls.flatMap((r) => r.categories), ...preferences.categories])].sort(),
        [recalls, preferences.categories] // reruns if recall data or saved categories change
    );

    // creates list of allergen options from current recalls & saved preferences
    const allergenOptions = useMemo(
        () => [...new Set([...recalls.flatMap((r) => r.allergens), ...preferences.allergens])].sort(),
        [recalls, preferences.allergens] // reruns if recall data or saved allergens change
    );

    // checks if user has selected at least one category or allergen
    const hasPreferences = preferences.categories.length + preferences.allergens.length > 0;

    // displays loading message while recall data is being fetched
    if (loading) {
        return <p className="dw-state" role="status">Loading recalls…</p>;
    }

    // displays error message if recall data couldn't be loaded
    if (loadError) {
        return <p className="dw-state dw-error" role="alert">{loadError} Refresh the page to try again.</p>;
    }

    // returns main watchlist page once data is loaded
    return (
        <>
            {/* page banner, shares its styling with the other pages */}
            <header className="header-1">
                <h1 className="main-header">Your Watchlist</h1>
                <p className="header-description">
                    Choose the food categories and allergens you want to track. Matching recalls appear below,
                    and your choices are saved in this browser.
                </p>
            </header>

            <main className="dw-page">
                {saveError && <p className="dw-error" role="alert">{saveError}</p>} {/* displays error if preferences couldn't be saved */}

                {/* preference picker for food categories */}
                <PreferencePicker
                    legend="Food categories"
                    options={categoryOptions}
                    selected={preferences.categories}
                    onChange={updateCategories}
                />

                {/* preference picker for allergens */}
                <PreferencePicker
                    legend="Allergens"
                    options={allergenOptions}
                    selected={preferences.allergens}
                    onChange={updateAllergens}
                />

                {/* clear button only appears if user has selected preferences */}
                {hasPreferences && (
                    <button
                        type="button"
                        className="dw-clear"
                        onClick={() => {
                            updateCategories([]); // clears selected categories
                            updateAllergens([]); // clears selected allergens
                        }}
                    >
                        Clear all preferences
                    </button>
                )}

                {/* section displaying recalls matching the user's selections */}
                <section aria-live="polite">
                    <h2>
                        {hasPreferences
                            ? `${matchedRecalls.length} matching recall${matchedRecalls.length === 1 ? "" : "s"}` // displays number of matching recalls & handles singular/plural
                            : "Matching recalls"}
                    </h2>

                    {!hasPreferences ? ( // checks if user has selected any preferences
                        <p className="dw-empty">
                            Your watchlist is empty. Select a category or allergen above to start tracking recalls.
                        </p>
                    ) : matchedRecalls.length === 0 ? ( // displays message if no recalls match selected preferences
                        <p className="dw-empty">
                            No current recalls match your selections. Check back later or add more categories.
                        </p>
                    ) : (
                        // displays cards for recalls that match the user's preferences
                        <ul className="dw-matches">
                            {matchedRecalls.map((recall) => ( // loops through matched recalls & creates a card for each one
                                <MatchCard key={recall.id} recall={recall} />
                            ))}
                        </ul>
                    )}
                </section>

                {/* displays API attribution & license information */}
                <footer className="dw-attribution">
                    Data from <a href="https://dailyfoodrecalls.com">Daily Food Recalls</a>, licensed under{" "}
                    <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.
                </footer>
            </main>
        </>
    );
}