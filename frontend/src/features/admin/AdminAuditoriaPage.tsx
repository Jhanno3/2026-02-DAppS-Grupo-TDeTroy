import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { listarAuditoria } from '../../api/auditoria'
import { ApiError } from '../../api/client'
import { useAuth } from '../auth/AuthContext'
import { Button } from '../../shared/components/Button'
import { LinkButton } from '../../shared/components/LinkButton'
import styles from './AdminAuditoriaPage.module.css'

const ENTIDADES = [
  'Usuario',
  'TenenciaToken',
  'OfertaP2P',
  'Subasta',
  'Jugador',
  'PesoMetrica',
] as const

function formatearJson(raw: string | null): string {
  if (raw === null) {
    return 'NULL'
  }
  try {
    return JSON.stringify(JSON.parse(raw), null, 2)
  } catch {
    return raw
  }
}

export function AdminAuditoriaPage() {
  const { token } = useAuth()
  const [pagina, setPagina] = useState(0)
  const [entidad, setEntidad] = useState('')
  const [accion, setAccion] = useState('')

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['auditoria', pagina, entidad, accion],
    queryFn: () =>
      listarAuditoria(
        {
          pagina,
          tamanio: 25,
          entidad: entidad || undefined,
          accion: accion.trim() || undefined,
        },
        token!,
      ),
    enabled: Boolean(token),
  })

  function cambiarEntidad(valor: string) {
    setEntidad(valor)
    setPagina(0)
  }

  function cambiarAccion(valor: string) {
    setAccion(valor)
    setPagina(0)
  }

  function limpiarFiltros() {
    setEntidad('')
    setAccion('')
    setPagina(0)
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.tituloGrupo}>
          <h1 className={styles.title}>Auditoría financiera</h1>
          <span className={styles.sqlBadge}>
            SELECT * FROM registros_auditoria
          </span>
        </div>
        <div className={styles.acciones}>
          <Button
            type="button"
            variant="secondary"
            small
            onClick={() => void refetch()}
            disabled={isFetching}
          >
            {isFetching ? 'Actualizando…' : 'Actualizar'}
          </Button>
          <LinkButton to="/admin/jugadores" variant="secondary" small>
            Volver a jugadores
          </LinkButton>
        </div>
      </div>

      <div className={styles.filtros}>
        <label className={styles.campo}>
          <span className={styles.campoLabel}>WHERE entidad_afectada</span>
          <select
            className={styles.select}
            aria-label="Filtrar por entidad"
            value={entidad}
            onChange={(e) => cambiarEntidad(e.target.value)}
          >
            <option value="">(todas)</option>
            {ENTIDADES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label className={styles.campo}>
          <span className={styles.campoLabel}>AND accion ILIKE</span>
          <input
            type="text"
            className={styles.input}
            aria-label="Filtrar por acción"
            placeholder="ej. TRIGGER_ o COMPRA_"
            value={accion}
            onChange={(e) => cambiarAccion(e.target.value)}
          />
        </label>

        <Button
          type="button"
          variant="secondary"
          small
          onClick={() => cambiarAccion('TRIGGER_')}
        >
          Solo triggers
        </Button>

        <Button
          type="button"
          variant="secondary"
          small
          onClick={limpiarFiltros}
        >
          Limpiar
        </Button>
      </div>

      {isLoading && <p>Consultando registros_auditoria…</p>}

      {isError && (
        <p className={styles.error} role="alert">
          {error instanceof ApiError
            ? error.message
            : 'No se pudo consultar la tabla de auditoría.'}
        </p>
      )}

      {data && (
        <>
          <div className={styles.tableWrap}>
            <table className={styles.sqlTable}>
              <thead>
                <tr>
                  <th>fecha</th>
                  <th>accion</th>
                  <th>entidad_afectada</th>
                  <th>entidad_id</th>
                  <th>actor_id</th>
                  <th>valores_antes</th>
                  <th>valores_despues</th>
                </tr>
              </thead>
              <tbody>
                {data.contenido.length === 0 ? (
                  <tr>
                    <td colSpan={7} className={styles.nullVal}>
                      (0 rows)
                    </td>
                  </tr>
                ) : (
                  data.contenido.map((fila) => {
                    const esTrigger = fila.accion.startsWith('TRIGGER_')
                    return (
                      <tr key={fila.id}>
                        <td className={styles.mono}>
                          {new Date(fila.fecha).toLocaleString('es-AR')}
                        </td>
                        <td>
                          <span
                            className={
                              esTrigger
                                ? `${styles.accionBadge} ${styles.accionTrigger}`
                                : styles.accionBadge
                            }
                          >
                            {fila.accion}
                          </span>
                        </td>
                        <td className={styles.mono}>{fila.entidadAfectada}</td>
                        <td className={styles.mono} title={fila.entidadId}>
                          {fila.entidadId.slice(0, 8)}…
                        </td>
                        <td>
                          {fila.actorId ? (
                            <span className={styles.mono} title={fila.actorId}>
                              {fila.actorId.slice(0, 8)}…
                            </span>
                          ) : (
                            <span className={styles.nullVal}>
                              NULL (sistema/trigger)
                            </span>
                          )}
                        </td>
                        <td>
                          {fila.valoresAntes === null ? (
                            <span className={styles.nullVal}>NULL</span>
                          ) : (
                            <pre className={styles.jsonCell}>
                              {formatearJson(fila.valoresAntes)}
                            </pre>
                          )}
                        </td>
                        <td>
                          <pre className={styles.jsonCell}>
                            {formatearJson(fila.valoresDespues)}
                          </pre>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className={styles.paginacion}>
            <span className={styles.mono}>
              {data.totalElementos} row(s) — página {data.pagina + 1} de{' '}
              {Math.max(data.totalPaginas, 1)}
            </span>
            <div className={styles.paginacionBotones}>
              <Button
                type="button"
                variant="secondary"
                small
                disabled={data.pagina <= 0}
                onClick={() => setPagina((p) => Math.max(0, p - 1))}
              >
                Anterior
              </Button>
              <Button
                type="button"
                variant="secondary"
                small
                disabled={data.pagina + 1 >= data.totalPaginas}
                onClick={() => setPagina((p) => p + 1)}
              >
                Siguiente
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
