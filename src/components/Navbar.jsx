import { Link } from 'react-router-dom'
import { Clock } from 'lucide-react'

function Navbar() {
  return (
    <nav className="navbar">
      <Link to="/" className="navbar-logo">
        <Clock size={24} />
        <span>Turnora</span>
      </Link>

      <div className="navbar-links">
        <Link to="/login">Login</Link>
        <Link to="/signup" className="navbar-signup">
          Get Started
        </Link>
      </div>
    </nav>
  )
}

export default Navbar