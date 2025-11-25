export interface User {
  name: string
  email: string
  joinedAt: string
  virtualBalance?: number
  xp?: number
  level?: number
  badges?: string[]
}

export function getUser(): User | null {
  if (typeof window === "undefined") return null

  const userStr = localStorage.getItem("paisabuddy_user")
  if (!userStr) return null

  try {
    return JSON.parse(userStr)
  } catch {
    return null
  }
}

export function updateUser(updates: Partial<User>) {
  const currentUser = getUser()
  if (!currentUser) return

  const updatedUser = { ...currentUser, ...updates }
  localStorage.setItem("paisabuddy_user", JSON.stringify(updatedUser))
}

export function logout() {
  localStorage.removeItem("paisabuddy_user")
  window.location.href = "/"
}
