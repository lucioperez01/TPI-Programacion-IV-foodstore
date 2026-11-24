export interface Usuario {
  id: number
  username: string
  email: string
  full_name: string
  role: 'cliente' | 'admin'
  disabled: boolean
  created_at: string
}
