// Generate the next token number
export const generateTokenNumber = (queue) => {
  const highestToken = queue.reduce((highest, customer) => {
    const number = parseInt(customer.tokenNumber.replace("T", ""), 10);
    return Math.max(highest, number);
  }, 0);

  return `T${String(highestToken + 1).padStart(3, "0")}`;
};

// Get customers currently waiting
export const getWaitingCustomers = (queue) => {
  return queue.filter((customer) => customer.status === "waiting");
};

// Find a customer's queue position
export const getQueuePosition = (queue, customerId) => {
  const waitingCustomers = getWaitingCustomers(queue);

  const index = waitingCustomers.findIndex(
    (customer) => customer.id === customerId,
  );

  return index === -1 ? 0 : index + 1;
};

// Calculate estimated waiting time
export const estimateWaitTime = (position, averageServiceTime = 5) => {
  if (position <= 0) return 0;

  return (position - 1) * averageServiceTime;
};

// Format waiting time for display
export const formatWaitTime = (minutes) => {
  if (minutes === 0) return "Your turn is next!";

  if (minutes < 60) return `${minutes} min`;

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  return remainingMinutes === 0
    ? `${hours} hr`
    : `${hours} hr ${remainingMinutes} min`;
};
// Check whether a service centre is accepting customers
export const isCentreOpen = (centre) => {
  return centre.status === "open";
};
export const getCrowdStatus = (waitingCount) => {
  if (waitingCount <= 2) {
    return { label: "Calm", level: "calm" };
  }

  if (waitingCount <= 5) {
    return { label: "Moderate", level: "moderate" };
  }

  return { label: "Busy", level: "busy" };
};
export const getQueueMilestone = (position) => {
  if (position <= 1) {
    return {
      label: "You're next!",
      message: "Get ready! You're at the front of the queue.",
      level: "next",
    };
  }

  if (position <= 3) {
    return {
      label: "Almost there",
      message: "Just a few more people ahead of you.",
      level: "almost",
    };
  }

  return {
    label: "Queue joined",
    message: "Your place is secured. We'll keep you moving.",
    level: "joined",
  };
};
