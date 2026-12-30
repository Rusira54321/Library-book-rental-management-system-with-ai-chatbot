import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Header from "./components/Header";
import { AuthProvider, useAuth } from "./context/AuthContext";
import BooksPage from "./pages/BooksPage";
import BookDetailsPage from "./pages/BookDetailsPage";
import CartPage from "./pages/CartPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import OrdersPage from "./pages/OrdersPage";
import CheckoutSuccessPage from "./pages/CheckoutSuccessPage";
import AdminPage from "./pages/AdminPage";

function CustomerRoute({ children }) {
  const { user } = useAuth();
  return user && user.role !== "admin" ? children : <Navigate to={user?.role === "admin" ? "/admin" : "/login"} replace />;
}

function CartRoute({ children }) {
  const { user } = useAuth();
  return user?.role === "admin" ? <Navigate to="/admin" replace /> : children;
}

function AdminRoute({ children }) {
  const { user } = useAuth();
  return user?.role === "admin" ? children : <Navigate to="/" replace />;
}

function AppLayout() {
  return <><Header /><Routes>
    <Route path="/" element={<BooksPage />} />
    <Route path="/books/:bookId" element={<BookDetailsPage />} />
    <Route path="/cart" element={<CartRoute><CartPage /></CartRoute>} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/register" element={<RegisterPage />} />
    <Route path="/orders" element={<CustomerRoute><OrdersPage /></CustomerRoute>} />
    <Route path="/checkout-success" element={<CustomerRoute><CheckoutSuccessPage /></CustomerRoute>} />
    <Route path="/admin" element={<AdminRoute><AdminPage /></AdminRoute>} />
    <Route path="*" element={<main className="page-container"><h1>Page not found</h1></main>} />
  </Routes><footer className="site-footer">Library Book Rental Management System</footer></>;
}

export default function App() {
  return <BrowserRouter><AuthProvider><AppLayout /></AuthProvider></BrowserRouter>;
}
