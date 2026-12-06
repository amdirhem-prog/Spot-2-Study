import { useState } from "react";
import SearchView from "./components/SearchView.jsx";
import BrowseView from "./components/BrowseView.jsx";
import LocationDetail from "./components/LocationDetail.jsx";
import { locationIdFromPath, navigate, usePath } from "./navigation.js";

const VIEWS = { search: { label: "Search", path: "/" }, browse: { label: "Browse", path: "/browse" } };

function viewFromPath(path) {
  return Object.keys(VIEWS).find((key) => VIEWS[key].path === path) ?? null;
}

export default function App() {
  const path = usePath();
  const locationId = locationIdFromPath(path);
  const pathView = viewFromPath(path);
  const [listView, setListView] = useState(pathView ?? "search");
  if (pathView && pathView !== listView) setListView(pathView);

  return (
    <div className="app">
      <header className="app-header">
        <h1>Spot 2 Study</h1>
        <nav className="view-tabs" aria-label="Views">
          {Object.entries(VIEWS).map(([key, { label, path: viewPath }]) => {
            const active = !locationId && listView === key;
            return (
              <button
                key={key}
                type="button"
                className={active ? "view-tab active" : "view-tab"}
                aria-current={active ? "page" : undefined}
                onClick={() => path !== viewPath && navigate(viewPath)}
              >
                {label}
              </button>
            );
          })}
        </nav>
      </header>
      <main>
        {/* Both views stay mounted so their results and filters are kept when switching or opening a detail. */}
        <div hidden={Boolean(locationId) || listView !== "search"}>
          <SearchView />
        </div>
        <div hidden={Boolean(locationId) || listView !== "browse"}>
          <BrowseView />
        </div>
        {locationId && <LocationDetail locationId={locationId} />}
      </main>
    </div>
  );
}
