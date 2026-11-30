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

// defines colors used for each recall classification, Class 1 is the most serious
const CLASS_COLORS = ["#c0392b", "#e0a030", "#5b9a7a"];

// defines colors used for each recall agency
const AGENCY_COLORS = ["#0f766e", "#6b8fd6"];

// defines styling for chart axis labels using CSS variable for text color
const AXIS_TICK = { fill: "var(--text)", fontSize: 13 };

// defines styling for chart tooltips so they match the theme in light & dark mode
const TOOLTIP_STYLE = { background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text)" };

export default function Discover() {
  // Empty strings = no filters, so insights cover every recall.
  const { insights, loading, error } = useRecalls("", "", "", "");

  // displays loading message while recall data is being fetched
  if (loading) {
    return <p className="dw-state" role="status">Loading recall insights…</p>;
  }

  // displays error message if recall data couldn't be loaded
  if (error) {
    return <p className="dw-state dw-error" role="alert">{error} Refresh the page to try again.</p>;
  }

  // creates data array containing the number of recalls for each classification
  const classData = [
    { name: "Class 1", count: insights.class1Recalls },
    { name: "Class 2", count: insights.class2Recalls },
    { name: "Class 3", count: insights.class3Recalls },
  ];

  // creates data array containing the number of recalls from each agency
  const agencyData = [
    { name: "FDA", count: insights.fdaRecalls },
    { name: "USDA", count: insights.usdaRecalls },
  ];

  // converts categoryCounts object into an array of objects for the chart
  const topCategories = Object.entries(insights.categoryCounts)
    .map(([name, count]) => ({ name, count })) // converts each category & its count into an object
    .sort((a, b) => b.count - a.count) // sorts categories from most recalls to least
    .slice(0, 10); // only keeps the top 10 categories

  // returns main Discover page displaying recall statistics & charts
  return (
    <>
      {/* page banner, shares its styling with the other pages */}
      <header className="header-1">
        <h1 className="main-header">Discover Recall Trends</h1>
        <p className="header-description">See which foods, agencies and risk classes dominate current recalls.</p>
      </header>

      <main className="dw-page">
        {/* displays summary statistics at the top of the page */}
        <div className="dw-stats">
          <div>
            <strong>{insights.totalRecalls}</strong> {/* displays total number of recalls */}
            <span>total recalls</span>
          </div>
          <div>
            <strong>{insights.class1Recalls}</strong> {/* displays number of Class 1 recalls */}
            <span>Class 1 (most serious)</span>
          </div>
          <div>
            <strong>{Object.keys(insights.categoryCounts).length}</strong> {/* counts how many different food categories exist */}
            <span>food categories</span>
          </div>
        </div>

        {insights.totalRecalls === 0 ? ( // checks if there are any recalls to display
          <p className="dw-empty">No recalls were returned, so there is nothing to chart yet.</p>
        ) : (
          // displays charts if recall data is available
          <div className="dw-grid">
            {/* bar chart showing how many recalls belong to each classification */}
            <section aria-label="Recalls by classification">
              <h2>Recalls by classification</h2>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={classData}> {/* uses classData array to create bar chart */}
                  <XAxis dataKey="name" tick={AXIS_TICK} /> {/* displays class names along x-axis */}
                  <YAxis allowDecimals={false} tick={AXIS_TICK} /> {/* displays recall counts along y-axis as whole numbers */}
                  <Tooltip contentStyle={TOOLTIP_STYLE} /> {/* displays more info when hovering over a bar */}
                  <Bar dataKey="count" name="Recalls">
                    {classData.map((entry, i) => ( // loops through classifications & assigns each bar a color
                      <Cell key={entry.name} fill={CLASS_COLORS[i]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </section>

            {/* pie chart showing recalls split between FDA & USDA */}
            <section aria-label="Recalls by agency">
              <h2>Recalls by agency</h2>
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={agencyData}
                    dataKey="count" // determines size of each pie slice based on recall count
                    nameKey="name" // uses agency name as label
                    innerRadius={55} // creates hole in middle for donut chart
                    outerRadius={90} // determines overall size of pie
                    label // displays labels directly on chart
                  >
                    {agencyData.map((entry, i) => ( // loops through agencies & assigns each slice a color
                      <Cell key={entry.name} fill={AGENCY_COLORS[i]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={TOOLTIP_STYLE} /> {/* displays agency info when hovering over a slice */}
                  <Legend /> {/* displays labels for each agency */}
                </PieChart>
              </ResponsiveContainer>
            </section>

            {/* bar chart showing the 10 food categories with the most recalls */}
            <section className="dw-wide" aria-label="Top food categories">
              <h2>Top food categories</h2>
              <ResponsiveContainer width="100%" height={Math.max(220, topCategories.length * 36)}> {/* adjusts chart height based on number of categories */}
                <BarChart data={topCategories} layout="vertical" margin={{ left: 20 }}> {/* creates horizontal bar chart */}
                  <XAxis type="number" allowDecimals={false} tick={AXIS_TICK} /> {/* displays recall counts along x-axis */}
                  <YAxis type="category" dataKey="name" width={150} tick={AXIS_TICK} /> {/* displays food category names along y-axis */}
                  <Tooltip contentStyle={TOOLTIP_STYLE} /> {/* displays category count when hovering over a bar */}
                  <Bar dataKey="count" name="Recalls" fill="#0f766e" /> {/* displays number of recalls for each category */}
                </BarChart>
              </ResponsiveContainer>
            </section>
          </div>
        )}

        {/* displays API attribution & license information */}
        <footer className="dw-attribution">
          Data from <a href="https://dailyfoodrecalls.com">Daily Food Recalls</a>, licensed under{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.
        </footer>
      </main>
    </>
  );
}