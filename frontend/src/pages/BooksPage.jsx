import { useEffect, useState } from "react";
import BookCard from "../components/BookCard";
import { apiRequest } from "../services/api";

const categories = ["fiction", "non-fiction", "academic", "comics", "biography", "textbook"];
const formats = ["hardcover", "paperback", "e-book"];

export default function BooksPage() {
  const [books, setBooks] = useState([]);
  const [filters, setFilters] = useState({ search: "", category: "", format: "", availability: "all" });
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ totalPages: 1, totalBooks: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");
      const params = new URLSearchParams({ page: String(page), limit: "9" });
      Object.entries(filters).forEach(([key, value]) => { if (value) params.set(key, value); });
      try {
        const result = await apiRequest(`/api/searchBooks?${params.toString()}`);
        if (active) {
          setBooks(result.data.books || []);
          setPagination(result.data.pagination || { totalPages: 1, totalBooks: 0 });
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally { if (active) setLoading(false); }
    }, 250);
    return () => { active = false; clearTimeout(timer); };
  }, [filters, page]);

  function updateFilter(event) {
    setFilters((current) => ({ ...current, [event.target.name]: event.target.value }));
    setPage(1);
  }

  return (
    <main className="page-container">
      <section className="page-heading">
        <div><p className="eyebrow">Find your next read</p><h1>Book Catalog</h1><p className="muted">Browse the collection and rent books for 14 days.</p></div>
      </section>
      <section className="filters panel">
        <label className="search-field">Search books<input name="search" value={filters.search} onChange={updateFilter} placeholder="Title, author or description" /></label>
        <label>Category<select name="category" value={filters.category} onChange={updateFilter}><option value="">All categories</option>{categories.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
        <label>Format<select name="format" value={filters.format} onChange={updateFilter}><option value="">All formats</option>{formats.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
        <label>Availability<select name="availability" value={filters.availability} onChange={updateFilter}><option value="all">All books</option><option value="available">Available only</option></select></label>
        <button className="button button-light filter-reset" onClick={() => { setFilters({ search: "", category: "", format: "", availability: "all" }); setPage(1); }}>Clear</button>
      </section>
      <div className="results-line">{pagination.totalBooks} books found</div>
      {error && <p className="error-message">{error}</p>}
      {loading ? <p>Loading books...</p> : books.length ? <div className="book-grid">{books.map((book) => <BookCard key={book._id} book={book} />)}</div> : <div className="empty-state"><h2>No books found</h2><p>Try changing your search or filters.</p></div>}
      {pagination.totalPages > 1 && <div className="pagination"><button className="button button-light" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>Previous</button><span>Page {page} of {pagination.totalPages}</span><button className="button button-light" disabled={page >= pagination.totalPages} onClick={() => setPage((current) => current + 1)}>Next</button></div>}
    </main>
  );
}
