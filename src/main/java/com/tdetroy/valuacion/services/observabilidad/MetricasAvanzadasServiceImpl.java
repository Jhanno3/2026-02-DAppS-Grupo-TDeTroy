package com.tdetroy.valuacion.services.observabilidad;

import com.tdetroy.valuacion.model.jugador.EstadoJugador;
import com.tdetroy.valuacion.model.mercado.EstadoOferta;
import com.tdetroy.valuacion.model.mercado.EstadoSubasta;
import com.tdetroy.valuacion.model.observabilidad.MetricasAvanzadas;
import com.tdetroy.valuacion.repositories.cartera.MovimientoRepository;
import com.tdetroy.valuacion.repositories.jugador.JugadorRepository;
import com.tdetroy.valuacion.repositories.mercado.OfertaP2PRepository;
import com.tdetroy.valuacion.repositories.mercado.SubastaRepository;
import com.tdetroy.valuacion.repositories.usuario.UsuarioRepository;
import io.micrometer.core.instrument.Gauge;
import io.micrometer.core.instrument.MeterRegistry;
import io.micrometer.core.instrument.Timer;
import io.micrometer.core.instrument.distribution.CountAtBucket;
import java.lang.management.ManagementFactory;
import java.time.Instant;
import java.util.Collection;
import java.util.Map;
import java.util.TreeMap;
import java.util.concurrent.TimeUnit;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Agrega métricas de Micrometer (latencia, tasa de error, JVM) junto con conteos del dominio. */
@Service
public class MetricasAvanzadasServiceImpl implements MetricasAvanzadasService {

    private static final double BYTES_POR_MB = 1024.0 * 1024.0;

    private final MeterRegistry meterRegistry;
    private final JugadorRepository jugadorRepository;
    private final UsuarioRepository usuarioRepository;
    private final MovimientoRepository movimientoRepository;
    private final OfertaP2PRepository ofertaP2PRepository;
    private final SubastaRepository subastaRepository;

    public MetricasAvanzadasServiceImpl(
            MeterRegistry meterRegistry,
            JugadorRepository jugadorRepository,
            UsuarioRepository usuarioRepository,
            MovimientoRepository movimientoRepository,
            OfertaP2PRepository ofertaP2PRepository,
            SubastaRepository subastaRepository) {
        this.meterRegistry = meterRegistry;
        this.jugadorRepository = jugadorRepository;
        this.usuarioRepository = usuarioRepository;
        this.movimientoRepository = movimientoRepository;
        this.ofertaP2PRepository = ofertaP2PRepository;
        this.subastaRepository = subastaRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public MetricasAvanzadas obtenerMetricas() {
        Collection<Timer> timers = meterRegistry.find("http.server.requests").timers();
        long totalRequests = 0;
        long errores4xx = 0;
        long errores5xx = 0;
        double totalTimeMs = 0.0;
        double maxMs = 0.0;
        TreeMap<Double, Double> bucketsAcumulados = new TreeMap<>();

        for (Timer timer : timers) {
            long count = timer.count();
            totalRequests += count;
            totalTimeMs += timer.totalTime(TimeUnit.MILLISECONDS);
            maxMs = Math.max(maxMs, timer.max(TimeUnit.MILLISECONDS));

            String status = timer.getId().getTag("status");
            if (status != null) {
                if (status.startsWith("4")) {
                    errores4xx += count;
                } else if (status.startsWith("5")) {
                    errores5xx += count;
                }
            }

            for (CountAtBucket bucket : timer.takeSnapshot().histogramCounts()) {
                bucketsAcumulados.merge(
                        bucket.bucket(TimeUnit.MILLISECONDS), bucket.count(), Double::sum);
            }
        }

        double tasaError =
                totalRequests > 0 ? ((errores4xx + errores5xx) * 100.0) / totalRequests : 0.0;
        double promedioMs = totalRequests > 0 ? totalTimeMs / totalRequests : 0.0;
        double p95Ms = calcularP95(bucketsAcumulados, totalRequests, maxMs);

        return new MetricasAvanzadas(
                Instant.now(),
                obtenerUptimeSegundos(),
                redondear(obtenerMemoriaUsadaMb()),
                redondear(obtenerMemoriaMaximaMb()),
                totalRequests,
                errores4xx,
                errores5xx,
                redondear(tasaError),
                redondear(promedioMs),
                redondear(maxMs),
                redondear(p95Ms),
                jugadorRepository.countByEstado(EstadoJugador.ACTIVO),
                usuarioRepository.count(),
                movimientoRepository.count(),
                ofertaP2PRepository.countByEstado(EstadoOferta.ABIERTA),
                subastaRepository.countByEstado(EstadoSubasta.ACTIVA));
    }

    private static double calcularP95(
            TreeMap<Double, Double> bucketsAcumulados, long totalRequests, double maxMs) {
        if (totalRequests <= 0) {
            return 0.0;
        }
        if (bucketsAcumulados.isEmpty()) {
            return maxMs;
        }
        double objetivo = totalRequests * 0.95;
        for (Map.Entry<Double, Double> entry : bucketsAcumulados.entrySet()) {
            if (entry.getValue() >= objetivo) {
                return maxMs > 0.0 ? Math.min(entry.getKey(), maxMs) : entry.getKey();
            }
        }
        return maxMs;
    }

    private long obtenerUptimeSegundos() {
        Gauge uptime = meterRegistry.find("process.uptime").gauge();
        if (uptime != null) {
            return (long) uptime.value();
        }
        return ManagementFactory.getRuntimeMXBean().getUptime() / 1000L;
    }

    private double obtenerMemoriaUsadaMb() {
        Collection<Gauge> gauges = meterRegistry.find("jvm.memory.used").gauges();
        if (!gauges.isEmpty()) {
            double bytes = gauges.stream().mapToDouble(Gauge::value).filter(v -> v > 0).sum();
            return bytes / BYTES_POR_MB;
        }
        Runtime rt = Runtime.getRuntime();
        return (rt.totalMemory() - rt.freeMemory()) / BYTES_POR_MB;
    }

    private double obtenerMemoriaMaximaMb() {
        Collection<Gauge> gauges = meterRegistry.find("jvm.memory.max").gauges();
        if (!gauges.isEmpty()) {
            double bytes = gauges.stream().mapToDouble(Gauge::value).filter(v -> v > 0).sum();
            if (bytes > 0) {
                return bytes / BYTES_POR_MB;
            }
        }
        return Runtime.getRuntime().maxMemory() / BYTES_POR_MB;
    }

    private static double redondear(double valor) {
        if (!Double.isFinite(valor)) {
            return 0.0;
        }
        return Math.round(valor * 100.0) / 100.0;
    }
}
