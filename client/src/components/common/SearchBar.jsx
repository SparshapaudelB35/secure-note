import { Icon } from "../ui";

export default function SearchBar({
  value,
  onChange,
  placeholder = "Search...",
  label = "Search",
}) {
  return (
    <label className="search-box">
      <Icon name="search" />
      <input
        type="search"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        aria-label={label}
      />
    </label>
  );
}
