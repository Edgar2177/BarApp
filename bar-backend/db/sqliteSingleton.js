// db/sqliteSingleton.js
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

class Database {
  constructor() {
    if (Database.instance) {
      return Database.instance;
    }

    const dbPath = path.join(__dirname, "..", "data", "bar.db");
    
    try {
      this.db = new sqlite3.Database(dbPath, (err) => {
        if (err) {
          console.error("Error al conectar con SQLite:", err.message);
        } else {
          console.log("Conectado a SQLite:", dbPath);
          this.initializeTables();
        }
      });

      // Manejar errores de la base de datos
      this.db.on('error', (err) => {
        console.error('Error en la base de datos:', err.message);
      });

      Database.instance = this;
    } catch (error) {
      console.error("Error crítico al inicializar la base de datos:", error);
      throw error;
    }
  }

  initializeTables() {
    // Las tablas ahora se crean desde server.js para mantener la lógica centralizada
    console.log("Base de datos lista para usar");
  }

  get() {
    if (!this.db) {
      throw new Error("Base de datos no inicializada");
    }
    return this.db;
  }

  // Método útil para cerrar la conexión (opcional)
  close() {
    if (this.db) {
      this.db.close((err) => {
        if (err) {
          console.error("Error al cerrar la base de datos:", err.message);
        } else {
          console.log("Conexión a SQLite cerrada");
        }
      });
    }
  }
}

module.exports = new Database();