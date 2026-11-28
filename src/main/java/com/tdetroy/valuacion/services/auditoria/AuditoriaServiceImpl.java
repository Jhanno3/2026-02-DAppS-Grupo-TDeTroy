package com.tdetroy.valuacion.services.auditoria;

import com.tdetroy.valuacion.entity.auditoria.RegistroAuditoriaEntity;
import com.tdetroy.valuacion.model.auditoria.RegistroAuditoria;
import com.tdetroy.valuacion.repositories.auditoria.RegistroAuditoriaRepository;
import java.util.Objects;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;

/**
 * {@inheritDoc}
 *
 * <p>Serializa {@code valoresAntes}/{@code valoresDespues} a JSON acá, en la capa de negocio —
 * {@code model/RegistroAuditoria} nunca conoce Jackson ni ninguna otra librería de serialización
 * (constitution.md §2: {@code Model} no conoce a {@code Service}, tampoco al revés más allá de
 * recibir tipos simples).
 */
@Service
public class AuditoriaServiceImpl implements AuditoriaService {

    private final RegistroAuditoriaRepository repository;
    private final ObjectMapper objectMapper;

    public AuditoriaServiceImpl(RegistroAuditoriaRepository repository, ObjectMapper objectMapper) {
        this.repository = repository;
        this.objectMapper = objectMapper;
    }

    @Override
    public void registrar(
            UUID actorId,
            String accion,
            String entidadAfectada,
            UUID entidadId,
            Object valoresAntes,
            Object valoresDespues) {
        validarCampos(valoresDespues);

        String jsonAntes =
                valoresAntes == null ? null : objectMapper.writeValueAsString(valoresAntes);
        String jsonDespues = objectMapper.writeValueAsString(valoresDespues);

        RegistroAuditoria registro =
                RegistroAuditoria.registrar(
                        actorId, accion, entidadAfectada, entidadId, jsonAntes, jsonDespues);
        repository.save(RegistroAuditoriaEntity.desde(registro));
    }

    @Override
    @Transactional(readOnly = true)
    public Page<RegistroAuditoria> listar(int pagina, int tamanio, String accion, String entidad) {
        int paginaSegura = Math.max(0, pagina);
        int tamanioSeguro = Math.min(Math.max(1, tamanio), 100);
        String filtroAccion = accion == null ? "" : accion.trim();
        String filtroEntidad = entidad == null ? "" : entidad.trim();
        return repository
                .buscarPaginado(
                        filtroAccion, filtroEntidad, PageRequest.of(paginaSegura, tamanioSeguro))
                .map(RegistroAuditoriaEntity::aModelo);
    }

    private static void validarCampos(Object valoresDespues) {
        Objects.requireNonNull(valoresDespues, "valoresDespues no puede ser null");
    }
}
