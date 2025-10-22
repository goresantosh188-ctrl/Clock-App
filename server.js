const express = require('express');
const fs = require('fs');
const app = express();
const port = 3000;

app.use(express.static('public')); // serve static files from the 'public' directory
app.use(express.json());

app.get('/', (req, res) => {
  res.sendFile(__dirname + '/index.html'); // serve your HTML file
});

app.get('/timers', (req, res) => {
  try {
    const timers = JSON.parse(fs.readFileSync('public\\timers.json', 'utf8'));
    res.json(timers);
  } catch (error) {
    console.error(error);
    res.status(500).send({ error: 'Failed to read timers' });
  }
});

app.post('/timers', (req, res) => {
    try {
        const timers = JSON.parse(fs.readFileSync('public\\timers.json', 'utf8'));
        timers.push(req.body);
        fs.writeFileSync('public\\timers.json', JSON.stringify(timers, null, 2));
        res.send(timers);
      } 
    catch (error) {
        console.error(error);
    } 
});
  
app.delete('/timers', (req, res) => {
    try {
        const timers = JSON.parse(fs.readFileSync('public\\timers.json', 'utf8'));
        timers.splice(timers.findIndex(timer => 
                            timer.name === req.body.name && 
                            timer.id === req.body.id && 
                            timer.time === req.body.time && 
                            timer.long === req.body.long)
                            , 1);
        fs.writeFileSync('public\\timers.json', JSON.stringify(timers, null, 2));
        res.send(timers);
    } 
    catch (error) {
        console.error(error);
    }
})

app.listen(port, () => {
  console.log(`Server started on port ${port}`);
});
