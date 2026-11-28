import { apiFetch } from './client'

export interface RegistroAuditoriaResponse {
  id: string
  actorId: string | null
  accion: string
  entidadAfectada: string
  entidadId: string
  valoresAntes: string | null
  valoresDespues: string
  fecha: string
}

export interface PaginaAuditoriaResponse {
  contenido: RegistroAuditoriaResponse[]
  pagina: number
  tamanio: number
  totalElementos: number
  totalPaginas: number
}

export interface ListarAuditoriaParams {
  pagina?: number
  tamanio?: number
  accion?: string
  entidad?: string
}

export function listarAuditoria(
  params: ListarAuditoriaParams,
  token: string,
): Promise<PaginaAuditoriaResponse> {
  const search = new URLSearchParams()
  search.set('pagina', String(params.pagina ?? 0))
  search.set('tamanio', String(params.tamanio ?? 25))
  if (params.accion) {
    search.set('accion', params.accion)
  }
  if (params.entidad) {
    search.set('entidad', params.entidad)
  }
  return apiFetch<PaginaAuditoriaResponse>(`/auditoria?${search.toString()}`, {
    method: 'GET',
    token,
  })
}
