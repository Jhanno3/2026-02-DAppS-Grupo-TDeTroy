import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as client from './client'
import { listarAuditoria, type PaginaAuditoriaResponse } from './auditoria'

vi.mock('./client', async (importOriginal) => {
  const actual = await importOriginal<typeof client>()
  return { ...actual, apiFetch: vi.fn() }
})

describe('api/auditoria', () => {
  const mockPagina: PaginaAuditoriaResponse = {
    contenido: [],
    pagina: 0,
    tamanio: 25,
    totalElementos: 0,
    totalPaginas: 0,
  }

  beforeEach(() => {
    vi.mocked(client.apiFetch).mockResolvedValue(mockPagina)
  })

  it('listarAuditoria hace GET /auditoria con paginación y filtros opcionales', async () => {
    const res = await listarAuditoria(
      { pagina: 1, tamanio: 20, accion: 'TRIGGER', entidad: 'Usuario' },
      'admin-token',
    )

    expect(client.apiFetch).toHaveBeenCalledWith(
      '/auditoria?pagina=1&tamanio=20&accion=TRIGGER&entidad=Usuario',
      {
        method: 'GET',
        token: 'admin-token',
      },
    )
    expect(res).toEqual(mockPagina)
  })

  it('listarAuditoria usa valores por defecto cuando no hay filtros', async () => {
    await listarAuditoria({}, 'admin-token')

    expect(client.apiFetch).toHaveBeenCalledWith(
      '/auditoria?pagina=0&tamanio=25',
      {
        method: 'GET',
        token: 'admin-token',
      },
    )
  })
})
