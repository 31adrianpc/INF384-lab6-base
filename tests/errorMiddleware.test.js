'use strict';

const request = require('supertest');
const express = require('express');

// Build a minimal app that exercises the same error-handling logic as app.js.
// We replicate the middleware here rather than mutating the shared app instance.

function buildTestApp() {
  const app = express();
  app.use(express.json());

  // Route that throws an uncontrolled error (req. 2.3)
  app.get('/crash', (req, res, next) => {
    next(new Error('unexpected failure'));
  });

  // Error-handling middleware (mirrors src/app.js)
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'cuerpo JSON inválido' });
    }
    console.error(err.message);
    res.status(500).json({ error: 'error interno del servidor' });
  });

  return app;
}

describe('Middleware de manejo de errores', () => {
  const app = buildTestApp();

  describe('Requisito 2.3 – errores no controlados', () => {
    it('responde 500 con mensaje genérico sin stack trace', async () => {
      const res = await request(app).get('/crash');

      expect(res.status).toBe(500);
      expect(res.body).toEqual({ error: 'error interno del servidor' });
      // stack trace and internal paths must not appear in the body
      expect(JSON.stringify(res.body)).not.toMatch(/at\s+\w/);
      expect(JSON.stringify(res.body)).not.toMatch(/[A-Za-z]:\\|\/home\//);
    });
  });

  describe('Requisito 2.5 – cuerpo JSON inválido', () => {
    it('responde 400 con mensaje de error cuando el body no es JSON válido', async () => {
      const res = await request(app)
        .post('/crash')
        .set('Content-Type', 'application/json')
        .send('{invalid json}');

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ error: 'cuerpo JSON inválido' });
    });

    it('no expone stack trace ni rutas internas en la respuesta 400', async () => {
      const res = await request(app)
        .post('/crash')
        .set('Content-Type', 'application/json')
        .send('{bad:}');

      expect(res.status).toBe(400);
      expect(JSON.stringify(res.body)).not.toMatch(/at\s+\w/);
      expect(JSON.stringify(res.body)).not.toMatch(/[A-Za-z]:\\|\/home\//);
    });
  });
});
