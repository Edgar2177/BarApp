const express = require('express');
const bcrypt = require('bcrypt');
const router = express.Router();
// ⭐⭐ CORRECCIÓN: Agregar .get() ⭐⭐
const db = require('../db/sqliteSingleton').get();

// POST /api/users/register - Registrar usuario CON ENCRIPCIÓN
router.post('/register', async (req, res) => {
  console.log("🔍 DEBUG: Register endpoint llamado");
  console.log("📨 Body recibido:", req.body);
  
  const { name, email, password } = req.body;
  
  // Validación de campos
  if (!name || !email || !password) {
    console.log("❌ ERROR: Campos faltantes");
    return res.status(400).json({ error: 'Todos los campos son requeridos' });
  }

  try {
    console.log("🔐 Encriptando contraseña...");
    // Encriptar contraseña
    const hashedPassword = await bcrypt.hash(password, 10);
    console.log("✅ Contraseña encriptada");
    
    const sql = `INSERT INTO users (name, email, password) VALUES (?, ?, ?)`;
    console.log("💾 Ejecutando SQL:", sql);
    
    db.run(sql, [name, email, hashedPassword], function(err) {
      if (err) {
        console.error("❌ ERROR en db.run:", err);
        console.error("❌ Mensaje de error:", err.message);
        
        if (err.message.includes('UNIQUE constraint failed')) {
          console.log("❌ Email ya registrado:", email);
          return res.status(400).json({ error: 'El email ya está registrado' });
        }
        
        if (err.message.includes('no such table')) {
          console.log("❌ TABLA users NO EXISTE");
          return res.status(500).json({ error: 'Error de configuración de la base de datos' });
        }
        
        return res.status(500).json({ error: 'Error al registrar usuario en la base de datos' });
      }
      
      console.log("✅ USUARIO REGISTRADO EXITOSAMENTE");
      console.log("✅ ID generado:", this.lastID);
      console.log("✅ Usuario:", { id: this.lastID, name, email });
      
      res.json({ 
        success: true,
        id: this.lastID, 
        name, 
        email,
        message: "Usuario registrado correctamente"
      });
    });
  } catch (error) {
    console.error("🔥 ERROR CATCH en register:", error);
    console.error("🔥 Stack:", error.stack);
    return res.status(500).json({ error: 'Error interno del servidor: ' + error.message });
  }
});

// POST /api/users/login - Login CON VERIFICACIÓN DE ENCRIPCIÓN
router.post('/login', async (req, res) => {
  console.log("🔍 DEBUG: Login endpoint llamado");
  console.log("📨 Body recibido:", req.body);
  
  const { email, password } = req.body;
  
  if (!email || !password) {
    console.log("❌ ERROR: Campos faltantes en login");
    return res.status(400).json({ error: 'Email y contraseña requeridos' });
  }

  try {
    console.log("🔍 Buscando usuario:", email);
    
    // Buscar usuario por email
    db.get('SELECT * FROM users WHERE email = ?', [email], async (err, row) => {
      if (err) {
        console.error("❌ ERROR en db.get:", err);
        return res.status(500).json({ error: 'Error interno del servidor al buscar usuario' });
      }
      
      console.log("🔍 Resultado de búsqueda:", row ? "Usuario encontrado" : "Usuario NO encontrado");
      
      if (!row) {
        console.log("❌ Usuario no encontrado:", email);
        return res.status(401).json({ error: 'Credenciales incorrectas' });
      }
      
      console.log("🔐 Verificando contraseña...");
      
      // Verificar contraseña encriptada
      const passwordMatch = await bcrypt.compare(password, row.password);
      
      console.log("🔐 Resultado verificación:", passwordMatch ? "CONTRASEÑA CORRECTA" : "CONTRASEÑA INCORRECTA");
      
      if (!passwordMatch) {
        console.log("❌ Contraseña incorrecta para:", email);
        return res.status(401).json({ error: 'Credenciales incorrectas' });
      }
      
      console.log("✅ LOGIN EXITOSO para:", email);
      
      // Login exitoso - excluir password de la respuesta
      res.json({ 
        success: true,
        user: { 
          id: row.id, 
          name: row.name, 
          email: row.email 
        }
      });
    });
  } catch (error) {
    console.error("🔥 ERROR CATCH en login:", error);
    console.error("🔥 Stack:", error.stack);
    return res.status(500).json({ error: 'Error interno del servidor en el proceso de login' });
  }
});

// GET /api/users/profile - Obtener perfil de usuario
router.get('/profile/:id', (req, res) => {
  const { id } = req.params;
  console.log("🔍 DEBUG: Profile endpoint llamado para ID:", id);
  
  db.get('SELECT id, name, email, created_at FROM users WHERE id = ?', [id], (err, row) => {
    if (err) {
      console.error("❌ ERROR en profile:", err);
      return res.status(500).json({ error: 'Error interno del servidor' });
    }
    
    if (!row) {
      console.log("❌ Perfil no encontrado para ID:", id);
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    
    console.log("✅ Perfil encontrado:", row);
    res.json({ user: row });
  });
});

// GET /api/users/test - Endpoint de prueba
router.get('/test', (req, res) => {
  console.log("🔍 TEST endpoint llamado");
  res.json({ 
    message: 'Users API funcionando correctamente',
    timestamp: new Date().toISOString(),
    status: 'OK'
  });
});

module.exports = router;