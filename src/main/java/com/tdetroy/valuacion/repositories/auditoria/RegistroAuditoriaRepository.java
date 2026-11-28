package com.tdetroy.valuacion.repositories.auditoria;

import com.tdetroy.valuacion.entity.auditoria.RegistroAuditoriaEntity;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/**
 * Repositorio Spring Data JPA sobre {@link RegistroAuditoriaEntity} (plan.md §2.8/§10). Se escribe
 * siempre a través de {@code AuditoriaService} (o triggers SQL) y se consulta paginado para ADMIN.
 */
public interface RegistroAuditoriaRepository extends JpaRepository<RegistroAuditoriaEntity, UUID> {

    @Query(
            """
            SELECT r FROM RegistroAuditoriaEntity r
            WHERE LOWER(r.accion) LIKE LOWER(CONCAT('%', :accion, '%'))
              AND LOWER(r.entidadAfectada) LIKE LOWER(CONCAT('%', :entidad, '%'))
            ORDER BY r.fecha DESC
            """)
    Page<RegistroAuditoriaEntity> buscarPaginado(
            @Param("accion") String accion, @Param("entidad") String entidad, Pageable pageable);
}
