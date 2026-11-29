import { useMemo, useState } from "react";
import { useRecalls } from "../hooks/useRecalls";
import "./Explore.css";

//setting and storing what the user inputs
function Explore() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedAllergen, setSelectedAllergen] = useState("");
  const [selectedClassification, setSelectedClassification] = useState("");

  //passing the user input into recalls hook
  const {
    recalls,
    filteredRecalls,
    loading,
    error
  } = useRecalls(
    searchTerm,
    selectedCategory,
    selectedAllergen,
    selectedClassification
  );

  //building the dropdown options from the real data so the values always match what filterRecalls compares against
  const categoryOptions = useMemo(
    () => [...new Set(recalls.flatMap((recall) => recall.categories))].sort(),
    [recalls]
  );

  const allergenOptions = useMemo(
    () => [...new Set(recalls.flatMap((recall) => recall.allergens))].sort(),
    [recalls]
  );

  const classificationOptions = useMemo(
    () => [...new Set(recalls.map((recall) => recall.classification))].sort(),
    [recalls]
  );

  if (loading) {
    return <p className="loading">Loading food recalls...</p>;
  }

  if (error) {
    return <p className="error">Error: {error}</p>
  }

  return (
    <>

      <header className="header-1">
        <h1 className="main-header">Explore Food Recalls</h1>
        <p className="header-description">Search recent food recalls.</p>
      </header>

      <main>
        <section className="search-section">
          <h2 className="next-header">Search for a recall</h2>

          <form className="search-bar"
            onSubmit={(event) => event.preventDefault()}
          >
            <input
              type="text"
              aria-label="Search recalls"
              placeholder="Search by product, brand, or keyword..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
            <button className="submit-button" type="submit">Submit</button>
          </form>
        </section>

        <section className="filters">
          <h2 className="filer-header">Filter Recalls</h2>

          <div className="filter-box">
            <label htmlFor="food-category">Food Category</label>
            <select id="food-category"
              value={selectedCategory}
              onChange={(event) => setSelectedCategory(event.target.value)}
            >
              <option value="">All Categories</option>
              {categoryOptions.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>

          <div className="filter-box">
            <label htmlFor="allergens">Allergens</label>
            <select id="allergens"
              value={selectedAllergen}
              onChange={(event) => setSelectedAllergen(event.target.value)}
            >
              <option value="">All Allergens</option>
              {allergenOptions.map((allergen) => (
                <option key={allergen} value={allergen}>{allergen}</option>
              ))}
            </select>
          </div>

          <div className="filter-box">
            <label htmlFor="recall-classifications">Recall Classification</label>
            <select id="recall-classifications"
              value={selectedClassification}
              onChange={(event) => setSelectedClassification(event.target.value)}
            >
              <option value="">All Classifications</option>
              {classificationOptions.map((classification) => (
                <option key={classification} value={classification}>{classification}</option>
              ))}
            </select>
          </div>
        </section>

        <section className="recall-section">
          <h2 className="recall-header">Recent Food Recalls</h2>

          <div className="recalls">
            {filteredRecalls.length === 0 ?
              (<p className="nothing-found">No matching food recalls found.</p>)
              : (filteredRecalls.map((recall) =>
                <article className="recall-cards" key={recall.id}>
                  <h3>{recall.product}</h3>
                  <p><strong>Brand:</strong> {recall.brand}</p>
                  <p><strong>Reason for recall:</strong> {recall.reason}</p>
                  <p><strong>Hazard:</strong> {recall.hazard}</p>
                  <p><strong>Category:</strong> {recall.categories.join(", ")}</p>
                  <p><strong>Allergen:</strong> {recall.allergens.length > 0 ? recall.allergens.join(", ") : "None listed"}</p>
                  <p><strong>Classification:</strong> {recall.classification}</p>
                  <p><strong>Recall Date:</strong> {recall.recallDate}</p>
                  {recall.sourceUrl && (
                    <a href={recall.sourceUrl} target="_blank" rel="noreferrer">View Official Recall</a>
                  )}
                </article>
              ))}
          </div>
        </section>
      </main>

      <footer className="footer">Food Recall Detective</footer>
    </>
  );
}

export default Explore;