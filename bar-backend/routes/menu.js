const express = require('express');
const router = express.Router();
const db = require('../db/sqliteSingleton');

// GET /api/menu - Obtener todo el menú (USANDO menu_items)
router.get('/', (req, res) => {
  const { category } = req.query;
  
  let sql = "SELECT * FROM menu_items WHERE available = 1";
  let params = [];
  
  if (category) {
    sql += " AND category = ?";
    params.push(category);
  }
  
  sql += " ORDER BY category, name";

  db.all(sql, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Error al obtener menú' });
    }
    res.json({ products: rows });
  });
});

// POST /api/menu - Agregar producto (USANDO menu_items)
router.post('/', (req, res) => {
  const { category, name, description, price, image } = req.body;
  
  if (!category || !name || !price) {
    return res.status(400).json({ error: 'Categoría, nombre y precio requeridos' });
  }

  const sql = `INSERT INTO menu_items (category, name, description, price, image) 
               VALUES (?, ?, ?, ?, ?)`;
  
  db.run(sql, [category, name, description, price, image], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Error al crear producto' });
    }
    res.json({ 
      id: this.lastID, 
      category, 
      name, 
      description, 
      price, 
      image 
    });
  });
});

// PUT /api/menu/:id - Actualizar producto
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { category, name, description, price, image, available } = req.body;

  if (!category || !name || !price) {
    return res.status(400).json({ error: 'Categoría, nombre y precio requeridos' });
  }

  const sql = `UPDATE menu_items 
               SET category = ?, name = ?, description = ?, price = ?, image = ?, available = ? 
               WHERE id = ?`;
  
  db.run(sql, [category, name, description, price, image, available, id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Error al actualizar producto' });
    }
    
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    
    res.json({ 
      success: true,
      message: "Producto actualizado correctamente"
    });
  });
});

// DELETE /api/menu/:id - Eliminar producto
router.delete('/:id', (req, res) => {
  const { id } = req.params;

  db.run("DELETE FROM menu_items WHERE id = ?", [id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Error al eliminar producto' });
    }
    
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    
    res.json({ 
      success: true,
      message: "Producto eliminado correctamente"
    });
  });
});

module.exports = router;