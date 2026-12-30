import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiRequest, getImageUrl, guestHeaders } from "../services/api";

export default function BookDetailsPage() {
  const { bookId } = useParams();
  const { user } = useAuth();
  const [book, setBook] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest(`/api/searchBooks?search=${encodeURIComponent("")}&page=1&limit=100`)
      .then((result) => setBook((result.data.books || []).find((item) => item._id === bookId) || null))
      .catch((err) => setError(err.message));
  }, [bookId]);

  async function addToCart() {
    setError(""); setMessage("");
    try {
      await apiRequest("/api/cart/items", { method: "POST", headers: guestHeaders(), body: JSON.stringify({ bookId, format: book.format, quantity }) });
      setMessage("Book added to your cart.");
    } catch (err) { setError(err.message); }
  }

  if (error && !book) return <main className="page-container"><p className="error-message">{error}</p><Link to="/">Back to books</Link></main>;
  if (!book) return <main className="page-container">Loading book details...</main>;

  return (
    <main className="page-container">
      <p><Link className="text-link" to="/">← Back to catalog</Link></p>
      <section className="details-layout panel">
        <div className="details-cover">{book.coverImage ? <img src={getImageUrl(book.coverImage)} alt={`${book.title} cover`} /> : <div className="cover-placeholder">No cover</div>}</div>
        <div className="details-content">
          <span className="category-tag">{book.category}</span>
          <h1>{book.title}</h1><p className="muted">by {book.author}</p>
          <p>{book.description}</p>
          <dl className="book-facts"><div><dt>Format</dt><dd>{book.format}</dd></div><div><dt>Available copies</dt><dd>{book.availableCopiesCount}</dd></div></dl>
          {user?.role !== "admin" && (book.availableCopiesCount > 0 ? <div className="add-cart-row"><label>Quantity<input type="number" min="1" max={Math.min(20, book.availableCopiesCount)} value={quantity} onChange={(event) => setQuantity(Math.max(1, Math.min(Number(event.target.value) || 1, 20, book.availableCopiesCount)))} /></label><button className="button" onClick={addToCart}>Add to cart</button></div> : <p className="unavailable">This book is currently unavailable.</p>)}
          {user?.role !== "admin" && message && <p className="success-message">{message} <Link to="/cart">View cart</Link></p>}{error && <p className="error-message">{error}</p>}
        </div>
      </section>
    </main>
  );
}
