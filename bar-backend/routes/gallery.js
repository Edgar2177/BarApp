const express = require('express');
const router = express.Router();
const db = require('../db/sqliteSingleton');

// GET /api/gallery - Obtener todas las imágenes
router.get('/', (req, res) => {
  db.all("SELECT * FROM gallery ORDER BY created_at DESC", (err, rows) => {
    if (err) {
      console.error("Error en GET /api/gallery:", err);
      return res.status(500).json({ error: 'Error al obtener galería' });
    }
    res.json({ images: rows });
  });
});

// POST /api/gallery - Subir nueva imagen
router.post('/', (req, res) => {
  const { title, image_url, description } = req.body;
  
  if (!image_url) {
    return res.status(400).json({ error: 'URL de imagen requerida' });
  }

  db.run(
    "INSERT INTO gallery (title, image_url, description) VALUES (?, ?, ?)",
    [title, image_url, description],
    function(err) {
      if (err) {
        console.error("Error en POST /api/gallery:", err);
        return res.status(500).json({ error: 'Error al agregar imagen' });
      }
      
      res.json({ 
        success: true,
        id: this.lastID, 
        title, 
        image_url, 
        description 
      });
    }
  );
});

// DELETE /api/gallery/:id - Eliminar imagen
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  
  db.run("DELETE FROM gallery WHERE id = ?", [id], function(err) {
    if (err) {
      console.error("Error en DELETE /api/gallery:", err);
      return res.status(500).json({ error: 'Error al eliminar imagen' });
    }
    
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Imagen no encontrada' });
    }
    
    res.json({ 
      success: true,
      message: 'Imagen eliminada correctamente'
    });
  });
});

module.exports = router;