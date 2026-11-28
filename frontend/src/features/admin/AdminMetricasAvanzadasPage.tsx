import { useQuery } from '@tanstack/react-query'
import { obtenerMetricasAvanzadas } from '../../api/metricas'
import { ApiError } from '../../api/client'
import { useAuth } from '../auth/AuthContext'
import { Button } from '../../shared/components/Button'
import { LinkButton } from '../../shared/components/LinkButton'
import styles from './AdminMetricasAvanzadasPage.module.css'

function formatearUptime(segundos: number): string {
  const horas = Math.floor(segundos / 3600)
  const minutos = Math.floor((segundos % 3600) / 60)
  const segs = segundos % 60
  if (horas > 0) {
    return `${horas}h ${minutos}m ${segs}s`
  }
  if (minutos > 0) {
    return `${minutos}m ${segs}s`
  }
  return `${segs}s`
}

export function AdminMetricasAvanzadasPage() {
  const { token } = useAuth()

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['metricas-avanzadas'],
    queryFn: () => obtenerMetricasAvanzadas(token!),
    enabled: Boolean(token),
  })

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Métricas avanzadas del sistema</h1>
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

      {isLoading && <p>Cargando métricas…</p>}

      {isError && (
        <p className={styles.error} role="alert">
          {error instanceof ApiError
            ? error.message
            : 'No se pudieron cargar las métricas del sistema.'}
        </p>
      )}

      {data && (
        <>
          <p className={styles.meta}>
            Última lectura: {new Date(data.timestamp).toLocaleString('es-AR')}
          </p>

          <section className={styles.seccion} aria-label="Rendimiento HTTP">
            <h2 className={styles.subtitulo}>Rendimiento HTTP</h2>
            <div className={styles.grid}>
              <div className={styles.card}>
                <span className={styles.cardLabel}>Total requests</span>
                <span className={styles.cardValue}>
                  {data.totalRequestsHttp}
                </span>
              </div>
              <div className={styles.card}>
                <span className={styles.cardLabel}>Tasa de error</span>
                <span className={styles.cardValue}>
                  {data.tasaErrorPorcentaje.toFixed(2)}%
                </span>
              </div>
              <div className={styles.card}>
                <span className={styles.cardLabel}>Errores 4xx / 5xx</span>
                <span className={styles.cardValue}>
                  {data.erroresHttp4xx} / {data.erroresHttp5xx}
                </span>
              </div>
              <div className={styles.card}>
                <span className={styles.cardLabel}>Latencia promedio</span>
                <span className={styles.cardValue}>
                  {data.latenciaPromedioMs.toFixed(2)} ms
                </span>
              </div>
              <div className={styles.card}>
                <span className={styles.cardLabel}>Latencia p95</span>
                <span className={styles.cardValue}>
                  {data.latenciaP95Ms.toFixed(2)} ms
                </span>
              </div>
              <div className={styles.card}>
                <span className={styles.cardLabel}>Latencia máxima</span>
                <span className={styles.cardValue}>
                  {data.latenciaMaximaMs.toFixed(2)} ms
                </span>
              </div>
            </div>
          </section>

          <section className={styles.seccion} aria-label="JVM y sistema">
            <h2 className={styles.subtitulo}>JVM y sistema</h2>
            <div className={styles.grid}>
              <div className={styles.card}>
                <span className={styles.cardLabel}>Uptime</span>
                <span className={styles.cardValue}>
                  {formatearUptime(data.uptimeSegundos)}
                </span>
              </div>
              <div className={styles.card}>
                <span className={styles.cardLabel}>Memoria usada / máx</span>
                <span className={styles.cardValue}>
                  {data.memoriaUsadaMb.toFixed(1)} /{' '}
                  {data.memoriaMaximaMb.toFixed(1)} MB
                </span>
              </div>
            </div>
          </section>

          <section className={styles.seccion} aria-label="Estado del dominio">
            <h2 className={styles.subtitulo}>Estado del dominio</h2>
            <div className={styles.grid}>
              <div className={styles.card}>
                <span className={styles.cardLabel}>Jugadores activos</span>
                <span className={styles.cardValue}>
                  {data.jugadoresActivos}
                </span>
              </div>
              <div className={styles.card}>
                <span className={styles.cardLabel}>Usuarios registrados</span>
                <span className={styles.cardValue}>
                  {data.usuariosRegistrados}
                </span>
              </div>
              <div className={styles.card}>
                <span className={styles.cardLabel}>Movimientos totales</span>
                <span className={styles.cardValue}>
                  {data.movimientosTotales}
                </span>
              </div>
              <div className={styles.card}>
                <span className={styles.cardLabel}>Ofertas P2P abiertas</span>
                <span className={styles.cardValue}>{data.ofertasAbiertas}</span>
              </div>
              <div className={styles.card}>
                <span className={styles.cardLabel}>Subastas abiertas</span>
                <span className={styles.cardValue}>
                  {data.subastasAbiertas}
                </span>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  )
}
