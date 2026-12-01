# Food Recall Detective

Food Recall Detective is a React + TypeScript web app that brings FDA and USDA food recalls into one place. Users can search and filter recalls, see recall trends in charts, and save the food categories and allergens they care about to get a personal list of matching recalls.

## Features

| Page | Route | What it does |
|---|---|---|
| **Home** | `/` | Project introduction and an email sign-up form with validation and duplicate detection. |
| **Explore** | `/explore` | Search by product, brand, hazard or reason. Filter by food category, allergen and recall class. Results update as you type. |
| **Discover** | `/discover` | Summary statistics and Recharts visualizations: recalls by class, by agency, and top 10 food categories. |
| **Watchlist** | `/watchlist` | Choose categories and allergens. Matching recalls are shown, and your choices are saved in the browser. |

All pages show loading, error and empty states. The design is responsive and supports light and dark mode.

## Tech Stack

- **React 19** with hooks (`useState`, `useEffect`, `useMemo`)
- **TypeScript** for typed API data, hooks and component props
- **React Router** for client-side routing
- **Recharts** for charts
- **Vite** for development and builds
- **Daily Food Recalls API** as the open data source

## Data Source and Attribution

Data comes from the open [Daily Food Recalls API](https://dailyfoodrecalls.com/api/recalls.json), which combines FDA and USDA recalls in one JSON feed and needs no API key.

Daily Food Recalls data is licensed under **CC BY 4.0**. Attribution is required wherever the data is displayed.

## Project Structure

```
src/
├── App.tsx                  # Router, navigation bar and route definitions
├── main.tsx                 # App entry point
├── index.css                # Theme: CSS variables, light and dark mode
├── App.css                  # Shared layout and navigation styles
├── api/
│   └── dailyFoodRecalls.ts  # Fetches the API and maps raw JSON to Recall objects
├── hooks/
│   ├── useRecalls.ts        # Fetch, loading/error state, filtering, insights
│   └── useWatchlist.ts      # Load/save preferences and find matching recalls
├── pages/
│   ├── Home.tsx             # Sign-up form
│   ├── Explore.tsx          # Search and filters
│   ├── Discover.tsx         # Charts and statistics
│   └── Watchlist.tsx        # Preference picker and matches
├── types/
│   └── types.ts             # Shared TypeScript interfaces
└── utils/
    ├── filterRecalls.ts     # Search and filter logic
    ├── calculateInsights.ts # Dashboard statistics
    ├── matchWatchlist.ts    # Matches recalls to saved preferences
    ├── storage.ts           # Saves and loads watchlist preferences
    └── signups.ts           # Saves and checks email sign-ups
```

## How It Works

1. `fetchDailyFoodRecalls()` requests the JSON, keeps only records with an ID and an FDA or USDA agency, and maps each one into the app's `Recall` type. Missing or null values get fallbacks (for example `"Unknown product"` or an empty array), so components never need null checks.
2. `useRecalls()` stores the recalls, a loading flag and an error message with `useState`. It fetches once on load with `useEffect`, then uses `useMemo` to calculate `filteredRecalls` and `insights` only when the data or filters change.
3. Pages call the hooks and render the results. Pages never call the API directly.
4. `useWatchlist()` loads saved preferences from `localStorage`, saves them whenever they change, and uses `matchWatchlist()` to find matching recalls. If both a category and an allergen are selected, a recall must match both. Text is normalized (case, `&`, punctuation) before comparing.

### Using the hooks

```tsx
const { recalls, filteredRecalls, insights, loading, error } =
  useRecalls(searchTerm, selectedCategory, selectedAllergen, selectedClassification);
// Pass "" for any filter that is not selected.

const { preferences, matchedRecalls, updateCategories, updateAllergens, error } =
  useWatchlist(recalls);
```

### TypeScript types

`src/types/types.ts` defines the shared interfaces:

- `Recall`: the clean recall object used across the app (`source` is `"FDA" | "USDA"`)
- `DailyFoodRecallApiItem` and `DailyFoodRecallsApiResponse`: the raw API shape, with optional and nullable fields
- `RecallInsights`: statistics for the Discover page
- `WatchlistPreferences`: saved categories and allergens
- `ApiResult<T>` and `ApiError`: a generic result type and error shape

## Getting Started

**Requirements:** Node.js 20 or newer and npm.

```bash
git clone [repository URL]
cd Blueprint-Food-Recall-Project
npm install
npm run dev
```

Open the local URL that Vite prints (usually `http://localhost:5173`).

| Command | Purpose |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Type-check and create a production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |

## Deployment (Vercel)

1. Push the repository to GitHub.
2. In Vercel, choose **Add New Project** and import the repository.
3. Use the detected Vite settings (build command `npm run build`, output directory `dist`).
4. Deploy.

Because the app uses `BrowserRouter`, add a `vercel.json` so that opening `/explore` or another route directly does not return a 404:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/" }]
}
```

## Data Storage

There is no backend server. Two items are stored in the browser's `localStorage`:

- `food-recall-watchlist`: watchlist categories and allergens (validated when loaded; invalid data falls back to an empty watchlist)
- `foodRecallSignups`: email sign-ups from the Home page. These stay in the visitor's browser and no emails are sent.

## Accessibility and Responsiveness

- Colors are CSS variables in `src/index.css`. Dark mode switches them with `prefers-color-scheme`, and chart colors follow the same variables.
- Media queries adapt the layout for tablet and phone widths.
- Form fields use labels, and messages use `role="alert"` or `role="status"` so screen readers announce them.

## Team and Work Split

| Member | Responsibilities |
|---|---|
| Shreya Shah | Data layer: API, types, hooks, utilities |
| Kriti Agrawal | Home and Explore pages |
| Siya Patel | Discover and Watchlist pages |

[Edit this table so it matches who did what.]

## Known Limitations and Future Work

- Each page calls `useRecalls()` separately, so data is fetched again when the page changes. Sharing it with React Context or caching would avoid this.
- Reusable components (`RecallCard`, `SearchFilters`, `InsightCard`, `Navbar`, `LoadingState`, `ErrorMessage`) are planned. Their files in `src/components/` are still empty, and the page code currently handles this UI.
- Sign-ups are stored locally only. Real email alerts would need a backend.
- Ideas: more filters (date, state), saved recall details, and email alerts.

## Acknowledgements

- Recall data: [Daily Food Recalls](https://dailyfoodrecalls.com), CC BY 4.0
- Built for the Frontend Blueprint fellowship final project
