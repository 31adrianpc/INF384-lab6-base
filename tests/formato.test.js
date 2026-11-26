'use strict';

const {
  formatearNombre,
  formatearCreditos,
  formatearCiclo,
  formatearTipo,
  resumenCurso,
  totalCreditos,
  agruparPorCiclo,
  ordenarPorCreditos,
  listaRequisitos,
} = require('../src/util/formato');

describe('formatearNombre', () => {
  test('capitaliza cada palabra', () => {
    expect(formatearNombre('programación avanzada')).toBe('Programación Avanzada');
  });

  test('convierte mayúsculas a título', () => {
    expect(formatearNombre('CÁLCULO DIFERENCIAL')).toBe('Cálculo Diferencial');
  });

  test('nombre de una sola palabra', () => {
    expect(formatearNombre('matemáticas')).toBe('Matemáticas');
  });
});

describe('formatearCreditos', () => {
  test('muestra un decimal y la etiqueta', () => {
    expect(formatearCreditos(5)).toBe('5.0 créditos');
  });

  test('respeta decimales existentes', () => {
    expect(formatearCreditos(2.5)).toBe('2.5 créditos');
  });

  test('redondea a un decimal', () => {
    expect(formatearCreditos(3.14)).toBe('3.1 créditos');
  });
});

describe('formatearCiclo', () => {
  test('devuelve "Ciclo N" para un número', () => {
    expect(formatearCiclo(6)).toBe('Ciclo 6');
  });

  test('devuelve "Electivo" cuando el ciclo es null', () => {
    expect(formatearCiclo(null)).toBe('Electivo');
  });

  test('devuelve "Electivo" cuando el ciclo es undefined', () => {
    expect(formatearCiclo(undefined)).toBe('Electivo');
  });
});

describe('formatearTipo', () => {
  test('capitaliza "obligatorio"', () => {
    expect(formatearTipo('obligatorio')).toBe('Obligatorio');
  });

  test('devuelve "Electivo" para cualquier otro valor', () => {
    expect(formatearTipo('electivo')).toBe('Electivo');
  });

  test('devuelve "Electivo" para tipo desconocido', () => {
    expect(formatearTipo('otro')).toBe('Electivo');
  });
});

describe('resumenCurso', () => {
  test('combina id, nombre y créditos con separadores ·', () => {
    const curso = { id: '1INF25', name: 'Lógica', credits: 3 };
    expect(resumenCurso(curso)).toBe('1INF25 · Lógica · 3.0 créditos');
  });
});

describe('totalCreditos', () => {
  test('suma los créditos del arreglo', () => {
    const cursos = [{ credits: 5 }, { credits: 2.5 }, { credits: 3 }];
    expect(totalCreditos(cursos)).toBeCloseTo(10.5);
  });

  test('devuelve 0 para un arreglo vacío', () => {
    expect(totalCreditos([])).toBe(0);
  });
});

describe('agruparPorCiclo', () => {
  const cursos = [
    { id: 'B', cycle: 2, credits: 3 },
    { id: 'A', cycle: 2, credits: 5 },
    { id: 'C', cycle: null, credits: 2 },
  ];

  test('agrupa por etiqueta de ciclo', () => {
    const result = agruparPorCiclo(cursos);
    expect(Object.keys(result)).toEqual(expect.arrayContaining(['Ciclo 2', 'Electivo']));
  });

  test('ordena cada grupo por id', () => {
    const result = agruparPorCiclo(cursos);
    expect(result['Ciclo 2'].map((c) => c.id)).toEqual(['A', 'B']);
  });

  test('cursos con ciclo null van al grupo Electivo', () => {
    const result = agruparPorCiclo(cursos);
    expect(result['Electivo']).toHaveLength(1);
    expect(result['Electivo'][0].id).toBe('C');
  });
});

describe('ordenarPorCreditos', () => {
  const cursos = [
    { id: 'B', credits: 3 },
    { id: 'A', credits: 5 },
    { id: 'C', credits: 3 },
  ];

  test('ordena por créditos descendente', () => {
    const result = ordenarPorCreditos(cursos);
    expect(result[0].id).toBe('A');
  });

  test('desempate por id ascendente', () => {
    const result = ordenarPorCreditos(cursos);
    expect(result[1].id).toBe('B');
    expect(result[2].id).toBe('C');
  });
});

describe('listaRequisitos', () => {
  test('devuelve "Sin requisitos" para arreglo vacío', () => {
    expect(listaRequisitos([])).toBe('Sin requisitos');
  });

  test('devuelve "Sin requisitos" para null', () => {
    expect(listaRequisitos(null)).toBe('Sin requisitos');
  });

  test('ordena y une los códigos con coma', () => {
    expect(listaRequisitos(['1INF30', '1INF25'])).toBe('1INF25, 1INF30');
  });

  test('un solo código', () => {
    expect(listaRequisitos(['1INF25'])).toBe('1INF25');
  });
});
