import { serviceCentres } from "../utils/centres";
import { useState } from "react";
import {
  getCurrentUser,
  getQueue,
  saveQueue,
  getPausedCentres,
  savePausedCentres,
} from "../utils/storage";
import { getWaitingCustomers } from "../utils/queueUtils";
import DashboardNavbar from "../components/DashboardNavbar";
import "../styles/dashboard.css";

function StaffDashboard() {
  const user = getCurrentUser();
  const [queue, setQueue] = useState(() => getQueue());
  const [pausedCentres, setPausedCentres] = useState(() => getPausedCentres());
  const handleTogglePause = (centreId) => {
    const updatedCentres = {
      ...pausedCentres,
      [centreId]: !pausedCentres[centreId],
    };

    setPausedCentres(updatedCentres);
    savePausedCentres(updatedCentres);
  };
  const totalWaiting = queue.filter(
    (customer) => customer.status === "waiting",
  ).length; 

  const totalServing = queue.filter(
    (customer) => customer.status === "serving",
  ).length;

  const totalServed = queue.filter(
    (customer) => customer.status === "served",
  ).length;

  const totalSkipped = queue.filter(
    (customer) => customer.status === "skipped",
  ).length;
  const handleCallNext = (centre) => {
    const currentQueue = getQueue();

    const nextCustomer = currentQueue.find(
      (customer) =>
        customer.centreId === centre.id && customer.status === "waiting",
    );

    if (!nextCustomer) {
      return;
    }

    const updatedQueue = currentQueue.map((customer) =>
      customer.id === nextCustomer.id
        ? { ...customer, status: "serving" }
        : customer,
    );

    saveQueue(updatedQueue);
    setQueue(updatedQueue);
  };
  const handleMarkServed = (customerId) => {
    const currentQueue = getQueue();

    const updatedQueue = currentQueue.map((customer) =>
      customer.id === customerId ? { ...customer, status: "served" } : customer,
    );

    saveQueue(updatedQueue);
    setQueue(updatedQueue);
  };
  const handleSkipCustomer = (customerId) => {
    const currentQueue = getQueue();

    const updatedQueue = currentQueue.map((customer) =>
      customer.id === customerId
        ? { ...customer, status: "skipped" }
        : customer,
    );

    saveQueue(updatedQueue);
    setQueue(updatedQueue);
  };
  return (
    <>
      <DashboardNavbar />

      <main className="dashboard-page">
        <div className="dashboard-header">
          <div>
            <h1 className="dashboard-greeting">
              Welcome, {user?.name || "Staff"}!
            </h1>

            <p className="dashboard-subtitle">
              Manage customers and keep your queues moving.
            </p>
          </div>
        </div>
        <section className="stats-grid">
          <div className="stat-card">
            <span>Total Waiting</span>
            <h3>{totalWaiting}</h3>
          </div>

          <div className="stat-card">
            <span>Currently Serving</span>
            <h3>{totalServing}</h3>
          </div>

          <div className="stat-card">
            <span>Total Served</span>
            <h3>{totalServed}</h3>
          </div>

          <div className="stat-card">
            <span>Total Skipped</span>
            <h3>{totalSkipped}</h3>
          </div>
        </section>
        <section className="centres-section">
          <div className="section-heading">
            <h2>Queue Management</h2>
            <p>View waiting customers across service centres.</p>
          </div>

          <div className="centres-grid">
            {serviceCentres.map((centre) => {
              const waitingCustomers = getWaitingCustomers(
                queue.filter((customer) => customer.centreId === centre.id),
              );
              const servingCustomers = queue.filter(
                (customer) =>
                  customer.centreId === centre.id &&
                  customer.status === "serving",
              );
              const isCurrentlyServing = servingCustomers.length > 0;
              return (
                <div className="centre-card" key={centre.id}>
                  <div className="centre-card-top">
                    <span className="centre-category">{centre.category}</span>

                    <span className="centre-status open">
                      {waitingCustomers.length} Waiting
                    </span>
                  </div>

                  <h3>{centre.name}</h3>
                  <button
                    className="pause-queue-button"
                    onClick={() => handleTogglePause(centre.id)}
                  >
                    {pausedCentres[centre.id] ? "Resume Queue" : "Pause Queue"}
                  </button>
                  {servingCustomers.length > 0 && (
                    <div className="staff-queue-list">
                      <p>
                        <strong>Currently Serving</strong>
                      </p>

                      {servingCustomers.map((customer) => (
                        <div className="staff-queue-item" key={customer.id}>
                          <div>
                            <strong>{customer.tokenNumber}</strong>
                            <small>{customer.customerName}</small>
                          </div>
                          <div>
                            <span>Serving</span>

                            <button
                              className="mark-served-button"
                              onClick={() => handleMarkServed(customer.id)}
                            >
                              Mark Served
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {waitingCustomers.length === 0 ? (
                    <p>No customers waiting right now.</p>
                  ) : (
                    <div className="staff-queue-list">
                      {waitingCustomers.map((customer) => (
                        <div className="staff-queue-item" key={customer.id}>
                          <div>
                            <strong>{customer.tokenNumber}</strong>
                            <small>{customer.customerName}</small>
                          </div>

                          <div>
                            <span>Waiting</span>

                            <button
                              className="skip-button"
                              onClick={() => handleSkipCustomer(customer.id)}
                            >
                              Skip
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <button
                    className="call-next-button"
                    onClick={() => handleCallNext(centre)}
                    disabled={
                      waitingCustomers.length === 0 ||
                      isCurrentlyServing ||
                      pausedCentres[centre.id]
                    }
                  >
                    {pausedCentres[centre.id]
                      ? "Queue Paused"
                      : isCurrentlyServing
                        ? "Finish Current Service First"
                        : "Call Next"}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </>
  );
}
export default StaffDashboard;
