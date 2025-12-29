const dgram = require('dgram');
const client = dgram.createSocket('udp4');

setInterval(() => {
    const message = JSON.stringify({
        deviceId: "SENSOR_01",
        temp: Math.floor(Math.random() * 40),
        humidity: Math.floor(Math.random() * 100)
    });

    client.send(message, 4000, 'localhost', (err) => {
        if (err) console.log(err);
        else console.log("Data IoT Terkirim...");
    });
}, 2000);