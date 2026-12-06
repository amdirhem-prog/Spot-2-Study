import LocationCard from "./LocationCard.jsx";

export default function LocationList({ locations, loading, error, emptyMessage }) {
  if (error) return <p className="message error">{error}</p>;
  if (loading) return <p className="message">Loading…</p>;
  if (!locations.length) return <p className="message">{emptyMessage}</p>;
  return (
    <ul className="location-list">
      {locations.map((location) => (
        <LocationCard key={location.location_id} location={location} />
      ))}
    </ul>
  );
}
