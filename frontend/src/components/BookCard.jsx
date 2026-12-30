import { Link } from "react-router-dom";
import { getImageUrl } from "../services/api";

export default function BookCard({ book }) {
  return (
    <article className="book-card">
      <Link to={`/books/${book._id}`} className="book-cover-link">
        {book.coverImage ? <img className="book-cover" src={getImageUrl(book.coverImage)} alt={`${book.title} cover`} /> : <div className="cover-placeholder">No cover</div>}
      </Link>
      <div className="book-card-content">
        <span className="category-tag">{book.category}</span>
        <h3><Link to={`/books/${book._id}`}>{book.title}</Link></h3>
        <p className="muted">{book.author}</p>
        <p className={book.availableCopiesCount > 0 ? "available" : "unavailable"}>
          {book.availableCopiesCount > 0 ? `${book.availableCopiesCount} copies available` : "Currently unavailable"}
        </p>
        <Link className="text-link" to={`/books/${book._id}`}>View details</Link>
      </div>
    </article>
  );
}
