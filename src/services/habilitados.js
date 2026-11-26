/**
 * Calcula los cursos que un alumno puede matricular dado su historial de aprobados.
 *
 * @param {Array} cursos  - Catálogo completo de cursos (arreglo de objetos con id, name,
 *                          credits, cycle, type, prerequisites).
 * @param {string[]} aprobados - Códigos de los cursos que el alumno ya aprobó.
 * @returns {Array} Arreglo de cursos habilitados (sin el campo `prerequisites`).
 */
function calcularHabilitados(cursos, aprobados) {
  const aprobadosSet = new Set(aprobados);

  return cursos
    .filter((curso) => {
      // Excluir cursos que el alumno ya aprobó.
      if (aprobadosSet.has(curso.id)) return false;
      // Incluir solo cursos cuyos requisitos estén todos en aprobados.
      return curso.prerequisites.every((req) => aprobadosSet.has(req));
    })
    .map(({ id, name, credits, cycle, type }) => ({ id, name, credits, cycle, type }));
}

module.exports = { calcularHabilitados };
