package com.tdetroy.valuacion.services.observabilidad;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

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
import io.micrometer.core.instrument.Timer;
import io.micrometer.core.instrument.simple.SimpleMeterRegistry;
import java.time.Duration;
import org.junit.jupiter.api.Test;

class MetricasAvanzadasServiceImplTest {

    @Test
    void obtenerMetricas_sinTimersHttp_usaFallbacksYConteosDeDominio() {
        SimpleMeterRegistry registry = new SimpleMeterRegistry();
        JugadorRepository jugadorRepo = mock(JugadorRepository.class);
        UsuarioRepository usuarioRepo = mock(UsuarioRepository.class);
        MovimientoRepository movimientoRepo = mock(MovimientoRepository.class);
        OfertaP2PRepository ofertaRepo = mock(OfertaP2PRepository.class);
        SubastaRepository subastaRepo = mock(SubastaRepository.class);

        when(jugadorRepo.countByEstado(EstadoJugador.ACTIVO)).thenReturn(12L);
        when(usuarioRepo.count()).thenReturn(5L);
        when(movimientoRepo.count()).thenReturn(30L);
        when(ofertaRepo.countByEstado(EstadoOferta.ABIERTA)).thenReturn(3L);
        when(subastaRepo.countByEstado(EstadoSubasta.ACTIVA)).thenReturn(2L);

        MetricasAvanzadasServiceImpl service =
                new MetricasAvanzadasServiceImpl(
                        registry,
                        jugadorRepo,
                        usuarioRepo,
                        movimientoRepo,
                        ofertaRepo,
                        subastaRepo);

        MetricasAvanzadas res = service.obtenerMetricas();

        assertThat(res.timestamp()).isNotNull();
        assertThat(res.uptimeSegundos()).isGreaterThanOrEqualTo(0L);
        assertThat(res.memoriaUsadaMb()).isPositive();
        assertThat(res.memoriaMaximaMb()).isPositive();
        assertThat(res.totalRequestsHttp()).isZero();
        assertThat(res.erroresHttp4xx()).isZero();
        assertThat(res.erroresHttp5xx()).isZero();
        assertThat(res.tasaErrorPorcentaje()).isZero();
        assertThat(res.latenciaPromedioMs()).isZero();
        assertThat(res.latenciaMaximaMs()).isZero();
        assertThat(res.latenciaP95Ms()).isZero();
        assertThat(res.jugadoresActivos()).isEqualTo(12L);
        assertThat(res.usuariosRegistrados()).isEqualTo(5L);
        assertThat(res.movimientosTotales()).isEqualTo(30L);
        assertThat(res.ofertasAbiertas()).isEqualTo(3L);
        assertThat(res.subastasAbiertas()).isEqualTo(2L);
    }

    @Test
    void obtenerMetricas_conTimersHttpYGauges_calculaTasaErrorYLatencias() {
        SimpleMeterRegistry registry = new SimpleMeterRegistry();
        Gauge.builder("process.uptime", () -> 125.0).register(registry);
        Gauge.builder("jvm.memory.used", () -> 256.0 * 1024 * 1024).register(registry);
        Gauge.builder("jvm.memory.max", () -> 1024.0 * 1024 * 1024).register(registry);

        Timer okTimer =
                Timer.builder("http.server.requests")
                        .tag("status", "200")
                        .publishPercentileHistogram()
                        .register(registry);
        for (int i = 0; i < 8; i++) {
            okTimer.record(Duration.ofMillis(10));
        }

        Timer notFoundTimer =
                Timer.builder("http.server.requests")
                        .tag("status", "404")
                        .publishPercentileHistogram()
                        .register(registry);
        notFoundTimer.record(Duration.ofMillis(20));

        Timer errorTimer =
                Timer.builder("http.server.requests")
                        .tag("status", "500")
                        .publishPercentileHistogram()
                        .register(registry);
        errorTimer.record(Duration.ofMillis(100));

        MetricasAvanzadasServiceImpl service =
                new MetricasAvanzadasServiceImpl(
                        registry,
                        mock(JugadorRepository.class),
                        mock(UsuarioRepository.class),
                        mock(MovimientoRepository.class),
                        mock(OfertaP2PRepository.class),
                        mock(SubastaRepository.class));

        MetricasAvanzadas res = service.obtenerMetricas();

        assertThat(res.uptimeSegundos()).isEqualTo(125L);
        assertThat(res.memoriaUsadaMb()).isEqualTo(256.0);
        assertThat(res.memoriaMaximaMb()).isEqualTo(1024.0);
        assertThat(res.totalRequestsHttp()).isEqualTo(10L);
        assertThat(res.erroresHttp4xx()).isEqualTo(1L);
        assertThat(res.erroresHttp5xx()).isEqualTo(1L);
        assertThat(res.tasaErrorPorcentaje()).isEqualTo(20.0);
        assertThat(res.latenciaPromedioMs()).isEqualTo(20.0);
        assertThat(res.latenciaMaximaMs()).isEqualTo(100.0);
        assertThat(res.latenciaP95Ms()).isBetween(20.0, 100.0);
    }
}
