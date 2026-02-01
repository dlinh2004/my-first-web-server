const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Serve static files
app.use(express.static('public'));

// API endpoint
app.get('/api/info', (req, res) => {
    res.json({
        message: 'Chào mừng đến với Cloud!',
        server: 'AWS EC2',
        time: new Date().toLocaleString('vi-VN')
    });
});

// Main route
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Server đang chạy tại http://localhost:${PORT}`);
    console.log(`📅 Thời gian khởi động: ${new Date().toLocaleString('vi-VN')}`);
});
