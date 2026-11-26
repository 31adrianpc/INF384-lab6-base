'use strict';

const request = require('supertest');
const app = require('../src/app');

describe('POST /habilitados', () => {
  // req. 1.1 – respuesta 200 con códigos válidos
  describe('req. 1.1 – 200 con arreglo de códigos válidos', () => {
    it('devuelve 200 y un arreglo de objetos de curso', async () => {
      const res = await request(app)
        .post('/habilitados')
        .send({ aprobados: ['1INF25', '1INF27', '1INF49'] });

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it('no incluye en la respuesta los cursos que ya están en aprobados', async () => {
      const aprobados = ['1INF25', '1INF27', '1INF49'];
      const res = await request(app)
        .post('/habilitados')
        .send({ aprobados });

      expect(res.status).toBe(200);
      const ids = res.body.map((c) => c.id);
      aprobados.forEach((codigo) => expect(ids).not.toContain(codigo));
    });
  });

  // req. 1.3 – exactamente 27 cursos para ese conjunto específico
  describe('req. 1.3 – conjunto de aprobados específico', () => {
    it('devuelve exactamente 27 cursos para ["1INF25","1INF27","1INF49"]', async () => {
      const res = await request(app)
        .post('/habilitados')
        .send({ aprobados: ['1INF25', '1INF27', '1INF49'] });

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(27);
    });

    it('incluye 1INF29, 1INF30, 1INF31 y 1INF32 en la respuesta', async () => {
      const res = await request(app)
        .post('/habilitados')
        .send({ aprobados: ['1INF25', '1INF27', '1INF49'] });

      const ids = res.body.map((c) => c.id);
      expect(ids).toContain('1INF29');
      expect(ids).toContain('1INF30');
      expect(ids).toContain('1INF31');
      expect(ids).toContain('1INF32');
    });
  });

  // req. 1.6 – campos requeridos en cada objeto de la respuesta
  describe('req. 1.6 – campos requeridos en cada curso', () => {
    it('cada curso incluye id, name, credits, cycle y type', async () => {
      const res = await request(app)
        .post('/habilitados')
        .send({ aprobados: [] });

      expect(res.status).toBe(200);
      expect(res.body.length).toBeGreaterThan(0);
      res.body.forEach((curso) => {
        expect(curso).toHaveProperty('id');
        expect(curso).toHaveProperty('name');
        expect(curso).toHaveProperty('credits');
        expect(curso).toHaveProperty('cycle');
        expect(curso).toHaveProperty('type');
      });
    });

    it('la respuesta no incluye el campo prerequisites', async () => {
      const res = await request(app)
        .post('/habilitados')
        .send({ aprobados: [] });

      res.body.forEach((curso) => {
        expect(curso).not.toHaveProperty('prerequisites');
      });
    });
  });

  // req. 2.1 – más de 100 elementos
  describe('req. 2.1 – arreglo con más de 100 elementos', () => {
    it('responde 400 cuando aprobados tiene 101 elementos', async () => {
      const aprobados = Array.from({ length: 101 }, (_, i) =>
        `A${String(i).padStart(5, '0')}`
      );
      const res = await request(app)
        .post('/habilitados')
        .send({ aprobados });

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ error: 'aprobados admite como máximo 100 códigos' });
    });
  });

  // req. 2.2 – elemento con formato inválido
  describe('req. 2.2 – elemento con formato inválido', () => {
    it('responde 400 cuando un código no cumple ^[A-Z0-9]{6}$', async () => {
      const res = await request(app)
        .post('/habilitados')
        .send({ aprobados: ['1INF30<script>'] });

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ error: 'código de curso inválido' });
    });

    it('responde 400 cuando un código tiene menos de 6 caracteres', async () => {
      const res = await request(app)
        .post('/habilitados')
        .send({ aprobados: ['1INF2'] });

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ error: 'código de curso inválido' });
    });

    it('responde 400 cuando un código contiene letras minúsculas', async () => {
      const res = await request(app)
        .post('/habilitados')
        .send({ aprobados: ['1inf25'] });

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ error: 'código de curso inválido' });
    });

    it('responde 400 cuando un elemento es un número (no cadena)', async () => {
      const res = await request(app)
        .post('/habilitados')
        .send({ aprobados: [12345] });

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ error: 'código de curso inválido' });
    });
  });

  // req. 2.4 – aprobados no es arreglo
  describe('req. 2.4 – aprobados no es un arreglo', () => {
    it('responde 400 cuando aprobados es una cadena', async () => {
      const res = await request(app)
        .post('/habilitados')
        .send({ aprobados: '1INF25' });

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ error: 'aprobados debe ser un arreglo' });
    });

    it('responde 400 cuando aprobados está ausente', async () => {
      const res = await request(app)
        .post('/habilitados')
        .send({});

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ error: 'aprobados debe ser un arreglo' });
    });

    it('responde 400 cuando aprobados es un número', async () => {
      const res = await request(app)
        .post('/habilitados')
        .send({ aprobados: 42 });

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ error: 'aprobados debe ser un arreglo' });
    });

    it('responde 400 cuando aprobados es null', async () => {
      const res = await request(app)
        .post('/habilitados')
        .send({ aprobados: null });

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ error: 'aprobados debe ser un arreglo' });
    });
  });
});
