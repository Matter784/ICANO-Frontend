import AiSearchCard from "./AiSearchCard";

export default function AiSearchList({ searches }) {
  return (
    <div className="space-y-3">
      {searches.map((search) => (
        <AiSearchCard key={search.searchId} search={search} />
      ))}
    </div>
  );
}
