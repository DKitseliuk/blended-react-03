import css from "./SearchBox.module.css";

interface SearchBoxProps {
  onChange: (newQuery: string) => void;
}

export default function SearchBox({ onChange }: SearchBoxProps) {
  return (
    <input
      className={css.input}
      type="text"
      placeholder="Search posts"
      onChange={(event) => onChange(event.target.value)}
    />
  );
}
