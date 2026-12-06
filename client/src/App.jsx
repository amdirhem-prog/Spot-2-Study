import { useState } from "react";
import SearchView from "./components/SearchView.jsx";
import BrowseView from "./components/BrowseView.jsx";
import LocationDetail from "./components/LocationDetail.jsx";
import { locationIdFromPath, navigate, usePath } from "./navigation.js";

const VIEWS = { search: "Search", browse: "Browse" };

export default function App() {
  const [view, setView] = useState("search");
  const locationId = locationIdFromPath(usePath());

  function showView(key) {
    setView(key);
    if (locationId) navigate("/");
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Spot 2 Study</h1>
        <nav className="view-tabs" aria-label="Views">
          {Object.entries(VIEWS).map(([key, label]) => {
            const active = !locationId && view === key;
            return (
              <button
                key={key}
                type="button"
                className={active ? "view-tab active" : "view-tab"}
                aria-current={active ? "page" : undefined}
                onClick={() => showView(key)}
              >
                {label}
              </button>
            );
          })}
        </nav>
      </header>
      <main>
        {/* Search and Browse stay mounted while a detail view is open so their results are kept. */}
        <div hidden={Boolean(locationId)}>{view === "search" ? <SearchView /> : <BrowseView />}</div>
        {locationId && <LocationDetail locationId={locationId} />}
      </main>
    </div>
  );
}
