import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import "./Navbar.css"; // Ensure you import the CSS file

function Navbar() {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const navigate = useNavigate();

    const logout = () => {
        localStorage.removeItem("access");
        localStorage.removeItem("refresh");
        navigate("/");
    };

    const toggleMenu = () => {
        setIsMobileMenuOpen(!isMobileMenuOpen);
    };

    const closeMenu = () => {
        setIsMobileMenuOpen(false);
    };

    return (
        <header className="navbar-header">
            <div className="navbar-container">
                {/* Brand / Logo */}
                <div className="navbar-brand">
                    <h2>Expense Tracker</h2>
                </div>

                {/* Mobile Menu Toggle Button */}
                <button 
                    className="mobile-menu-btn" 
                    onClick={toggleMenu}
                    aria-label="Toggle navigation"
                >
                    {/* Simple Hamburger/Close Icon using pure text/CSS */}
                    {isMobileMenuOpen ? "✕" : "☰"}
                </button>

                {/* Navigation Links */}
                <nav className={`navbar-links ${isMobileMenuOpen ? "active" : ""}`}>
                    <NavLink 
                        to="/dashboard" 
                        className={({ isActive }) => isActive ? "nav-item active-link" : "nav-item"}
                        onClick={closeMenu}
                    >
                        Dashboard
                    </NavLink>
                    
                    <NavLink 
                        to="/expenses" 
                        className={({ isActive }) => isActive ? "nav-item active-link" : "nav-item"}
                        onClick={closeMenu}
                    >
                        Expenses
                    </NavLink>
                    
                    <button className="nav-logout-btn" onClick={logout}>
                        Logout
                    </button>
                </nav>
            </div>
        </header>
    );
}

export default Navbar;