'use strict';

const { calcularHabilitados } = require('../src/services/habilitados');

// Catálogo sintético para las pruebas:
//   A  – sin requisitos
//   B  – sin requisitos
//   C  – requiere A
//   D  – requiere A y B
//   E  – requiere C (transitivo, pero el algoritmo solo mira el nivel directo)
const CATALOGO = [
  { id: 'AAAA01', name: 'Curso A', credits: 3.0, cycle: 1, type: 'obligatorio', prerequisites: [] },
  { id: 'BBBB02', name: 'Curso B', credits: 2.0, cycle: 1, type: 'obligatorio', prerequisites: [] },
  { id: 'CCCC03', name: 'Curso C', credits: 3.0, cycle: 2, type: 'obligatorio', prerequisites: ['AAAA01'] },
  { id: 'DDDD04', name: 'Curso D', credits: 4.0, cycle: 2, type: 'obligatorio', prerequisites: ['AAAA01', 'BBBB02'] },
  { id: 'EEEE05', name: 'Curso E', credits: 3.0, cycle: 3, type: 'electivo',   prerequisites: ['CCCC03'] },
];

describe('calcularHabilitados', () => {
  describe('aprobados vacío (req. 1.4)', () => {
    it('devuelve solo los cursos sin requisitos', () => {
      const resultado = calcularHabilitados(CATALOGO, []);
      const ids = resultado.map((c) => c.id);
      expect(ids).toEqual(expect.arrayContaining(['AAAA01', 'BBBB02']));
      expect(ids).not.toContain('CCCC03');
      expect(ids).not.toContain('DDDD04');
      expect(ids).not.toContain('EEEE05');
      expect(resultado).toHaveLength(2);
    });
  });

  describe('aprobados con algunos cursos (req. 1.1)', () => {
    it('incluye cursos cuyos requisitos están todos cumplidos', () => {
      const resultado = calcularHabilitados(CATALOGO, ['AAAA01']);
      const ids = resultado.map((c) => c.id);
      // B no fue aprobado → sigue habilitado (sin requisitos)
      expect(ids).toContain('BBBB02');
      // C requiere solo A → habilitado
      expect(ids).toContain('CCCC03');
      // D requiere A y B; B no aprobado → no habilitado
      expect(ids).not.toContain('DDDD04');
      // E requiere C; C no aprobado → no habilitado
      expect(ids).not.toContain('EEEE05');
    });

    it('excluye el curso ya aprobado (req. 1.1)', () => {
      const resultado = calcularHabilitados(CATALOGO, ['AAAA01']);
      const ids = resultado.map((c) => c.id);
      expect(ids).not.toContain('AAAA01');
    });

    it('incluye curso con múltiples requisitos cuando todos están aprobados', () => {
      const resultado = calcularHabilitados(CATALOGO, ['AAAA01', 'BBBB02']);
      const ids = resultado.map((c) => c.id);
      expect(ids).toContain('DDDD04');
    });
  });

  describe('cursos sin requisitos (req. 1.2)', () => {
    it('siempre incluye cursos sin requisitos que no estén aprobados', () => {
      // Incluso con una lista de aprobados que no incluye A ni B
      const resultado = calcularHabilitados(CATALOGO, ['CCCC03']);
      const ids = resultado.map((c) => c.id);
      expect(ids).toContain('AAAA01');
      expect(ids).toContain('BBBB02');
    });
  });

  describe('códigos inexistentes en aprobados (req. 1.5)', () => {
    it('trata códigos que no están en el catálogo como aprobados inofensivos', () => {
      // ZZZ999 no existe en el catálogo; el comportamiento debe ser igual a aprobados vacío
      const sinInexistentes = calcularHabilitados(CATALOGO, []);
      const conInexistentes = calcularHabilitados(CATALOGO, ['ZZZ999']);
      expect(conInexistentes.map((c) => c.id)).toEqual(sinInexistentes.map((c) => c.id));
    });
  });

  describe('campo prerequisites excluido de la respuesta (req. 1.6)', () => {
    it('los objetos devueltos no incluyen el campo prerequisites', () => {
      const resultado = calcularHabilitados(CATALOGO, []);
      resultado.forEach((curso) => {
        expect(curso).not.toHaveProperty('prerequisites');
      });
    });

    it('los objetos devueltos incluyen id, name, credits, cycle y type', () => {
      const resultado = calcularHabilitados(CATALOGO, []);
      resultado.forEach((curso) => {
        expect(curso).toHaveProperty('id');
        expect(curso).toHaveProperty('name');
        expect(curso).toHaveProperty('credits');
        expect(curso).toHaveProperty('cycle');
        expect(curso).toHaveProperty('type');
      });
    });
  });

  describe('cursos ya aprobados excluidos de la respuesta', () => {
    it('excluye todos los cursos listados en aprobados', () => {
      const resultado = calcularHabilitados(CATALOGO, ['AAAA01', 'BBBB02']);
      const ids = resultado.map((c) => c.id);
      expect(ids).not.toContain('AAAA01');
      expect(ids).not.toContain('BBBB02');
    });
  });

  describe('curso con requisitos no totalmente cumplidos', () => {
    it('excluye el curso cuando solo se cumple parte de sus requisitos', () => {
      // D requiere A y B; solo A aprobado
      const resultado = calcularHabilitados(CATALOGO, ['AAAA01']);
      expect(resultado.map((c) => c.id)).not.toContain('DDDD04');
    });
  });
});
