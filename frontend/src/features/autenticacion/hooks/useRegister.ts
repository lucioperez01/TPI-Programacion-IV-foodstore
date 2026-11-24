import { useMutation } from '@tanstack/react-query'
import { apiAuth } from '@/api/auth.api'
import type { DatosRegistro } from '@/types/autenticacion'

export function useRegister() {
  return useMutation({
    mutationFn: (datos: DatosRegistro) => apiAuth.registrar(datos),
  })
}