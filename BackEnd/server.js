const express = require("express");
const session = require("express-session");
const path = require("path");
const authRoutes = require("./Routes/auth");
const disciplinaRoutes = require("./Routes/disciplina");
const lancamentoRoutes = require("./Routes/lancamento");

const app = express();
const PORT = 3000;

// Middlewares na ordem correta
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configuração da sessão ANTES das rotas
app.use(
    session({
        secret: "chave-secreta-saep-2025",
        resave: false,
        saveUninitialized: false,
        cookie: { 
            maxAge: 3600000,  // 1 hora
            httpOnly: true,
            secure: false,     // false para HTTP local
            sameSite: 'lax'
        }
    })
);

// Middleware de log para debug (REMOVER EM PRODUÇÃO)
app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    console.log('Sessão:', req.session);
    next();
});

// Servir arquivos estáticos
app.use(express.static(path.join(__dirname, "../FrontEnd")));

// Rotas da API
app.use("/api/auth", authRoutes);
app.use("/api/disciplina", disciplinaRoutes);
 app.use("/api/lancamento", lancamentoRoutes);

// Rota raiz
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "../FrontEnd/login.html"));
});

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
    console.log(`http://localhost:${PORT}`);
});