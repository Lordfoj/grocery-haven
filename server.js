// server.js
const http = require('http');
const fs = require('fs').promises;
const path = require('path');

const PORT = 3000;
const DATA_DIR = path.join(__dirname, 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

// Ensure data directory and users.json exist
async function initializeDataFile() {
    try {
        await fs.mkdir(DATA_DIR, { recursive: true });
        try {
            await fs.access(USERS_FILE);
        } catch {
            await fs.writeFile(USERS_FILE, JSON.stringify([]));
        }
    } catch (err) {
        console.error('Error initializing data file:', err);
    }
}

// Read users
async function readUsers() {
    try {
        const data = await fs.readFile(USERS_FILE, 'utf8');
        return JSON.parse(data);
    } catch (err) {
        console.error('Error reading users:', err);
        return [];
    }
}

// Write users
async function writeUsers(users) {
    try {
        await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2));
    } catch (err) {
        console.error('Error writing users:', err);
    }
}

// Create server
const server = http.createServer(async (req, res) => {
    // Serve static files (signup.html, login.html)
    if (req.method === 'GET') {
        let filePath = path.join(__dirname, req.url === '/' ? 'signup.html' : req.url);
        try {
            const data = await fs.readFile(filePath);
            res.writeHead(200, { 'Content-Type': 'text/html' });
            res.end(data);
        } catch {
            res.writeHead(404);
            res.end('File not found');
        }
    }
    // Handle signup and Google Sign-In data
    else if (req.method === 'POST' && (req.url === '/signup' || req.url === '/google-signin')) {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', async () => {
            try {
                const users = await readUsers();
                const userData = JSON.parse(body);
                userData.createdAt = new Date().toISOString();
                users.push(userData);
                await writeUsers(users);
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ message: 'User data saved' }));
            } catch (err) {
                res.writeHead(500);
                res.end('Server error');
            }
        });
    } else {
        res.writeHead(404);
        res.end('Not found');
    }
});

// Start server
initializeDataFile().then(() => {
    server.listen(PORT, () => {
        console.log(`Server running at http://localhost:${PORT}`);
    });
});