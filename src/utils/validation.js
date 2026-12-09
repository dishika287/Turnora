// Check whether an email address is valid
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

// Check password length
export const isValidPassword = (password) => {
  return password.length >= 8
}

// Check whether required fields are filled
export const isRequired = (value) => {
  return value.trim().length > 0
}