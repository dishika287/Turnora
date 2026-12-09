const USERS_KEY = 'turnora-users'
const CURRENT_USER_KEY = 'turnora-current-user'

// Get all registered users
export const getUsers = () => {
  return JSON.parse(localStorage.getItem(USERS_KEY)) || []
}

// Save a new user
export const saveUser = (user) => {
  const users = getUsers()

  users.push(user)

  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

// Get the currently logged-in user
export const getCurrentUser = () => {
  return JSON.parse(localStorage.getItem(CURRENT_USER_KEY))
}

// Save the current user
export const setCurrentUser = (user) => {
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user))
}

// Logout
export const logoutUser = () => {
  localStorage.removeItem(CURRENT_USER_KEY)
}
// Queue Storage

const QUEUE_KEY = 'turnora-queue'

// Get all queue entries
export const getQueue = () => {
  return JSON.parse(localStorage.getItem(QUEUE_KEY)) || []
}

// Save the entire queue
export const saveQueue = (queue) => {
  localStorage.setItem(QUEUE_KEY, JSON.stringify(queue))
}

// Add a customer to the queue
export const addToQueue = (customer) => {
  const queue = getQueue()

  queue.push(customer)

  saveQueue(queue)
}

// Update an existing queue entry
export const updateQueueEntry = (customerId, updates) => {
  const queue = getQueue()

  const updatedQueue = queue.map((customer) =>
    customer.id === customerId
      ? { ...customer, ...updates }
      : customer
  )

  saveQueue(updatedQueue)
}
// Paused Centre Storage

const PAUSED_CENTRES_KEY = 'turnora-paused-centres'

export const getPausedCentres = () => {
  return JSON.parse(localStorage.getItem(PAUSED_CENTRES_KEY)) || {}
}

export const savePausedCentres = (centres) => {
  localStorage.setItem(PAUSED_CENTRES_KEY, JSON.stringify(centres))
}
// Theme Storage

const THEME_KEY = "turnora-theme";

export const getTheme = () => {
  return localStorage.getItem(THEME_KEY) || "dark";
};

export const saveTheme = (theme) => {
  localStorage.setItem(THEME_KEY, theme);
};