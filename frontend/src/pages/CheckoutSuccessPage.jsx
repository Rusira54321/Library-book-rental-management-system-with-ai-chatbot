import { Link, useLocation } from "react-router-dom";

export default function CheckoutSuccessPage() {
  const { state } = useLocation();
  const order = state?.order;
  return <main className="page-container"><section className="success-panel panel"><div className="success-mark">✓</div><p className="eyebrow">Rental complete</p><h1>Thank you!</h1><p>Your book rental has been placed successfully.</p>
    {order && <div className="confirmation-details"><p><span>Order ID</span><strong>{order._id}</strong></p><p><span>Rental date</span><strong>{new Date(order.rentalDate).toLocaleDateString()}</strong></p><p><span>Due date</span><strong>{new Date(order.dueDate).toLocaleDateString()}</strong></p><p><span>Total fee</span><strong>{Number(order.totalFee).toFixed(2)}</strong></p></div>}
    <p className="muted">{state?.emailSent ? "A confirmation email has been sent to your registered email address." : "Your order is saved. Email delivery may not be configured on the server."}</p>
    <div className="success-actions"><Link className="button" to="/orders">View my rentals</Link><Link className="button button-light" to="/">Continue browsing</Link></div>
  </section></main>;
}
