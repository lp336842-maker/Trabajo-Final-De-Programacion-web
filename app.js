
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const productoRoutes = require('./routes/productoRoutes');

const app = express();

app.use(cors());
app.use(express.json());

// Servir imágenes de productos
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Rutas de productos
app.use('/productos', productoRoutes);

// Ruta de prueba
app.get('/', (req, res) => {
    res.json({
        mensaje: 'API de NexaTech funcionando correctamente'
    });
});

// Conexión con MongoDB
const PORT = process.env.PORT || 3000;

mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log('Conectado a MongoDB');

        app.listen(PORT, () => {
            console.log(`Servidor ejecutándose en puerto ${PORT}`);
        });
    })
    .catch((error) => {
        console.error('Error al conectar con MongoDB:', error.message);
    });
