'use strict';

const { Router } = require('express');
const repositorio = require('../data/repositorio');
const { calcularHabilitados } = require('../services/habilitados');

const router = Router();

router.post('/', (req, res) => {
  const { aprobados } = req.body;

  // Validación 2: aprobados ausente o no es arreglo
  if (!Array.isArray(aprobados)) {
    return res.status(400).json({ error: 'aprobados debe ser un arreglo' });
  }

  // Validación 3: más de 100 elementos
  if (aprobados.length > 100) {
    return res.status(400).json({ error: 'aprobados admite como máximo 100 códigos' });
  }

  // Validación 4: algún elemento no cumple ^[A-Z0-9]{6}$
  const formatoValido = /^[A-Z0-9]{6}$/;
  for (const codigo of aprobados) {
    if (typeof codigo !== 'string' || !formatoValido.test(codigo)) {
      return res.status(400).json({ error: 'código de curso inválido' });
    }
  }

  const cursos = repositorio.listar();
  const habilitados = calcularHabilitados(cursos, aprobados);

  res.json(habilitados);
});

module.exports = router;
