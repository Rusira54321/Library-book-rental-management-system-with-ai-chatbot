import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../services/api";

function formatDate(value) { return value ? new Date(value).toLocaleDateString() : "-"; }

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest("/api/cart/orders").then((result) => setOrders(result.data || [])).catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, []);

  return <main className="page-container"><div className="page-heading"><div><p className="eyebrow">Your account</p><h1>My Rentals</h1></div></div>
    {error && <p className="error-message">{error}</p>}
    {loading ? <p>Loading rental history...</p> : !orders.length ? <div className="empty-state"><h2>No rentals yet</h2><p>Your completed rentals will appear here.</p><Link className="button" to="/">Browse books</Link></div> : <div className="orders-list">{orders.map((order) => <section className="panel order-card" key={order._id}>
      <div className="order-heading"><div><span className="muted">Order ID</span><strong>{order._id}</strong></div><span className={`status-tag ${order.status}`}>{order.status}</span></div>
      <div className="order-dates"><p><span>Rental date</span><strong>{formatDate(order.rentalDate)}</strong></p><p><span>Due date</span><strong>{formatDate(order.dueDate)}</strong></p><p><span>Total fee</span><strong>{Number(order.totalFee).toFixed(2)}</strong></p></div>
      <h3>Books rented</h3><ul className="order-books">{order.books.map((item, index) => <li key={`${item._id || item.book?._id}-${index}`}><span>{item.title || item.book?.title || "Book"} · {item.format} × {item.quantity}</span><strong>{Number(item.fee).toFixed(2)}</strong></li>)}</ul>
    </section>)}</div>}
  </main>;
}
