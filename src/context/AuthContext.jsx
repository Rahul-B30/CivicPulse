import { createContext, useState, useEffect } from 'react'

let USER_SESSION_KEY = 'civicpulse_user'
let REGISTERED_USERS_KEY = 'civicpulse_users'

export let AuthContext = createContext()

function readStoredUser() {
  let storedUser = localStorage.getItem(USER_SESSION_KEY)

  if (!storedUser) {
    return null
  }

  try {
    return JSON.parse(storedUser)
  } catch {
    return null
  }
}

function readRegisteredUsers() {
  let storedUsers = localStorage.getItem(REGISTERED_USERS_KEY)

  if (!storedUsers) {
    return []
  }

  try {
    let parsedUsers = JSON.parse(storedUsers)
    return Array.isArray(parsedUsers) ? parsedUsers : []
  } catch {
    return []
  }
}

function createTestUsers() {
  if (!import.meta.env.DEV) {
    return
  }

  let registeredUsers = readRegisteredUsers()

  let testUsers = [
    {
      id: 1001,
      name: 'Admin',
      email: 'admin@civicpulse.com',
      password: 'admin123',
      role: 'admin',
    },
    {
      id: 1002,
      name: 'Field Officer',
      email: 'officer@civicpulse.com',
      password: 'officer123',
      role: 'officer',
    },
  ]

  let hasChanges = false
  let normalizedTestEmail = (email) =>
    String(email || '').trim().toLowerCase()

  testUsers.forEach((testUser) => {
    let testEmail = normalizedTestEmail(testUser.email)
    let accountExists = registeredUsers.some(
      (registeredUser) =>
        String(registeredUser?.id) === String(testUser.id) ||
        normalizedTestEmail(registeredUser?.email) === testEmail,
    )

    if (!accountExists) {
      registeredUsers.push(testUser)
      hasChanges = true
    }
  })

  if (hasChanges) {
    localStorage.setItem(
      REGISTERED_USERS_KEY,
      JSON.stringify(registeredUsers),
    )
  }
}

export function AuthProvider({ children }) {
  createTestUsers()
  let [user, setUser] = useState(() => readStoredUser())

  useEffect(() => {
    if (user) {
      localStorage.setItem(USER_SESSION_KEY, JSON.stringify(user))
    } else {
      localStorage.removeItem(USER_SESSION_KEY)
    }
  }, [user])

  let login = (email, password) => {
    let normalizedEmail = String(email || '').trim().toLowerCase()
    let registeredUsers = readRegisteredUsers()
    let matchedUser = registeredUsers.find(
      (registeredUser) =>
        String(registeredUser.email || '').trim().toLowerCase() === normalizedEmail &&
        registeredUser.password === password,
    )

    if (!matchedUser) {
      return { success: false, error: 'Invalid email or password.' }
    }

    let loggedInUser = {
      id: matchedUser.id,
      name: matchedUser.name,
      email: matchedUser.email,
      role: matchedUser.role,
    }

    setUser(loggedInUser)
    return { success: true, user: loggedInUser }
  }

  let register = (userData) => {
    let name = String(userData?.name || '').trim()
    let email = String(userData?.email || '').trim().toLowerCase()
    let password = userData?.password || ''

    if (!name || !email || !password) {
      return { success: false, error: 'Name, email and password are required.' }
    }

    let registeredUsers = readRegisteredUsers()
    let emailExists = registeredUsers.some(
      (registeredUser) =>
        String(registeredUser.email || '').trim().toLowerCase() === email,
    )

    if (emailExists) {
      return { success: false, error: 'This email is already registered.' }
    }

    let newUser = {
      id: Date.now(),
      name: name,
      email: email,
      password: password,
      role: 'citizen',
    }

    let updatedUsers = [...registeredUsers, newUser]
    localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(updatedUsers))

    return {
      success: true,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
      },
    }
  }

  let updateProfile = (name, email) => {
    if (!user) {
      return { success: false, error: 'You must be logged in to update your profile.' }
    }

    let normalizedName = String(name || '').trim()
    let normalizedEmail = String(email || '').trim().toLowerCase()

    if (!normalizedName || !normalizedEmail) {
      return { success: false, error: 'Name and email are required.' }
    }

    let registeredUsers = readRegisteredUsers()
    let accountIndex = registeredUsers.findIndex(
      (registeredUser) => String(registeredUser?.id) === String(user.id),
    )

    if (accountIndex === -1) {
      return { success: false, error: 'Unable to find your account.' }
    }

    let emailExists = registeredUsers.some(
      (registeredUser) =>
        String(registeredUser?.id) !== String(user.id) &&
        String(registeredUser?.email || '').trim().toLowerCase() === normalizedEmail,
    )

    if (emailExists) {
      return { success: false, error: 'This email is already registered.' }
    }

    let existingAccount = registeredUsers[accountIndex]
    let updatedAccount = {
      ...existingAccount,
      name: normalizedName,
      email: normalizedEmail,
    }
    let updatedUsers = [...registeredUsers]
    updatedUsers[accountIndex] = updatedAccount
    localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(updatedUsers))

    let updatedUser = {
      id: updatedAccount.id,
      name: updatedAccount.name,
      email: updatedAccount.email,
      role: updatedAccount.role,
    }

    setUser(updatedUser)
    return { success: true, user: updatedUser }
  }

  let logout = () => {
    setUser(null)
    localStorage.removeItem(USER_SESSION_KEY)
  }

  let isAuthenticated = Boolean(user)

  let authValue = {
    user,
    login,
    register,
    updateProfile,
    logout,
    isAuthenticated,
  }

  return (
    <AuthContext.Provider value={authValue}>{children}</AuthContext.Provider>
  )
}
