import { apiFetch } from './client'

export type SentidoMetrica = 'POSITIVO' | 'NEGATIVO'

export interface ConfiguracionMetricaResponse {
  clave: string
  etiqueta: string
  sentido: SentidoMetrica
  activo: boolean
  pesoGeneral: number
  pesosPorPosicion: Record<string, number>
}

export interface ItemActualizarMetrica {
  clave: string
  pesoGeneral: number
  activo: boolean
  pesosPorPosicion?: Record<string, number>
}

export interface ActualizarMetricasRequest {
  metricas: ItemActualizarMetrica[]
}

export interface MetricasAvanzadasResponse {
  timestamp: string
  uptimeSegundos: number
  memoriaUsadaMb: number
  memoriaMaximaMb: number
  totalRequestsHttp: number
  erroresHttp4xx: number
  erroresHttp5xx: number
  tasaErrorPorcentaje: number
  latenciaPromedioMs: number
  latenciaMaximaMs: number
  latenciaP95Ms: number
  jugadoresActivos: number
  usuariosRegistrados: number
  movimientosTotales: number
  ofertasAbiertas: number
  subastasAbiertas: number
}

export function obtenerMetricasAvanzadas(
  token: string,
): Promise<MetricasAvanzadasResponse> {
  return apiFetch<MetricasAvanzadasResponse>('/metricas', {
    method: 'GET',
    token,
  })
}

export function obtenerConfiguracionMetricas(
  token: string,
): Promise<ConfiguracionMetricaResponse[]> {
  return apiFetch<ConfiguracionMetricaResponse[]>('/configuracion/metricas', {
    method: 'GET',
    token,
  })
}

export function actualizarConfiguracionMetricas(
  request: ActualizarMetricasRequest,
  token: string,
): Promise<ConfiguracionMetricaResponse[]> {
  return apiFetch<ConfiguracionMetricaResponse[]>('/configuracion/metricas', {
    method: 'PUT',
    token,
    body: request,
  })
}
