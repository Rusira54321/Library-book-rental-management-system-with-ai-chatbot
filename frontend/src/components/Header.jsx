import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {

    try {
      await logout();
      navigate("/", { replace: true });
      
    } catch (error) {
      window.alert(error.message || "Unable to log out. Please try again.");
    }
  
  }

  return (
    <header className="site-header">
      <Link className="brand" to="/">Library Rental</Link>
      <nav>
        <NavLink to="/">Books</NavLink>
        {user?.role !== "admin" && <NavLink to="/cart">Cart</NavLink>}
        {user && user.role !== "admin" && <NavLink to="/orders">My Rentals</NavLink>}
        {user?.role === "admin" && <NavLink to="/admin">Manage Books</NavLink>}
      </nav>
      <div className="header-account">
        {user ? (
          <>
            <span className="welcome">Hi, {user.name}</span>
            <button type="button" className="button button-small" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link className="button button-small" to="/register">Register</Link>
          </>
        )}
      </div>
    </header>
  );
}
