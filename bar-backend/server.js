const express = require("express");
const cors = require("cors");
const path = require("path");
const dbSingleton = require("./db/sqliteSingleton").get();

// ⭐⭐ Importar rutas ⭐⭐
const userRoutes = require("./routes/users");
const horariosRoutes = require("./routes/horarios");

const app = express();
const PORT = 3000;

// Middlewares esenciales
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir archivos estáticos
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// MIDDLEWARE DE SEGURIDAD - Elimina el error de destructuring
app.use((req, res, next) => {
  if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
    if (!req.body || typeof req.body !== 'object') {
      req.body = {};
    }
  }
  next();
});

// Tablas básicas (USANDO menu_items COMO ESTÁNDAR)
console.log("Creando tablas...");

dbSingleton.serialize(() => {
  const tables = [
    `CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    
    `CREATE TABLE IF NOT EXISTS menu_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      price REAL NOT NULL,
      image TEXT,
      available BOOLEAN DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    
    `CREATE TABLE IF NOT EXISTS gallery (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      image_url TEXT,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    
    `CREATE TABLE IF NOT EXISTS horarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lunes_viernes TEXT NOT NULL DEFAULT '10:00 - 22:00',
      sabado TEXT NOT NULL DEFAULT '10:00 - 00:00',
      domingo TEXT NOT NULL DEFAULT '12:00 - 20:00',
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`
  ];

  tables.forEach((sql) => {
    dbSingleton.run(sql, (err) => {
      if (err) {
        console.error("Error creando tabla:", err.message);
      }
    });
  });
  console.log("Tablas listas");
});

// Ruta principal - Simple y directa
app.get("/", (req, res) => {
  res.json({ 
    message: "Bar API funcionando",
    frontend_pages: ["Home", "Horarios", "Login", "Menu", "Ubicacion"]
  });
});

// GET /api/menu - Para tu página Menu.jsx
app.get("/api/menu", (req, res) => {
  const { category } = req.query;
  
  let sql = "SELECT * FROM menu_items WHERE available = 1";
  let params = [];
  
  if (category) {
    sql += " AND category = ?";
    params.push(category);
  }
  
  sql += " ORDER BY category, name";

  dbSingleton.all(sql, params, (err, rows) => {
    if (err) {
      console.error("Error en GET /api/menu:", err);
      return res.status(500).json({ error: "Error al obtener menú" });
    }
    res.json({ products: rows });
  });
});

// POST /api/menu - Para agregar productos desde el admin
app.post("/api/menu", (req, res) => {
  // Verificación segura del body
  if (!req.body) {
    return res.status(400).json({ error: "Datos requeridos" });
  }

  const { category, name, description, price, image } = req.body;
  
  // Validación simple
  if (!category || !name || !price) {
    return res.status(400).json({ 
      error: "Categoría, nombre y precio son requeridos" 
    });
  }

  const sql = `INSERT INTO menu_items (category, name, description, price, image) VALUES (?, ?, ?, ?, ?)`;
  
  dbSingleton.run(sql, [category, name, description, price, image], function(err) {
    if (err) {
      console.error("Error en POST /api/menu:", err);
      return res.status(500).json({ error: "Error al crear producto" });
    }
    
    res.json({ 
      success: true,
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
app.put("/api/menu/:id", (req, res) => {
  if (!req.body) {
    return res.status(400).json({ error: "Datos requeridos" });
  }

  const { id } = req.params;
  const { category, name, description, price, image, available } = req.body;

  const sql = `UPDATE menu_items SET category = ?, name = ?, description = ?, price = ?, image = ?, available = ? WHERE id = ?`;
  
  dbSingleton.run(sql, [category, name, description, price, image, available, id], function(err) {
    if (err) {
      console.error("Error en PUT /api/menu:", err);
      return res.status(500).json({ error: "Error al actualizar producto" });
    }
    
    if (this.changes === 0) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }
    
    res.json({ 
      success: true,
      message: "Producto actualizado correctamente"
    });
  });
});

// DELETE /api/menu/:id - Eliminar producto
app.delete("/api/menu/:id", (req, res) => {
  const { id } = req.params;

  dbSingleton.run("DELETE FROM menu_items WHERE id = ?", [id], function(err) {
    if (err) {
      console.error("Error en DELETE /api/menu:", err);
      return res.status(500).json({ error: "Error al eliminar producto" });
    }
    
    if (this.changes === 0) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }
    
    res.json({ 
      success: true,
      message: "Producto eliminado correctamente"
    });
  });
});

// GET /api/gallery - Para galería de imágenes
app.get("/api/gallery", (req, res) => {
  dbSingleton.all("SELECT * FROM gallery ORDER BY created_at DESC", (err, rows) => {
    if (err) {
      console.error("Error en GET /api/gallery:", err);
      return res.status(500).json({ error: "Error al obtener galería" });
    }
    res.json({ images: rows });
  });
});

// POST /api/gallery - Para subir imágenes a la galería
app.post("/api/gallery", (req, res) => {
  if (!req.body) {
    return res.status(400).json({ error: "Datos requeridos" });
  }

  const { title, image_url, description } = req.body;
  
  if (!image_url) {
    return res.status(400).json({ error: "URL de imagen requerida" });
  }

  dbSingleton.run(
    "INSERT INTO gallery (title, image_url, description) VALUES (?, ?, ?)",
    [title, image_url, description],
    function(err) {
      if (err) {
        console.error("Error en POST /api/gallery:", err);
        return res.status(500).json({ error: "Error al agregar imagen" });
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

// ⭐⭐ Montar rutas ⭐⭐
app.use("/api/users", userRoutes);
app.use("/api/horarios", horariosRoutes);

// Ruta para obtener ubicación - Para tu página Ubicacion.jsx
app.get("/api/ubicacion", (req, res) => {
  const ubicacion = {
    direccion: "Av. Principal 123, Ciudad",
    telefono: "+123 456 7890",
    email: "contacto@elbar.com",
    mapa_url: "https://maps.google.com/maps?q=..."
  };
  res.json(ubicacion);
});

// ==================== 
// ENDPOINTS DEBUG - PARA VER LA BASE DE DATOS
// ====================

// GET /api/debug - Ver toda la base de datos
app.get("/api/debug", (req, res) => {
  console.log("🔍 DEBUG: Mostrando toda la base de datos");
  
  const results = {};
  
  // 1. Obtener usuarios
  dbSingleton.all("SELECT id, name, email, created_at FROM users", (err, users) => {
    if (err) {
      results.users_error = err.message;
    } else {
      results.users = users;
    }
    
    // 2. Obtener menú
    dbSingleton.all("SELECT * FROM menu_items", (err, menu) => {
      if (err) {
        results.menu_error = err.message;
      } else {
        results.menu_items = menu;
      }
      
      // 3. Obtener galería
      dbSingleton.all("SELECT * FROM gallery", (err, gallery) => {
        if (err) {
          results.gallery_error = err.message;
        } else {
          results.gallery = gallery;
        }

        // 4. Obtener horarios
        dbSingleton.all("SELECT * FROM horarios", (err, horarios) => {
          if (err) {
            results.horarios_error = err.message;
          } else {
            results.horarios = horarios;
          }
          
          // Enviar todos los resultados
          res.json({
            message: "Base de datos completa",
            timestamp: new Date().toISOString(),
            data: results
          });
        });
      });
    });
  });
});

// GET /api/debug/users - Solo usuarios
app.get("/api/debug/users", (req, res) => {
  dbSingleton.all("SELECT id, name, email, created_at FROM users", (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ 
      message: "Usuarios en la base de datos",
      count: rows.length,
      users: rows 
    });
  });
});

// GET /api/debug/menu - Solo menú
app.get("/api/debug/menu", (req, res) => {
  dbSingleton.all("SELECT * FROM menu_items", (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ 
      message: "Productos en el menú",
      count: rows.length,
      menu: rows 
    });
  });
});

// GET /api/debug/gallery - Solo galería
app.get("/api/debug/gallery", (req, res) => {
  dbSingleton.all("SELECT * FROM gallery", (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ 
      message: "Imágenes en la galería",
      count: rows.length,
      gallery: rows 
    });
  });
});

// GET /api/debug/horarios - Solo horarios
app.get("/api/debug/horarios", (req, res) => {
  dbSingleton.all("SELECT * FROM horarios", (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ 
      message: "Horarios en la base de datos",
      count: rows.length,
      horarios: rows 
    });
  });
});

// Manejo de rutas no encontradas
app.use((req, res) => {
  res.status(404).json({ error: "Ruta no encontrada" });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`\nServidor Bar API ejecutándose en http://localhost:${PORT}`);
  console.log(`Endpoints para tu frontend:`);
  console.log(`Menu:      GET/POST/PUT/DELETE /api/menu`);
  console.log(`Galería:   GET/POST /api/gallery`);
  console.log(`Usuarios:  POST /api/users/register, /api/users/login`);
  console.log(`Horarios:  GET/PUT /api/horarios`);
  console.log(`Ubicación: GET /api/ubicacion`);
  console.log(`Debug:     GET /api/debug, /api/debug/users, /api/debug/menu, /api/debug/horarios`);
  console.log(`\nFrontend pages: Home, Horarios, Login, Menu, Ubicacion`);
});