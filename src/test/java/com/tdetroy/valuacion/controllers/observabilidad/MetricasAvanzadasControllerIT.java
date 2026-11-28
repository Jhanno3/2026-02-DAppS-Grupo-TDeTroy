package com.tdetroy.valuacion.controllers.observabilidad;

import static org.springframework.test.web.servlet.assertj.MockMvcTester.create;

import com.tdetroy.valuacion.config.seguridad.JwtService;
import com.tdetroy.valuacion.model.usuario.RolUsuario;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class MetricasAvanzadasControllerIT {

    @Autowired private JwtService jwtService;
    private MockMvcTester mvc;

    @Autowired
    void inicializarMvcTester(MockMvc mockMvc) {
        this.mvc = create(mockMvc);
    }

    private String tokenAdmin() {
        return jwtService.generarToken(UUID.randomUUID(), "admin@example.com", RolUsuario.ADMIN);
    }

    private String tokenUser() {
        return jwtService.generarToken(UUID.randomUUID(), "user@example.com", RolUsuario.USER);
    }

    @Test
    void obtenerMetricas_sinToken_responde401() {
        mvc.get().uri("/api/v1/metricas").assertThat().hasStatus(401);
    }

    @Test
    void obtenerMetricas_conTokenUser_responde403() {
        mvc.get()
                .uri("/api/v1/metricas")
                .header("Authorization", "Bearer " + tokenUser())
                .assertThat()
                .hasStatus(403);
    }

    @Test
    void obtenerMetricas_conTokenAdmin_devuelveMetricasConsolidadas() {
        mvc.get()
                .uri("/api/v1/metricas")
                .header("Authorization", "Bearer " + tokenAdmin())
                .assertThat()
                .hasStatus(200)
                .bodyText()
                .contains("\"totalRequestsHttp\"")
                .contains("\"tasaErrorPorcentaje\"")
                .contains("\"latenciaPromedioMs\"")
                .contains("\"latenciaP95Ms\"")
                .contains("\"jugadoresActivos\"")
                .contains("\"usuariosRegistrados\"")
                .contains("\"movimientosTotales\"")
                .contains("\"ofertasAbiertas\"")
                .contains("\"subastasAbiertas\"");
    }
}
