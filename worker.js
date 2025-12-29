const { parentPort, workerData } = require('worker_threads');

// Simulasi pengolahan data sensor (misal: konversi unit atau filter)
const processData = (raw) => {
    const data = JSON.parse(raw);
    return {
        ...data,
        timestamp: new Date().toLocaleTimeString(),
        status: data.temp > 30 ? "WARNING" : "NORMAL"
    };
};

parentPort.postMessage(processData(workerData));