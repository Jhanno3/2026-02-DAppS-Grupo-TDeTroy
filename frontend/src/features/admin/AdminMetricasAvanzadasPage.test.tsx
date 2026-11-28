import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AdminMetricasAvanzadasPage } from './AdminMetricasAvanzadasPage'
import * as metricasApi from '../../api/metricas'
import * as authContext from '../auth/AuthContext'
import { ApiError } from '../../api/client'

vi.mock('../../api/metricas')
vi.mock('../auth/AuthContext')

const MOCK_METRICAS: metricasApi.MetricasAvanzadasResponse = {
  timestamp: '2026-11-28T14:00:00Z',
  uptimeSegundos: 3665,
  memoriaUsadaMb: 256.5,
  memoriaMaximaMb: 1024,
  totalRequestsHttp: 150,
  erroresHttp4xx: 3,
  erroresHttp5xx: 1,
  tasaErrorPorcentaje: 2.67,
  latenciaPromedioMs: 18.4,
  latenciaMaximaMs: 95.2,
  latenciaP95Ms: 45,
  jugadoresActivos: 25,
  usuariosRegistrados: 10,
  movimientosTotales: 80,
  ofertasAbiertas: 4,
  subastasAbiertas: 2,
}

function renderPagina() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <AdminMetricasAvanzadasPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('AdminMetricasAvanzadasPage', () => {
  beforeEach(() => {
    vi.mocked(authContext.useAuth).mockReturnValue({
      token: 'admin-token',
      usuario: {
        usuarioId: 'u-admin',
        email: 'admin@example.com',
        rol: 'ADMIN',
      },
      isAuthenticated: true,
      login: vi.fn(),
      logout: vi.fn(),
    })
  })

  it('muestra las métricas HTTP, JVM y de dominio y permite actualizar', async () => {
    vi.mocked(metricasApi.obtenerMetricasAvanzadas)
      .mockResolvedValueOnce(MOCK_METRICAS)
      .mockResolvedValueOnce({ ...MOCK_METRICAS, uptimeSegundos: 125 })
    const user = userEvent.setup()
    renderPagina()

    expect(await screen.findByText('150')).toBeInTheDocument()
    expect(screen.getByText('2.67%')).toBeInTheDocument()
    expect(screen.getByText('3 / 1')).toBeInTheDocument()
    expect(screen.getByText('18.40 ms')).toBeInTheDocument()
    expect(screen.getByText('45.00 ms')).toBeInTheDocument()
    expect(screen.getByText('95.20 ms')).toBeInTheDocument()
    expect(screen.getByText('1h 1m 5s')).toBeInTheDocument()
    expect(screen.getByText('256.5 / 1024.0 MB')).toBeInTheDocument()
    expect(screen.getByText('25')).toBeInTheDocument()
    expect(screen.getByText('80')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Actualizar' }))
    await waitFor(() => {
      expect(metricasApi.obtenerMetricasAvanzadas).toHaveBeenCalledTimes(2)
    })
    expect(await screen.findByText('2m 5s')).toBeInTheDocument()
  })

  it('muestra el mensaje de error si falla la consulta', async () => {
    vi.mocked(metricasApi.obtenerMetricasAvanzadas).mockRejectedValue(
      new ApiError(403, 'Acceso denegado', undefined),
    )
    renderPagina()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Acceso denegado',
    )
  })
})
