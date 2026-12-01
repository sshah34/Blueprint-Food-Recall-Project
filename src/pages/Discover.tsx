
import {
  Bar,
  BarChart,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useRecalls } from "../hooks/useRecalls";
import "./DiscoverWatchlist.css";

// Defines colors used for each recall classification. Class 1 is the most serious.
const CLASS_COLORS = ["#c0392b", "#e0a030", "#5b9a7a"];

// Defines colors used for each recall agency.
const AGENCY_COLORS = ["#0f766e", "#6b8fd6"];

// Defines styling for chart axis labels using CSS variable for text color.
const AXIS_TICK = { fill: "var(--text)", fontSize: 13 };

// Defines styling for chart tooltips so they match the theme in light & dark mode.
const TOOLTIP_STYLE = {
  background: "var(--surface)",
  border: "1px solid var(--border)",
  color: "var(--text)",
};

export default function Discover() {
  // Empty strings = no filters, so insights cover every recall.
  const { insights, loading, error } = useRecalls("", "", "", "");

  // Displays loading message while recall data is being fetched.
  if (loading) {
    return (
      <p className="dw-state" role="status">
        Loading recall insights…
      </p>
    );
  }

  // Displays error message if recall data couldn't be loaded.
  if (error) {
    return (
      <p className="dw-state dw-error" role="alert">
        {error} Refresh the page to try again.
      </p>
    );
  }

  // Creates a data array containing the number of recalls for each classification.
  const classData = [
    { name: "Class 1", count: insights.class1Recalls },
    { name: "Class 2", count: insights.class2Recalls },
    { name: "Class 3", count: insights.class3Recalls },
  ];

  // Creates a data array containing the number of recalls from each agency.
  const agencyData = [
    { name: "FDA", count: insights.fdaRecalls },
    { name: "USDA", count: insights.usdaRecalls },
  ];

  // Converts categoryCounts object into an array of objects for the chart.
  const topCategories = Object.entries(insights.categoryCounts)
    .map(([name, count]) => ({ name, count })) // Converts each category & its count into an object.
    .sort((a, b) => b.count - a.count) // Sorts categories from most recalls to least.
    .slice(0, 10); // Only keeps the top 10 categories.

  // Returns the main Discover page displaying recall statistics & charts.
  return (
    <>
      {/* Page banner, shares its styling with the other pages. */}
      <header className="header-1">
        <h1 className="main-header">Discover Recall Trends</h1>
        <p className="header-description">
          See which foods, agencies and risk classes dominate current
          recalls.
        </p>
      </header>

      <main className="dw-page dw-discover">
        {/* Displays summary statistics at the top of the page. */}
        <div className="dw-stats">
          <div>
            <strong>{insights.totalRecalls}</strong>
            {/* Displays total number of recalls. */}
            <span>total recalls</span>
          </div>

          <div>
            <strong>{insights.class1Recalls}</strong>
            {/* Displays number of Class 1 recalls. */}
            <span>Class 1 (most serious)</span>
          </div>

          <div>
            <strong>
              {Object.keys(insights.categoryCounts).length}
            </strong>
            {/* Counts how many different food categories exist. */}
            <span>food categories</span>
          </div>
        </div>

        {insights.totalRecalls === 0 ? (
          // Checks if there are any recalls to display.
          <p className="dw-empty">
            No recalls were returned, so there is nothing to chart yet.
          </p>
        ) : (
          // Displays charts if recall data is available.
          <div className="dw-grid">
            {/* Bar chart showing how many recalls belong to each classification. */}
            <section aria-label="Recalls by classification">
              <h2>Recalls by classification</h2>

              <ResponsiveContainer width="100%" height={280}>
                {/* Uses classData array to create bar chart. */}
                <BarChart
                  data={classData}
                  margin={{
                    top: 10,
                    right: 10,
                    left: 0,
                    bottom: 5,
                  }}
                >
                  {/* Displays class names along x-axis. */}
                  <XAxis
                    dataKey="name"
                    tick={AXIS_TICK}
                    interval={0}
                  />

                  {/* Displays recall counts along y-axis as whole numbers. */}
                  <YAxis
                    allowDecimals={false}
                    tick={AXIS_TICK}
                    width={40}
                  />

                  {/* Displays more info when hovering over a bar. */}
                  <Tooltip contentStyle={TOOLTIP_STYLE} />

                  <Bar dataKey="count" name="Recalls">
                    {/* Loops through classifications & assigns each bar a color. */}
                    {classData.map((entry, i) => (
                      <Cell
                        key={entry.name}
                        fill={CLASS_COLORS[i]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </section>

            {/* Pie chart showing recalls split between FDA & USDA. */}
            <section aria-label="Recalls by agency">
              <h2>Recalls by agency</h2>

              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={agencyData}
                    dataKey="count"
                    // Determines size of each pie slice based on recall count.
                    nameKey="name"
                    // Uses agency name as label.
                    innerRadius={55}
                    // Creates hole in middle for donut chart.
                    outerRadius={90}
                    // Determines overall size of pie.
                    label
                  // Displays labels directly on chart.
                  >
                    {/* Loops through agencies & assigns each slice a color. */}
                    {agencyData.map((entry, i) => (
                      <Cell
                        key={entry.name}
                        fill={AGENCY_COLORS[i]}
                      />
                    ))}
                  </Pie>

                  {/* Displays agency info when hovering over a slice. */}
                  <Tooltip contentStyle={TOOLTIP_STYLE} />

                  {/* Displays labels for each agency. */}
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </section>

            {/* Bar chart showing the 10 food categories with the most recalls. */}
            <section
              className="dw-wide"
              aria-label="Top food categories"
            >
              <h2>Top food categories</h2>

              {/* Adjusts chart height based on number of categories. */}
              <ResponsiveContainer
                width="100%"
                height={Math.max(240, topCategories.length * 40)}
              >
                {/* Creates horizontal bar chart. */}
                <BarChart
                  data={topCategories}
                  layout="vertical"
                  margin={{
                    top: 10,
                    right: 20,
                    left: 20,
                    bottom: 5,
                  }}
                >
                  {/* Displays recall counts along x-axis. */}
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={AXIS_TICK}
                  />

                  {/* Displays food category names along y-axis. */}
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={160}
                    tick={AXIS_TICK}
                  />

                  {/* Displays category count when hovering over a bar. */}
                  <Tooltip contentStyle={TOOLTIP_STYLE} />

                  {/* Displays number of recalls for each category. */}
                  <Bar
                    dataKey="count"
                    name="Recalls"
                    fill="#0f766e"
                  />
                </BarChart>
              </ResponsiveContainer>
            </section>
          </div>
        )}

        {/* Displays API attribution & license information. */}
        <footer className="dw-attribution">
          Data from{" "}
          <a href="https://dailyfoodrecalls.com">
            Daily Food Recalls
          </a>
          , licensed under{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/">
            CC BY 4.0
          </a>
          .
        </footer>
      </main>
    </>
  );
}