const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const logsDir = path.join(__dirname, 'logs');
if (!fs.existsSync(logsDir)) 
{
    fs.mkdirSync(logsDir);
}

app.use((req, res, next) => 
{
    const logEntry = `[${new Date().toISOString()}] ${req.method} ${req.url} - ${req.ip}\n`;
    
    console.log(logEntry.trim());
    
    const logFile = path.join(logsDir, 'requests.log');
    fs.appendFileSync(logFile, logEntry);
    
    next();
});

app.use(express.static(path.join(__dirname, 'public')));

let users = 
[
    {"id": 1, "name": "Rahul", "email": "rahul@example.com"},
    {"id": 2, "name": "Aditi", "email": "aditi@example.com"},
    {"id": 3, "name": "Priya", "email": "priya@example.com"},
    {"id": 4, "name": "Amit", "email": "amit@example.com"}
];

app.get('/', (req, res) => 
{
    res.send('<h1>Welcome to Our App!</h1><p>Explore our routes: <a href="/">Home</a> | <a href="/about">About</a> | <a href="/contact.html">Contact Form</a> | <a href="/api/users">Users API</a> | <a href="/weather/Delhi">Weather API</a></p>');
});

app.get('/about', (req, res) => 
{
    res.send('<h1>About This Project</h1><p>This is a simple Express.js application demonstrating routing and middleware.</p><p><a href="/">Back to Home</a></p>');
});

app.get('/weather/:city', (req, res) => 
{
    const city = req.params.city;
    const cities = 
    {
        'delhi': { temp: '30°C', condition: 'Sunny' },
        'mumbai': { temp: '32°C', condition: 'Humid' },
        'chennai': { temp: '34°C', condition: 'Hot' },
        'bangalore': { temp: '28°C', condition: 'Pleasant' },
        'kolkata': { temp: '31°C', condition: 'Cloudy' }
    };
    
    const cityLower = city.toLowerCase();
    if (cities[cityLower]) 
    {
        res.json
        ({
            city: city.charAt(0).toUpperCase() + city.slice(1),
            temperature: cities[cityLower].temp,
            condition: cities[cityLower].condition,
            timestamp: new Date().toISOString()
        });
    }

    else 
    {
        res.status(404).json
        ({
            error: 'City not found',
            availableCities: Object.keys(cities).map(c => c.charAt(0).toUpperCase() + c.slice(1))
        });
    }
});

app.get('/api/users', (req, res) => 
{
    res.json(users);
});

app.post('/api/users', (req, res) => 
{
    const { name, email } = req.body;
    
    if (!name || !email) 
    {return res.status(400).json({ error: 'Name and email are required' });}
    
    const newUser = 
    {
        id: users.length + 1,
        name: name,
        email: email
    };
    
    users.push(newUser);
    
    res.status(201).json
    ({
        message: 'User added successfully',
        user: newUser,
        totalUsers: users.length
    });
});

app.use((req, res) => 
{
    res.status(404).send('<h1>404 - Page Not Found</h1><p><a href="/">Go back to Home</a></p>');
});

app.listen(PORT, () => 
{
    console.log(`Server running at http://localhost:${PORT}`);
    console.log('\n=== Available Routes ===');
    console.log('GET  /                  - Welcome message');
    console.log('GET  /about             - About page');
    console.log('GET  /contact.html      - Contact form (static file)');
    console.log('GET  /weather/:city     - Weather API (try: /weather/Delhi)');
    console.log('GET  /api/users         - List all users (JSON)');
    console.log('POST /api/users         - Add new user (JSON)');
    console.log('\n=== Example Requests ===');
    console.log('curl -X GET http://localhost:3000/weather/Mumbai');
    console.log('curl -X POST http://localhost:3000/api/users -H "Content-Type: application/json" -d \'{"name":"John","email":"john@example.com"}\'');
    console.log('\nRequest logs are saved to: logs/requests.log');
});