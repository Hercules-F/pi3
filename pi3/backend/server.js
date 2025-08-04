const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const path = require('path');

// 1. Importa o objeto 'db' já inicializado e associado de models/index.js
const db = require('./models/index.js'); 
const globalErrorHandler = require('./middlewares/errorHandler.js');
const AppError = require('./utils/AppError.js');

// Importa suas rotas
// const authRoutes = require('./routes/authRoutes.js');
// const categoryRoutes = require('./routes/categoryRoutes.js');
// const productRoutes = require('./routes/productRoutes.js');
// const orderRoutes = require('./routes/orderRoutes.js');
// const userRoutes = require('./routes/userRoutes.js');
// const reviewRoutes = require('./routes/reviewRoutes.js');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Configuração dos Middlewares
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Rota de teste
app.get('/', (req, res) => {
    res.send('API do Marketplace de Comércio Local está rodando!');
});

// Configuração das Rotas da API
// Verifique se os caminhos aqui estão corretos e não contêm erros de sintaxe
// app.use('/api/auth', authRoutes);
// app.use('/api/categories', categoryRoutes);
// app.use('/api/products', productRoutes);
// app.use('/api/orders', orderRoutes);
// app.use('/api/users', userRoutes);
// app.use('/api/reviews', reviewRoutes); // Montando as rotas de review

// Tratamento para rotas não encontradas
app.all('*', (req, res, next) => {
    next(new AppError(`Não foi possível encontrar ${req.originalUrl} neste servidor!`, 404));
});

// Middleware global de tratamento de erros
app.use(globalErrorHandler);

// Função para iniciar o servidor
const startServer = async () => {
    try {
        await db.sequelize.authenticate();
        console.log('Conexão com o MySQL estabelecida com sucesso!');

        await db.sequelize.sync({ force: false, alter: true });
        console.log('Todos os modelos foram sincronizados com sucesso com o banco de dados.');

        app.listen(PORT, () => {
            console.log(`Servidor rodando na porta ${PORT}`);
            console.log(`Acesse: http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Falha ao iniciar o servidor:', error);
        process.exit(1);
    }
};

startServer();