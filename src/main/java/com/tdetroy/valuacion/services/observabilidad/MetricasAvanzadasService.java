package com.tdetroy.valuacion.services.observabilidad;

import com.tdetroy.valuacion.model.observabilidad.MetricasAvanzadas;

/** Consulta consolidada de métricas técnicas y de dominio para monitoreo administrativo. */
public interface MetricasAvanzadasService {

    MetricasAvanzadas obtenerMetricas();
}
