require('dotenv').config();
const mongoose = require('mongoose');
const Producto = require('./models/Producto');

const productos = [
    { nombre: 'iPhone 15 Pro', descripcion: 'Pantalla 6.1" Super Retina, Chip A17 Pro, Cámara 48MP', precio: 59999, categoria: 'Celulares', stock: 15, imagen: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=500' },
    { nombre: 'Samsung Galaxy S24', descripcion: 'Pantalla AMOLED 6.2", Cámara 50MP, 256GB', precio: 47999, categoria: 'Celulares', stock: 22, imagen: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=500' },
    { nombre: 'MacBook Air M2', descripcion: 'Chip M2, 8GB RAM, 256GB SSD, Pantalla 13.6"', precio: 74999, categoria: 'Computadoras', stock: 8, imagen: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500' },
    { nombre: 'HP Pavilion 15', descripcion: 'Intel Core i5, 8GB RAM, 512GB SSD, 15.6"', precio: 42999, categoria: 'Computadoras', stock: 12, imagen: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=500' },
    { nombre: 'Sony WH-1000XM5', descripcion: 'Cancelación de ruido, 30h batería, Bluetooth', precio: 18999, categoria: 'Accesorios', stock: 18, imagen: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500' },
    { nombre: 'AirPods Pro 2', descripcion: 'Cancelación activa, Estuche MagSafe, USB-C', precio: 12999, categoria: 'Accesorios', stock: 25, imagen: 'https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=500' },
    { nombre: 'iPad Air', descripcion: 'Chip M1, Pantalla 10.9", 64GB, WiFi', precio: 34999, categoria: 'Computadoras', stock: 10, imagen: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=500' },
    { nombre: 'Xiaomi Redmi Note 13', descripcion: 'Cámara 108MP, Pantalla AMOLED, 256GB', precio: 12999, categoria: 'Celulares', stock: 20, imagen: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=500' }
];

async function sembrar() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Conectado a MongoDB');
        await Producto.deleteMany({});
        await Producto.insertMany(productos);
        console.log('✅ 8 productos insertados en NexaTech');
        process.exit(0);
    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}

sembrar();