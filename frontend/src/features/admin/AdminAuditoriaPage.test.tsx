import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AdminAuditoriaPage } from './AdminAuditoriaPage'
import * as auditoriaApi from '../../api/auditoria'
import * as authContext from '../auth/AuthContext'
import { ApiError } from '../../api/client'

vi.mock('../../api/auditoria')
vi.mock('../auth/AuthContext')

const MOCK_PAGINA: auditoriaApi.PaginaAuditoriaResponse = {
  contenido: [
    {
      id: 'reg-1',
      actorId: null,
      accion: 'TRIGGER_SALDO_USUARIO',
      entidadAfectada: 'Usuario',
      entidadId: '12345678-aaaa-bbbb-cccc-1234567890ab',
      valoresAntes: '{"saldoVirtual":100}',
      valoresDespues: '{"saldoVirtual":250}',
      fecha: '2026-11-28T14:00:00Z',
    },
    {
      id: 'reg-2',
      actorId: 'abcdef12-0000-0000-0000-000000000001',
      accion: 'COMPRA_TOKENS_SISTEMA',
      entidadAfectada: 'TenenciaToken',
      entidadId: '99999999-aaaa-bbbb-cccc-1234567890ab',
      valoresAntes: null,
      valoresDespues: '{"cantidad":5}',
      fecha: '2026-11-28T13:55:00Z',
    },
  ],
  pagina: 0,
  tamanio: 25,
  totalElementos: 2,
  totalPaginas: 1,
}

function renderPagina() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <AdminAuditoriaPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('AdminAuditoriaPage', () => {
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

  it('muestra la tabla SQL de registros_auditoria y permite filtrar por triggers y entidad', async () => {
    vi.mocked(auditoriaApi.listarAuditoria).mockResolvedValue(MOCK_PAGINA)
    const user = userEvent.setup()
    renderPagina()

    expect(await screen.findByText('TRIGGER_SALDO_USUARIO')).toBeInTheDocument()
    expect(screen.getByText('COMPRA_TOKENS_SISTEMA')).toBeInTheDocument()
    expect(screen.getByText('NULL (sistema/trigger)')).toBeInTheDocument()
    expect(screen.getByText('2 row(s) — página 1 de 1')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Solo triggers' }))
    await waitFor(() => {
      expect(auditoriaApi.listarAuditoria).toHaveBeenLastCalledWith(
        { pagina: 0, tamanio: 25, entidad: undefined, accion: 'TRIGGER_' },
        'admin-token',
      )
    })

    await user.selectOptions(
      screen.getByLabelText('Filtrar por entidad'),
      'Usuario',
    )
    await waitFor(() => {
      expect(auditoriaApi.listarAuditoria).toHaveBeenLastCalledWith(
        { pagina: 0, tamanio: 25, entidad: 'Usuario', accion: 'TRIGGER_' },
        'admin-token',
      )
    })

    await user.click(screen.getByRole('button', { name: 'Limpiar' }))
    await waitFor(() => {
      expect(auditoriaApi.listarAuditoria).toHaveBeenLastCalledWith(
        { pagina: 0, tamanio: 25, entidad: undefined, accion: undefined },
        'admin-token',
      )
    })
  })

  it('permite paginar, actualizar y muestra (0 rows) cuando no hay resultados', async () => {
    vi.mocked(auditoriaApi.listarAuditoria)
      .mockResolvedValueOnce({ ...MOCK_PAGINA, pagina: 0, totalPaginas: 2 })
      .mockResolvedValueOnce({
        contenido: [],
        pagina: 1,
        tamanio: 25,
        totalElementos: 2,
        totalPaginas: 2,
      })
      .mockResolvedValueOnce({ ...MOCK_PAGINA, pagina: 0, totalPaginas: 2 })
    const user = userEvent.setup()
    renderPagina()

    expect(
      await screen.findByText('2 row(s) — página 1 de 2'),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Siguiente' }))
    expect(await screen.findByText('(0 rows)')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Anterior' }))
    expect(
      await screen.findByText('2 row(s) — página 1 de 2'),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Actualizar' }))
    await waitFor(() => {
      expect(auditoriaApi.listarAuditoria).toHaveBeenCalledTimes(4)
    })
  })

  it('muestra mensaje de error si falla la consulta', async () => {
    vi.mocked(auditoriaApi.listarAuditoria).mockRejectedValue(
      new ApiError(403, 'Solo administradores', undefined),
    )
    renderPagina()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Solo administradores',
    )
  })
})
