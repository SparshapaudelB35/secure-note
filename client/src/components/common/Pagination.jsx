export default function Pagination({ page = 1, pages = 1, onChange }) {
  return (
    <nav className="pagination" aria-label="Pagination">
      <button disabled={page === 1} onClick={() => onChange(page - 1)} aria-label="Previous page">
        ‹
      </button>
      {Array.from({ length: pages }, (_, index) => index + 1).map((item) => (
        <button
          key={item}
          className={item === page ? "active" : ""}
          aria-current={item === page ? "page" : undefined}
          onClick={() => onChange(item)}
        >
          {item}
        </button>
      ))}
      <button disabled={page === pages} onClick={() => onChange(page + 1)} aria-label="Next page">
        ›
      </button>
    </nav>
  );
}
