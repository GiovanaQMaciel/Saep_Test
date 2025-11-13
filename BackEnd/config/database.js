const mysql = require("mysql2");

const connection = mysql.createConnection({
    host:"localhost",
    user:"root",
    password:"desenvolvimento",
    database:"saep_db",
});

connection.connect(err => {
  if (err) {
    console.error('Erro ao conectar:', err.message);
    return;
  }
  console.log('Conectado ao banco de dados');
 
});

module.exports = connection;

