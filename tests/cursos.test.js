const request = require('supertest');
const app = require('../src/app');

describe('GET /cursos', () => {
  // Criterio 1.1: sin filtro devuelve todos los cursos con los campos requeridos
  test('1.1 devuelve todos los cursos (87) con código, nombre, créditos, ciclo y tipo', async () => {
    const res = await request(app).get('/cursos');

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body).toHaveLength(87);

    for (const curso of res.body) {
      expect(curso).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          name: expect.any(String),
          credits: expect.any(Number),
          type: expect.any(String),
        }),
      );
      // cycle puede ser número o null (electivos)
      expect('cycle' in curso).toBe(true);
    }
  });

  // Criterio 1.2: ?ciclo=N filtra correctamente
  test('1.2 con ?ciclo=6 devuelve solo los cursos del ciclo 6', async () => {
    const res = await request(app).get('/cursos?ciclo=6');

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
    for (const curso of res.body) {
      expect(curso.cycle).toBe(6);
    }
  });

  test('1.2 con ?ciclo=5 devuelve solo los cursos del ciclo 5', async () => {
    const res = await request(app).get('/cursos?ciclo=5');

    expect(res.status).toBe(200);
    expect(res.body.every((c) => c.cycle === 5)).toBe(true);
  });

  test('1.2 con ?ciclo=10 devuelve 3 cursos del ciclo 10', async () => {
    const res = await request(app).get('/cursos?ciclo=10');

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(3);
  });

  // Criterio 1.3: ciclo fuera de rango o no entero → 400
  test('1.3 con ?ciclo=4 (fuera de rango) responde 400', async () => {
    const res = await request(app).get('/cursos?ciclo=4');

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'ciclo debe ser un entero entre 5 y 10' });
  });

  test('1.3 con ?ciclo=11 (fuera de rango) responde 400', async () => {
    const res = await request(app).get('/cursos?ciclo=11');

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'ciclo debe ser un entero entre 5 y 10' });
  });

  test('1.3 con ?ciclo=abc (no entero) responde 400', async () => {
    const res = await request(app).get('/cursos?ciclo=abc');

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'ciclo debe ser un entero entre 5 y 10' });
  });

  test('1.3 con ?ciclo=6.5 (decimal) responde 400', async () => {
    const res = await request(app).get('/cursos?ciclo=6.5');

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'ciclo debe ser un entero entre 5 y 10' });
  });
});

describe('GET /cursos/:codigo', () => {
  // Criterio 2.1: código existente devuelve el curso con sus requisitos resueltos
  test('2.1 devuelve el curso con id, name, credits, cycle, type y prerequisites', async () => {
    // 1INF29 (Sistemas Operativos) tiene prerequisito 1INF25 (Programación 2)
    const res = await request(app).get('/cursos/1INF29');

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      id: '1INF29',
      name: 'Sistemas Operativos',
      credits: expect.any(Number),
      cycle: expect.any(Number),
      type: expect.any(String),
    });
    expect(Array.isArray(res.body.prerequisites)).toBe(true);
  });

  test('2.1 cada prerequisito incluye id y name', async () => {
    const res = await request(app).get('/cursos/1INF29');

    expect(res.status).toBe(200);
    expect(res.body.prerequisites).toHaveLength(1);
    expect(res.body.prerequisites[0]).toEqual({ id: '1INF25', name: 'Programación 2' });
  });

  test('2.1 curso sin requisitos devuelve prerequisites vacío', async () => {
    // 1GES92 no tiene prerequisitos
    const res = await request(app).get('/cursos/1GES92');

    expect(res.status).toBe(200);
    expect(res.body.prerequisites).toEqual([]);
  });

  // Criterio 2.2: código inexistente → 404
  test('2.2 código inexistente responde 404 con mensaje de error', async () => {
    const res = await request(app).get('/cursos/NOEXISTE');

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'curso no encontrado' });
  });
});
