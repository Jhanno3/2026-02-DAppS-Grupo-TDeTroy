import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as client from './client'
import {
  actualizarConfiguracionMetricas,
  obtenerConfiguracionMetricas,
  obtenerMetricasAvanzadas,
  type ConfiguracionMetricaResponse,
  type MetricasAvanzadasResponse,
} from './metricas'

vi.mock('./client', async (importOriginal) => {
  const actual = await importOriginal<typeof client>()
  return { ...actual, apiFetch: vi.fn() }
})

describe('api/metricas', () => {
  const mockConfig: ConfiguracionMetricaResponse[] = [
    {
      clave: 'goals',
      etiqueta: 'Goles',
      sentido: 'POSITIVO',
      activo: true,
      pesoGeneral: 0.5,
      pesosPorPosicion: { Delantero: 0.6, Defensor: 1.0 },
    },
  ]

  beforeEach(() => {
    vi.mocked(client.apiFetch).mockResolvedValue(mockConfig)
  })

  it('obtenerConfiguracionMetricas hace GET /configuracion/metricas con el token', async () => {
    const res = await obtenerConfiguracionMetricas('admin-token')

    expect(client.apiFetch).toHaveBeenCalledWith('/configuracion/metricas', {
      method: 'GET',
      token: 'admin-token',
    })
    expect(res).toEqual(mockConfig)
  })

  it('actualizarConfiguracionMetricas hace PUT /configuracion/metricas con body y token', async () => {
    const request = {
      metricas: [
        {
          clave: 'goals',
          pesoGeneral: 0.8,
          activo: true,
          pesosPorPosicion: { Delantero: 0.9 },
        },
      ],
    }
    const res = await actualizarConfiguracionMetricas(request, 'admin-token')

    expect(client.apiFetch).toHaveBeenCalledWith('/configuracion/metricas', {
      method: 'PUT',
      token: 'admin-token',
      body: request,
    })
    expect(res).toEqual(mockConfig)
  })

  it('obtenerMetricasAvanzadas hace GET /metricas con el token', async () => {
    const mockAvanzadas: MetricasAvanzadasResponse = {
      timestamp: '2026-11-28T14:00:00Z',
      uptimeSegundos: 3600,
      memoriaUsadaMb: 256.5,
      memoriaMaximaMb: 1024,
      totalRequestsHttp: 150,
      erroresHttp4xx: 3,
      erroresHttp5xx: 0,
      tasaErrorPorcentaje: 2,
      latenciaPromedioMs: 18.4,
      latenciaMaximaMs: 95.2,
      latenciaP95Ms: 45,
      jugadoresActivos: 25,
      usuariosRegistrados: 10,
      movimientosTotales: 80,
      ofertasAbiertas: 4,
      subastasAbiertas: 2,
    }
    vi.mocked(client.apiFetch).mockResolvedValueOnce(mockAvanzadas)

    const res = await obtenerMetricasAvanzadas('admin-token')

    expect(client.apiFetch).toHaveBeenCalledWith('/metricas', {
      method: 'GET',
      token: 'admin-token',
    })
    expect(res).toEqual(mockAvanzadas)
  })
})
