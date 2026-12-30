import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiRequest, getImageUrl, guestHeaders } from "../services/api";

export default function CartPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadCart() {
    try {
      const result = await apiRequest("/api/cart", { headers: guestHeaders() });
      setCart(result.data);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  useEffect(() => { loadCart(); }, []);

  async function updateQuantity(itemId, quantity) {
    setError("");
    try {
      const result = await apiRequest(`/api/cart/items/${itemId}`, { method: "PATCH", headers: guestHeaders(), body: JSON.stringify({ quantity: Number(quantity) }) });
      setCart(result.data);
    } catch (err) { setError(err.message); loadCart(); }
  }

  async function removeItem(itemId) {
    setError("");
    try {
      const result = await apiRequest(`/api/cart/items/${itemId}`, { method: "DELETE", headers: guestHeaders() });
      setCart(result.data);
    } catch (err) { setError(err.message); }
  }

  async function checkout() {
    if (!user) { navigate("/login", { state: { from: "/cart" } }); return; }
    setError(""); setNotice("");
    try {
      const result = await apiRequest("/api/cart/checkout", { method: "POST", headers: guestHeaders(), body: JSON.stringify({}) });
      navigate("/checkout-success", { state: result.data });
    } catch (err) { setError(err.message); }
  }

  if (loading) return <main className="page-container">Loading cart...</main>;
  const items = cart?.items || [];
  const totalBooks = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <main className="page-container">
      <div className="page-heading"><div><p className="eyebrow">Your selected books</p><h1>Rental Cart</h1></div></div>
      {error && <p className="error-message">{error}</p>}
      {!items.length ? <div className="empty-state"><h2>Your cart is empty</h2><p>Browse the catalog and add a book to get started.</p><Link className="button" to="/">Browse books</Link></div> : <>
        <section className="cart-list panel">
          {items.map((item) => <div className="cart-item" key={item._id}>
            {item.book?.coverImage ? <img src={getImageUrl(item.book.coverImage)} alt="Book cover" /> : <div className="cart-thumb">Book</div>}
            <div className="cart-item-info"><h3>{item.book?.title || "Book no longer available"}</h3><p className="muted">{item.book?.author} · {item.format}</p><span className="muted">{item.book?.availableCopiesCount ?? 0} available</span></div>
            <label className="quantity-control">Qty<input type="number" min="1" max={Math.min(20, item.book?.availableCopiesCount || 1)} value={item.quantity} onChange={(event) => updateQuantity(item._id, event.target.value)} /></label>
            <button className="button-link danger-text" onClick={() => removeItem(item._id)}>Remove</button>
          </div>)}
        </section>
        <section className="cart-summary panel"><div><strong>{totalBooks} book(s)</strong><p className="muted">Rental fee is calculated at checkout. The fee is set by the library.</p></div><button className="button" onClick={checkout}>Continue to checkout</button></section>
        {!user && <p className="muted">You can build your cart as a guest. Log in when you are ready to complete your rental.</p>}
      </>}
    </main>
  );
}
