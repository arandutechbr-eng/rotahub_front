export type UserRole = 'administrador' | 'operador'

export type User = {
  id: string
  name: string
  email: string
  role: UserRole
  is_active: boolean
  created_at: string
  updated_at: string
}

export type AuthTokens = {
  access_token: string
  refresh_token: string
  token_type: string
}

export type AuthResponse = {
  user: User
  tokens: AuthTokens
}
