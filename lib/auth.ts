export interface User {
  id: string
  name: string
  email: string
  role: "student" | "teacher"
  rollNumber?: string
  teacherId?: string
  class?: string
  section?: string
}

export interface AuthState {
  user: User | null
  isAuthenticated: boolean
}

// Mock authentication - in real app, this would connect to your backend
export const mockUsers: User[] = [
  {
    id: "1",
    name: "John Doe",
    email: "john.student@school.edu",
    role: "student",
    rollNumber: "ST001",
    class: "10",
    section: "A",
  },
  {
    id: "2",
    name: "Jane Smith",
    email: "jane.teacher@school.edu",
    role: "teacher",
    teacherId: "T001",
  },
]

export const authenticateUser = async (email: string, password: string): Promise<User | null> => {
  // Mock authentication logic
  const user = mockUsers.find((u) => u.email === email)
  if (user && password === "password123") {
    return user
  }
  return null
}

export const registerUser = async (userData: Omit<User, "id"> & { password: string }): Promise<User | null> => {
  // Mock registration logic
  const newUser: User = {
    ...userData,
    id: Date.now().toString(),
  }
  mockUsers.push(newUser)
  return newUser
}
