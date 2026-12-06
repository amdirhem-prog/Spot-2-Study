import { useState } from "react";
import SearchView from "./components/SearchView.jsx";
import BrowseView from "./components/BrowseView.jsx";

const VIEWS = { search: "Search", browse: "Browse" };

export default function App() {
  const [view, setView] = useState("search");

  return (
    <div className="app">
      <header className="app-header">
        <h1>Spot 2 Study</h1>
        <nav className="view-tabs" aria-label="Views">
          {Object.entries(VIEWS).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={view === key ? "view-tab active" : "view-tab"}
              aria-current={view === key ? "page" : undefined}
              onClick={() => setView(key)}
            >
              {label}
            </button>
          ))}
        </nav>
      </header>
      <main>{view === "search" ? <SearchView /> : <BrowseView />}</main>
    </div>
  );
}
