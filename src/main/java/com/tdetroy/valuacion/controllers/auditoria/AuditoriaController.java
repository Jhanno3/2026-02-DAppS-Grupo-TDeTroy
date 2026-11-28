package com.tdetroy.valuacion.controllers.auditoria;

import com.tdetroy.valuacion.dto.auditoria.PaginaAuditoriaResponse;
import com.tdetroy.valuacion.services.auditoria.AuditoriaService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Consulta administrativa de la tabla inmutable {@code registros_auditoria}. */
@RestController
@RequestMapping("/api/v1/auditoria")
public class AuditoriaController {

    private final AuditoriaService auditoriaService;

    public AuditoriaController(AuditoriaService auditoriaService) {
        this.auditoriaService = auditoriaService;
    }

    /** Lista paginada de registros de auditoría ordenada de más reciente a más antigua. */
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public PaginaAuditoriaResponse listar(
            @RequestParam(defaultValue = "0") int pagina,
            @RequestParam(defaultValue = "25") int tamanio,
            @RequestParam(required = false) String accion,
            @RequestParam(required = false) String entidad) {
        return PaginaAuditoriaResponse.desde(
                auditoriaService.listar(pagina, tamanio, accion, entidad));
    }
}
