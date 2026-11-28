package com.tdetroy.valuacion.dto.auditoria;

import com.tdetroy.valuacion.model.auditoria.RegistroAuditoria;
import java.time.Instant;
import java.util.UUID;

/** Fila de {@code registros_auditoria} expuesta al panel ADMIN. */
public record RegistroAuditoriaResponse(
        UUID id,
        UUID actorId,
        String accion,
        String entidadAfectada,
        UUID entidadId,
        String valoresAntes,
        String valoresDespues,
        Instant fecha) {

    public static RegistroAuditoriaResponse desde(RegistroAuditoria registro) {
        return new RegistroAuditoriaResponse(
                registro.getId(),
                registro.getActorId(),
                registro.getAccion(),
                registro.getEntidadAfectada(),
                registro.getEntidadId(),
                registro.getValoresAntes(),
                registro.getValoresDespues(),
                registro.getFecha());
    }
}
