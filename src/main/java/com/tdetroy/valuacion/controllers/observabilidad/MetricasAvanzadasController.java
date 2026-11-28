package com.tdetroy.valuacion.controllers.observabilidad;

import com.tdetroy.valuacion.dto.observabilidad.MetricasAvanzadasResponse;
import com.tdetroy.valuacion.services.observabilidad.MetricasAvanzadasService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Endpoint de métricas avanzadas de observabilidad y estado del negocio (ADMIN). */
@RestController
@RequestMapping("/api/v1/metricas")
public class MetricasAvanzadasController {

    private final MetricasAvanzadasService metricasAvanzadasService;

    public MetricasAvanzadasController(MetricasAvanzadasService metricasAvanzadasService) {
        this.metricasAvanzadasService = metricasAvanzadasService;
    }

    /** Devuelve métricas consolidadas de latencia HTTP, tasa de error, JVM y negocio. */
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public MetricasAvanzadasResponse obtenerMetricas() {
        return MetricasAvanzadasResponse.desde(metricasAvanzadasService.obtenerMetricas());
    }
}
