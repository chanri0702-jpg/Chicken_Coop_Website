require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');

const app = express();
const PORT = process.env.PORT || 3000;
// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

db.connect((err) => {
    if (err) {
        console.error('Error connecting to the database:', err);
        return;
    }
    console.log('Connected to the database');
});

/* Chicken queries */

function detectMimeType(buffer) {
    if (buffer[0] === 0xFF && buffer[1] === 0xD8) return 'image/jpeg';
    if (buffer[0] === 0x89 && buffer[1] === 0x50) return 'image/png';
    if (buffer[0] === 0x52 && buffer[1] === 0x49) return 'image/webp';
    return 'image/jpeg';
}

app.get('/api/chickenSelect', (req, res) => {
    const query = 'SELECT * FROM chickens';

    db.query(query, (err, results) => {
        if(err) {
            console.log("Query error:", err);
            return res.status(500).json({ error: 'Database query error' });
        }
        const formatted = results.map(chicken =>({
            ...chicken,
            imageData: chicken.imageData
            ? `data:${detectMimeType(chicken.imageData)};base64,${chicken.imageData.toString('base64')}`
            : null
        }))
        res.json(formatted);
    });
});

app.put('/api/updateChicken', (req, res) => {
    const {rfid,chickenName,gender,dob,species,weightKg,imageData,notes} = req.body;

    let imageBuffer = null;
    if (imageData) {
        const base64String = imageData.replace(/^data:image\/\w+;base64,/, '');
        imageBuffer = Buffer.from(base64String, 'base64');
    }

    const query = 'UPDATE chickens SET chickenName = ?, gender = ?, dateOfBirth = ?, species = ?, weightKg = ?, imageData = ?, notes = ? WHERE rfid = ?';
    db.query(query, [chickenName, gender, dob, species, weightKg, imageBuffer, notes, rfid], (err, results) => {
        if(err){
            console.log("Query error:", err);
            return res.status(500).json({ error: 'Database query error' });
        }
        res.json({ message: 'Chicken updated successfully' });
    })
});

app.delete('/api/deleteChicken', (req, res) => {
    const { rfid } = req.body;
    const query = 'DELETE FROM chickens WHERE rfid = ?';
    db.query(query, [rfid], (err, results) => {
        if(err){
            console.log("Query error:", err);
            return res.status(500).json({ error: 'Database query error' });
        }
        res.json({ message: 'Chicken deleted successfully' });
    });
});

app.get('/api/getChickenNames', (req, res) => {
    const query = 'SELECT rfid, chickenName FROM chickens';
    db.query(query, (err, results) => {
        if(err){
            console.log("Query error:", err);
            return res.status(500).json({ error: 'Database query error' });
        }
        res.json(results);
    });
});
app.post('/api/addChickenEgg', (req, res) => {
    const {rfid, recordedAt, eggCount} = req.body;
    const formattedDate = recordedAt.replace("T", " ") + ":00";
    const query = 'INSERT INTO chickeneggs (rfid, recordedAt, eggCount) VALUES (?, ?, ?)';
    db.query(query, [rfid, formattedDate, eggCount], (err, results) => {
        if(err){
            console.log("Query error:", err);
            return res.status(500).json({ error: 'Database query error' });
        }
        res.json({ message: 'Egg log added successfully' });
    })
});
app.post('/api/addChicken', (req, res) => {
    const {rfid,coopId,chickenName,gender,dob,species,weightKg,imageData,regDate,notes} = req.body;

    let imageBuffer = null;
    if (imageData) {
        const base64String = imageData.replace(/^data:image\/\w+;base64,/, '');
        imageBuffer = Buffer.from(base64String, 'base64');
    }

    const query = 'INSERT INTO chickens (rfid, coopId, chickenName, gender, dateOfBirth, species, weightKg, imageData, registerDate, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)';
    db.query(query, [rfid, coopId, chickenName, gender, dob, species, weightKg, imageBuffer, regDate, notes], (err, results) => {
        if(err){
            console.log("Query error:", err);
            return res.status(500).json({ error: 'Database query error' });
        }
        res.json({ message: 'Chicken added successfully' });
    })
}); 
app.get('/api/getCoopIDs', (req, res) => {
    const query = 'SELECT coopId FROM coops ORDER BY coopId ASC';
    db.query(query, (err, results) => {
        if(err){
            console.log("Query error:", err);
            return res.status(500).json({ error: 'Database query error' });
        }
        res.json(results);
    });
});

/* Dashboard queries */

app.get("/api/dashboard", (req, res) => {

    const queries = {
        chickens: "SELECT COUNT(*) AS total FROM chickens",
        eggs: "SELECT SUM(eggCount) AS total FROM chickenEggs",
        predators: "SELECT COUNT(*) AS total FROM predatorLog",
        movement: "SELECT COUNT(*) AS total FROM coopActivityLogs WHERE eventType='movement'"
    };

    Promise.all([
        new Promise((resolve, reject) => {
            db.query(queries.chickens, (err, result) => {
                if (err) reject(err);
                else resolve(result[0].total);
            });
        }),
        new Promise((resolve, reject) => {
            db.query(queries.eggs, (err, result) => {
                if (err) reject(err);
                else resolve(Number(result[0].total) || 0);
            });
        }),
        new Promise((resolve, reject) => {
            db.query(queries.predators, (err, result) => {
                if (err) reject(err);
                else resolve(result[0].total);
            });
        }),
        new Promise((resolve, reject) => {
            db.query(queries.movement, (err, result) => {
                if (err) reject(err);
                else resolve(result[0].total);
            });
        })
    ])
    .then(([chickens, eggs, predators, movement]) => {
        res.json({
            chickens,
            weeklyEggs: eggs,
            predatorIncidents: predators,
            movement
        });
    })
    .catch(err => res.status(500).json(err));
});



app.get("/api/eggs", (req, res) => {
    const query = `
        SELECT DATE(recordedAt) AS date, SUM(eggCount) AS eggs
        FROM chickenEggs
        GROUP BY DATE(recordedAt)
        ORDER BY date ASC
    `;

    db.query(query, (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);


        });
});

app.get("/api/predators", (req, res) => {
    const query = `
        SELECT DATE(timeOfDetection) as date, COUNT(*) as count
        FROM predatorLog
        GROUP BY DATE(timeOfDetection)
        ORDER BY date ASC
    `;

    db.query(query, (err, result) => {
        if (err) return res.status(500).json(err);
        res.json(result);
    });
});


app.get("/api/movement", (req, res) => {
    const query = `
        SELECT DATE(takenAt) as date, COUNT(*) as count
        FROM coopActivityLogs
        WHERE eventType='movement'
        GROUP BY DATE(takenAt)
        ORDER BY date ASC
    `;

    db.query(query, (err, result) => {
        if (err) return res.status(500).json(err);
        res.json(result);
    });
});

/* Coop queries */

app.get('/api/coopSelect', (req, res) => {
    const query = 'SELECT * FROM coops';

    db.query(query, (err, results) => {
        if(err) {
            console.log("Query error;", err);
            return res.status(500).json({ error: 'Database query error' });
        }

        res.json(results);
    });
});

app.put('/api/updateDoorTimes', (req, res) => {
    const { openTime, closeTime, coopId } = req.body;
    const query = 'UPDATE coops SET doorOpen = ?, doorClose = ? WHERE coopId = ?';

    db.query(query, [openTime, closeTime, coopId], (err, results) => {
        if (err) {
            console.error('Error updating door times:', err);
            return res.status(500).json({ error: 'Database update error' });
        }
        res.json({ message: 'Door times updated successfully' });
    });
});

app.delete("/api/clear", (req, res) => {
    db.query("DELETE FROM eggs");
    db.query("DELETE FROM predators");
    db.query("DELETE FROM movement");
        res.json({ message: "All data cleared" });
});

app.put('/api/updateCleaningTimes', (req, res) => {
    const { reminderDate, reminderPeriod, coopId } = req.body;
    const query = 'UPDATE coops SET reminderDate = ?, reminderPeriod = ? WHERE coopId = ?';

    db.query(query, [reminderDate, reminderPeriod, coopId], (err, results) => {
        if (err) {
            console.error('Error updating cleaning times:', err);
            return res.status(500).json({ error: 'Database update error' });
        }
        res.json({ message: 'Cleaning times updated successfully' });
    });
});

app.post('/api/addCoop', (req, res) => {
    const { name, doorOpen, doorClose, reminderDate, reminderPeriod } = req.body;
    const query = 'INSERT INTO coops (name, doorOpen, doorClose, reminderDate, reminderPeriod) VALUES (?, ?, ?, ?, ?)';
    db.query(query, [name, doorOpen, doorClose, reminderDate, reminderPeriod], (err, results) => {
        if (err) {
            console.error('Error adding coop:', err);
            return res.status(500).json({ error: 'Database insert error' });
        }
        res.json({ message: 'Coop added successfully', coopId: results.insertId });
    });
});




app.post('/api/addCleaningLog', (req, res) => {
    const { coopId, lastCleaned, nextCleanDue, weightKg, notes } = req.body;
    console.log("Inserting values:", [coopId, lastCleaned, nextCleanDue, weightKg, notes]); // add this
    const query = 'INSERT INTO coopCleaningLogs (coopId, lastCleaned, nextCleanDue, weightKg, notes) VALUES (?, ?, ?, ?, ?)';
console.log("Inserting values:", [coopId, lastCleaned, nextCleanDue, weightKg, notes]);
    db.query(query, [coopId, lastCleaned, nextCleanDue, weightKg, notes], (err, results) => {
        if (err) {
            console.error('Error adding cleaning log:', err);
            return res.status(500).json({ error: 'Database insert error' });
        }
        res.json({ message: 'Cleaning log added successfully' });
    });
    console.log("Inserting values:", [coopId, lastCleaned, nextCleanDue, weightKg, notes]);
});



app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});