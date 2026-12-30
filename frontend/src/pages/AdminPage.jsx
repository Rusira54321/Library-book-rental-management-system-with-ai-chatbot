import { useEffect, useState } from "react";
import { apiRequest, getImageUrl } from "../services/api";

const emptyForm = { title: "", author: "", description: "", category: "fiction", format: "paperback", availableCopiesCount: "1" };

export default function AdminPage() {

  const [books, setBooks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [image, setImage] = useState(null);
  const [stock, setStock] = useState({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadBooks() {
    const result = await apiRequest("/api/searchBooks?page=1&limit=100");
    setBooks(result.data.books || []);
  }
  useEffect(() => { loadBooks().catch((err) => setError(err.message)); }, []);

  async function createBook(event) {
    event.preventDefault(); 
    setError(""); 
    setMessage("");
    if (!image) 
    { 
      setError("Please choose a cover image."); 
      return; 
    }
    const body = new FormData();
    Object.entries(form).forEach(([key, value]) => body.append(key, value));
    body.append("image", image);
    try {
      await apiRequest("/api/book/create", { method: "POST", body });
      setForm(emptyForm); 
      setImage(null); 
      event.target.reset(); 
      setMessage("Book added successfully."); 
      await loadBooks();
    } catch (err) {
       setError(err.message); 
      }
  }

  async function increaseStock(bookId) {
    setError(""); 
    setMessage("");

    try { 
      await apiRequest(`/api/book/increaseStocks/${bookId}`, { method: "PATCH", body: JSON.stringify({ newBookCount: stock[bookId] }) });
      setStock({ ...stock, [bookId]: "" }); 
      setMessage("Available copies updated."); 
      await loadBooks(); 
    }
    catch (err) 
    { 
      setError(err.message); 
    }
  }

  async function deleteBook(bookId) {
    if (!window.confirm("Delete this book from the catalog?"))
      { 
        return;
      }
    try { 
      await apiRequest(`/api/book/deleteBook/${bookId}`, { method: "DELETE" });
      setMessage("Book deleted."); 
      await loadBooks(); 
    }
    catch (err) { 
      setError(err.message); 
    }
  }

  return <main className="page-container">
    <div className="page-heading">
      <div>
        <p className="eyebrow">Administrator</p><h1>Manage Books</h1>
      </div>
    </div>
    {message && <p className="success-message">{message}</p>}{error && <p className="error-message">{error}</p>}
    <form className="panel admin-form" onSubmit={createBook}>
      <h2>Add a book</h2>
      <div className="admin-form-grid">
      <label>Title<input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
      <label>Author<input required value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} /></label>
      <label>Category<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{["fiction", "non-fiction", "academic", "comics", "biography", "textbook"].map((v) => <option key={v}>{v}</option>)}</select></label>
      <label>Format<select value={form.format} onChange={(e) => setForm({ ...form, format: e.target.value })}>{["hardcover", "paperback", "e-book"].map((v) => <option key={v}>{v}</option>)}</select></label>
      <label>Available copies<input type="number" min="0" required value={form.availableCopiesCount} onChange={(e) => setForm({ ...form, availableCopiesCount: e.target.value })} /></label>
      <label>Cover image<input type="file" accept="image/jpeg,image/png,image/webp" required onChange={(e) => setImage(e.target.files[0])} /></label>
      <label className="full-width">Description<textarea rows="4" minLength="20" required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
    </div>
    <button className="button">Add book</button>
    </form>
    <section className="panel admin-book-list"><h2>Catalog books ({books.length})</h2>{books.map((book) => <div className="admin-book-row" key={book._id}>
      {book.coverImage ? <img src={getImageUrl(book.coverImage)} alt="" /> : <div className="cart-thumb">Book</div>}
      <div className="admin-book-name">
        <strong>{book.title}</strong><span className="muted">{book.author} · {book.availableCopiesCount} available</span>
      </div>
      <div className="stock-update">
        <input aria-label="Copies to add" type="number" min="1" placeholder="Qty" value={stock[book._id] || ""} onChange={(e) => setStock({ ...stock, [book._id]: e.target.value })} /><button className="button button-small" disabled={!stock[book._id] || Number(stock[book._id]) < 1} onClick={() => increaseStock(book._id)}>Add stock</button>
      </div>
      <button className="button-link danger-text" onClick={() => deleteBook(book._id)}>Delete</button>
    </div>)}
    </section>
  </main>;
}
