import { useTheme } from "../components/ThemeProvider";
import DashboardNavbar from "../components/DashboardNavbar";
import { Sun, Moon, Settings as SettingsIcon, ArrowLeft } from "lucide-react";
import "../styles/dashboard.css";

function Settings() {
  const { theme, toggleTheme } = useTheme();

  return (
    <>
      <DashboardNavbar />

      <main className="dashboard-page">
        <div className="dashboard-header">
          <button
            className="settings-back-button"
            onClick={() => window.history.back()}
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </button>

          <h1 className="dashboard-greeting">
            <SettingsIcon size={26} />
            Settings
          </h1>

          <p>Customize your Turnora experience.</p>
        </div>

        <section className="settings-section">
          <h2>Appearance</h2>
          <p>Choose the theme you prefer.</p>

          <div className="theme-setting-card">
            <div className="theme-setting-info">
              <div className="theme-setting-icon">
                {theme === "dark" ? <Moon size={22} /> : <Sun size={22} />}
              </div>

              <div>
                <h3>{theme === "dark" ? "Dark Mode" : "Light Mode"}</h3>
                <p>
                  {theme === "dark"
                    ? "You're currently using dark mode."
                    : "You're currently using light mode."}
                </p>
              </div>
            </div>

            <button className="theme-toggle-button" onClick={toggleTheme}>
              Switch to {theme === "dark" ? "Light" : "Dark"} Mode
            </button>
          </div>
        </section>
      </main>
    </>
  );
}

export default Settings;
