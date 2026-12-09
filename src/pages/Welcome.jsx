import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
function Welcome() {
  return (
    <>
      <Navbar />

      <main className="welcome-page">
        <h1>Turnora</h1>
        <p>Your turn, without the wait.</p>

        <p>
          Skip the physical queue. Join digitally, track your position, and
          arrive when it's almost your turn.
        </p>

        <div>
          <Link to="/signup" className="welcome-button">
            Get Started
          </Link>

          <Link to="/login" className="welcome-button secondary">
            Login
          </Link>
        </div>
      </main>
    </>
  );
}

export default Welcome;
