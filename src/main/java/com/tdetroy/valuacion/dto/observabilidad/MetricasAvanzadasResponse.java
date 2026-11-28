package com.tdetroy.valuacion.dto.observabilidad;

import com.tdetroy.valuacion.model.observabilidad.MetricasAvanzadas;
import java.time.Instant;

/** Resumen de métricas técnicas (latencia, errores HTTP, JVM) y operativas de la plataforma. */
public record MetricasAvanzadasResponse(
        Instant timestamp,
        long uptimeSegundos,
        double memoriaUsadaMb,
        double memoriaMaximaMb,
        long totalRequestsHttp,
        long erroresHttp4xx,
        long erroresHttp5xx,
        double tasaErrorPorcentaje,
        double latenciaPromedioMs,
        double latenciaMaximaMs,
        double latenciaP95Ms,
        long jugadoresActivos,
        long usuariosRegistrados,
        long movimientosTotales,
        long ofertasAbiertas,
        long subastasAbiertas) {

    public static MetricasAvanzadasResponse desde(MetricasAvanzadas metricas) {
        return new MetricasAvanzadasResponse(
                metricas.timestamp(),
                metricas.uptimeSegundos(),
                metricas.memoriaUsadaMb(),
                metricas.memoriaMaximaMb(),
                metricas.totalRequestsHttp(),
                metricas.erroresHttp4xx(),
                metricas.erroresHttp5xx(),
                metricas.tasaErrorPorcentaje(),
                metricas.latenciaPromedioMs(),
                metricas.latenciaMaximaMs(),
                metricas.latenciaP95Ms(),
                metricas.jugadoresActivos(),
                metricas.usuariosRegistrados(),
                metricas.movimientosTotales(),
                metricas.ofertasAbiertas(),
                metricas.subastasAbiertas());
    }
}
