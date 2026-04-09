import "../css/navbar.css";
import { Link, NavLink } from "react-router-dom";
import { useState } from "react";
function Navbar() {
    const [open, setOpen] = useState(false);
    return(
        <nav className="navbar">
        <Link to="/" className="nav-header"><h2>Chicken Management</h2></Link>
        <button className="hamburger-menu"
        type="button" 
        aria-label={open? "Close menu" : "Open menu"} 
        aria-expanded={open}
        onClick={() => setOpen(!open)}>
            {open ? "✕" : "☰" }
        </button>
        <ul className={open? "open" : ""}>
            <li><NavLink to="/chicken_dashboard">Dashboard</NavLink></li>
            <li><NavLink to="/coop">Coop management</NavLink></li>
            <li><NavLink to="/chicken">Chickens</NavLink></li>
        </ul>
        </nav>
    )    
}
export default Navbar;