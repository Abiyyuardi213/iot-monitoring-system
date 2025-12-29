const dgram = require('dgram'); // Untuk UDP
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const { Worker } = require('worker_threads');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// --- 1. MIDDLEWARE JWT UNTUK WEBSOCKET ---
io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (token) {
        jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
            if (err) return next(new Error('Authentication error'));
            socket.decoded = decoded;
            next();
        });
    } else {
        next(new Error('Authentication error'));
    }
});

// --- 2. WORKER THREAD (Untuk simulasi pemrosesan berat) ---
function runDataProcessor(data) {
    return new Promise((resolve) => {
        const worker = new Worker('./worker.js', { workerData: data });
        worker.on('message', resolve);
    });
}

// --- 3. SOCKET UDP (Menerima data dari IoT) ---
const udpServer = dgram.createSocket('udp4');

udpServer.on('message', async (msg, rinfo) => {
    const rawData = msg.toString();
    console.log(`[UDP] Terdeteksi data dari IoT: ${rawData}`);

    // Gunakan Worker Thread untuk memproses data (Materi 4)
    const processedData = await runDataProcessor(rawData);

    // Kirim data ke Dashboard via WebSocket (Materi 2)
    io.emit('sensorUpdate', processedData);
});

// --- 4. JALANKAN SERVER ---
const HTTP_PORT = process.env.PORT_HTTP;
const UDP_PORT = process.env.PORT_UDP;

server.listen(HTTP_PORT, () => {
    console.log(`[HTTP] Dashboard ready at http://localhost:${HTTP_PORT}`);
});

udpServer.bind(UDP_PORT, () => {
    console.log(`[UDP] IoT Listener ready on port ${UDP_PORT}`);
});