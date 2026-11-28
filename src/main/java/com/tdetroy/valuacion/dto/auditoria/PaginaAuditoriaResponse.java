package com.tdetroy.valuacion.dto.auditoria;

import com.tdetroy.valuacion.model.auditoria.RegistroAuditoria;
import java.util.List;
import org.springframework.data.domain.Page;

/** Respuesta paginada del log de auditoría financiera (ADMIN). */
public record PaginaAuditoriaResponse(
        List<RegistroAuditoriaResponse> contenido,
        int pagina,
        int tamanio,
        long totalElementos,
        int totalPaginas) {

    public static PaginaAuditoriaResponse desde(Page<RegistroAuditoria> page) {
        return new PaginaAuditoriaResponse(
                page.getContent().stream().map(RegistroAuditoriaResponse::desde).toList(),
                page.getNumber(),
                page.getSize(),
                page.getTotalElements(),
                page.getTotalPages());
    }
}
