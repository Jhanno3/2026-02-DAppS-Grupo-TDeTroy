package com.tdetroy.valuacion.model.observabilidad;

import java.time.Instant;

/** Snapshot de métricas técnicas y operativas del sistema. */
public record MetricasAvanzadas(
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
        long subastasAbiertas) {}
