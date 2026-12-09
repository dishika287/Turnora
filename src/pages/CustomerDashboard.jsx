import { useState, useEffect } from "react";
import {
  getQueue,
  addToQueue,
  saveQueue,
  getPausedCentres,
  getCurrentUser,
} from "../utils/storage";
import {
  generateTokenNumber,
  getQueuePosition,
  estimateWaitTime,
  formatWaitTime,
  getCrowdStatus,
  getWaitingCustomers,
  getQueueMilestone,
} from "../utils/queueUtils";
import { serviceCentres } from "../utils/centres";
import { isCentreOpen } from "../utils/queueUtils";
import DashboardNavbar from "../components/DashboardNavbar";
import "../styles/dashboard.css";

function CustomerDashboard() {
  const user = getCurrentUser();
  const pausedCentres = getPausedCentres();
  const [queueData, setQueueData] = useState(() => getQueue());
  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key === "turnora-queue") {
        setQueueData(getQueue());
      }

      if (event.key === "turnora-paused-centres") {
        // Refresh the page's pause status when staff change it.
        window.location.reload();
      }
    };

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);
  useEffect(() => {
    const updatedTokens = {};

    serviceCentres.forEach((centre) => {
      const centreQueue = queueData.filter(
        (customer) => customer.centreId === centre.id,
      );

      const existingToken = centreQueue.find(
        (customer) =>
          customer.customerId === user?.id && customer.status === "waiting",
      );

      if (existingToken) {
        const position = getQueuePosition(centreQueue, existingToken.id);

        updatedTokens[centre.id] = {
          tokenNumber: existingToken.tokenNumber,
          position,
          waitTime:
            existingToken.status === "serving"
              ? "It's your turn!"
              : formatWaitTime(
                  estimateWaitTime(position, centre.averageServiceTime),
                ),
          status: existingToken.status,
        };
      }
    });

    setJoinedTokens(updatedTokens);
  }, [queueData, user?.id]);
  const [joinedTokens, setJoinedTokens] = useState(() => {
    const queue = getQueue();
    const customerTokens = {};

    serviceCentres.forEach((centre) => {
      const centreQueue = queue.filter(
        (customer) => customer.centreId === centre.id,
      );

      const existingToken = centreQueue.find(
        (customer) =>
          customer.customerId === user?.id &&
          (customer.status === "waiting" || customer.status === "serving"),
      );

      if (existingToken) {
        const position =
          existingToken.status === "serving"
            ? 0
            : getQueuePosition(centreQueue, existingToken.id);

        customerTokens[centre.id] = {
          tokenNumber: existingToken.tokenNumber,
          position,
          waitTime:
            existingToken.status === "serving"
              ? "It's your turn!"
              : formatWaitTime(
                  estimateWaitTime(position, centre.averageServiceTime),
                ),
          status: existingToken.status,
        };
      }
    });

    return customerTokens;
  });

  const handleJoinQueue = (centre) => {
    if (getPausedCentres()[centre.id]) return;

    const queue = getQueue();

    const centreQueue = queue.filter(
      (customer) => customer.centreId === centre.id,
    );

    const existingToken = centreQueue.find(
      (customer) =>
        customer.customerId === user?.id &&
        (customer.status === "waiting" || customer.status === "serving"),
    );

    if (existingToken) {
      const position =
        existingToken.status === "serving"
          ? 0
          : getQueuePosition(centreQueue, existingToken.id);

      setJoinedTokens((previous) => ({
        ...previous,
        [centre.id]: {
          tokenNumber: existingToken.tokenNumber,
          position,
          waitTime:
            existingToken.status === "serving"
              ? "It's your turn!"
              : formatWaitTime(
                  estimateWaitTime(position, centre.averageServiceTime),
                ),
          status: existingToken.status,
        },
      }));

      return;
    }

    const newCustomer = {
      id: Date.now().toString(),
      customerId: user.id,
      customerName: user.name,
      centreId: centre.id,
      centreName: centre.name,
      tokenNumber: generateTokenNumber(centreQueue),
      status: "waiting",
      joinedAt: new Date().toISOString(),
      averageServiceTime: centre.averageServiceTime,
    };

    addToQueue(newCustomer);

    const updatedQueue = [...centreQueue, newCustomer];
    const position = getQueuePosition(updatedQueue, newCustomer.id);

    setJoinedTokens((previous) => ({
      ...previous,
      [centre.id]: {
        tokenNumber: newCustomer.tokenNumber,
        position,
        waitTime: formatWaitTime(
          estimateWaitTime(position, centre.averageServiceTime),
        ),
        status: newCustomer.status,
      },
    }));
  };

const handleCancelQueue = (centre) => {
  const queue = getQueue();

  const updatedQueue = queue.map((customer) =>
    customer.customerId === user.id &&
    customer.centreId === centre.id &&
    customer.status === "waiting"
      ? { ...customer, status: "cancelled" }
      : customer,
  );

  saveQueue(updatedQueue);

  setJoinedTokens((previous) => {
    const updatedTokens = { ...previous };

    delete updatedTokens[centre.id];

    return updatedTokens;
  });
};
return (
  <>
    <DashboardNavbar />

    <main className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-greeting">
            Welcome, {user?.name || "Customer"}!
          </h1>

          <p className="dashboard-subtitle">
            Choose a service centre and skip the physical queue.
          </p>
        </div>
      </div>

      <section className="centres-section">
        <div className="section-heading">
          <h2>Available Service Centres</h2>
          <p>Choose where you want to go today.</p>
        </div>

        <div className="centres-grid">
          {serviceCentres.map((centre) => {
            const centreQueue = getQueue().filter(
              (customer) => customer.centreId === centre.id,
            );
            const crowdStatus = getCrowdStatus(
              getWaitingCustomers(centreQueue).length,
            );
            return (
              <div className="centre-card" key={centre.id}>
                <div className="centre-card-top">
                  <span className="centre-category">{centre.category}</span>

                  <span
                    className={`centre-status ${
                      isCentreOpen(centre) ? "open" : "closed"
                    }`}
                  >
                    {isCentreOpen(centre) ? "Open" : "Closed"}
                  </span>
                </div>

                <h3>{centre.name}</h3>

                <p>{centre.description}</p>
                <div className={`crowd-pulse ${crowdStatus.level}`}>
                  <span className="crowd-pulse-dot"></span>
                  Crowd Level: <strong>{crowdStatus.label}</strong>
                </div>
                {joinedTokens[centre.id] && (
                  <div className="token-confirmation">
                    <span>Your Queue Token</span>
                    {joinedTokens[centre.id].status === "serving" && (
                      <div className="serving-notice">
                        <strong>It's your turn!</strong>
                        <p>Please proceed to the service desk.</p>
                      </div>
                    )}
                    <strong>{joinedTokens[centre.id].tokenNumber}</strong>

                    <div
                      className={`queue-milestone ${
                        getQueueMilestone(joinedTokens[centre.id].position)
                          .level
                      }`}
                    >
                      <strong>
                        {
                          getQueueMilestone(joinedTokens[centre.id].position)
                            .label
                        }
                      </strong>
                      <p>
                        {
                          getQueueMilestone(joinedTokens[centre.id].position)
                            .message
                        }
                      </p>
                    </div>

                    <div className="queue-info">
                      <div>
                        <strong>{joinedTokens[centre.id].position}</strong>
                        <small>Your position</small>
                      </div>
                      <div>
                        <strong>{joinedTokens[centre.id].waitTime}</strong>
                        <small>Estimated wait</small>
                      </div>
                    </div>
                    <button
                      className="cancel-queue-button"
                      onClick={() => handleCancelQueue(centre)}
                    >
                      Cancel Queue
                    </button>
                  </div>
                )}
                <div className="centre-card-footer">
                  <span>
                    <strong>{centre.averageServiceTime} min</strong>
                    <small>Average service time</small>
                  </span>

                  {!joinedTokens[centre.id] && (
                    <button
                      className="join-queue-button"
                      disabled={
                        !isCentreOpen(centre) || pausedCentres[centre.id]
                      }
                      onClick={() => handleJoinQueue(centre)}
                    >
                      {pausedCentres[centre.id]
                        ? "Queue Paused"
                        : !isCentreOpen(centre)
                          ? "Centre Closed"
                          : "Join Queue"}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
      <section className="history-section">
        <div className="section-heading">
          <h2>Recent Queue Activity</h2>
          <p>Your previously joined queues.</p>
        </div>

        <div className="history-list">
          {getQueue()
            .filter((customer) => customer.customerId === user?.id)
            .slice()
            .reverse()
            .map((customer) => (
              <div className="history-item" key={customer.id}>
                <div>
                  <h3>{customer.centreName}</h3>
                  <p>Token: {customer.tokenNumber}</p>
                </div>

                <span className={`history-status ${customer.status}`}>
                  {customer.status}
                </span>
              </div>
            ))}

          {getQueue().filter((customer) => customer.customerId === user?.id)
            .length === 0 && (
            <p className="empty-history">No queue activity yet.</p>
          )}
        </div>
      </section>
    </main>
  </>
);
}
export default CustomerDashboard;