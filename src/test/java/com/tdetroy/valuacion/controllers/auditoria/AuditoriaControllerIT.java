package com.tdetroy.valuacion.controllers.auditoria;

import static org.springframework.test.web.servlet.assertj.MockMvcTester.create;

import com.tdetroy.valuacion.config.seguridad.JwtService;
import com.tdetroy.valuacion.model.usuario.RolUsuario;
import com.tdetroy.valuacion.services.auditoria.AuditoriaService;
import java.util.Map;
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
class AuditoriaControllerIT {

    @Autowired private JwtService jwtService;
    @Autowired private AuditoriaService auditoriaService;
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
    void listar_sinToken_responde401() {
        mvc.get().uri("/api/v1/auditoria").assertThat().hasStatus(401);
    }

    @Test
    void listar_conTokenUser_responde403() {
        mvc.get()
                .uri("/api/v1/auditoria")
                .header("Authorization", "Bearer " + tokenUser())
                .assertThat()
                .hasStatus(403);
    }

    @Test
    void listar_conTokenAdmin_devuelveRegistrosPaginadosYFiltrados() {
        UUID actorId = UUID.randomUUID();
        UUID entidadId = UUID.randomUUID();
        auditoriaService.registrar(
                actorId,
                "PRUEBA_AUDITORIA_LISTADO",
                "Usuario",
                entidadId,
                Map.of("saldo", 100),
                Map.of("saldo", 200));

        mvc.get()
                .uri("/api/v1/auditoria")
                .param("accion", "PRUEBA_AUDITORIA")
                .param("entidad", "Usuario")
                .header("Authorization", "Bearer " + tokenAdmin())
                .assertThat()
                .hasStatus(200)
                .bodyText()
                .contains("\"PRUEBA_AUDITORIA_LISTADO\"")
                .contains(entidadId.toString())
                .contains("\"totalElementos\":1");
    }
}
