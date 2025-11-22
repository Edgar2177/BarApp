const express = require('express');
const router = express.Router();
const dbSingleton = require('../db/sqliteSingleton').get(); // ✅ CORREGIDO

// GET /api/horarios - Obtener horarios actuales
router.get('/', async (req, res) => {
  try {
    const db = dbSingleton; // ✅ CORREGIDO
    
    const horarios = await new Promise((resolve, reject) => {
      db.all('SELECT * FROM horarios LIMIT 1', (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });

    // Si no existe ningún registro, crear uno por defecto
    if (horarios.length === 0) {
      await new Promise((resolve, reject) => {
        db.run(
          'INSERT INTO horarios (lunes_viernes, sabado, domingo) VALUES (?, ?, ?)',
          ['10:00 - 22:00', '10:00 - 00:00', '12:00 - 20:00'],
          function(err) {
            if (err) reject(err);
            else resolve(this);
          }
        );
      });
      
      // Obtener el recién creado
      const nuevoHorario = await new Promise((resolve, reject) => {
        db.all('SELECT * FROM horarios LIMIT 1', (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        });
      });
      return res.json(nuevoHorario[0]);
    }

    res.json(horarios[0]);
  } catch (error) {
    console.error('Error obteniendo horarios:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// PUT /api/horarios - Actualizar horarios
router.put('/', async (req, res) => {
  try {
    const { lunes_viernes, sabado, domingo } = req.body;
    
    if (!lunes_viernes || !sabado || !domingo) {
      return res.status(400).json({ error: 'Todos los campos son obligatorios' });
    }

    const db = dbSingleton; // ✅ CORREGIDO
    
    // Verificar si existe algún registro
    const existente = await new Promise((resolve, reject) => {
      db.all('SELECT * FROM horarios LIMIT 1', (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
    
    if (existente.length === 0) {
      // Crear nuevo registro
      await new Promise((resolve, reject) => {
        db.run(
          'INSERT INTO horarios (lunes_viernes, sabado, domingo) VALUES (?, ?, ?)',
          [lunes_viernes, sabado, domingo],
          function(err) {
            if (err) reject(err);
            else resolve(this);
          }
        );
      });
    } else {
      // Actualizar registro existente
      await new Promise((resolve, reject) => {
        db.run(
          'UPDATE horarios SET lunes_viernes = ?, sabado = ?, domingo = ?',
          [lunes_viernes, sabado, domingo],
          function(err) {
            if (err) reject(err);
            else resolve(this);
          }
        );
      });
    }

    res.json({ 
      success: true, 
      message: 'Horarios actualizados correctamente',
      horarios: { lunes_viernes, sabado, domingo }
    });
  } catch (error) {
    console.error('Error actualizando horarios:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

module.exports = router;