const express = require('express');
const app = express();
const PORT = 3000;

app.use(express.json());

// Serve frontend files
app.use(express.static('public'));    // public is now accessable;

app.get('/', (req, res) => {
  res.send('🏏 Welcome to the Cricket Score App Backend!');
});

app.listen(PORT, () => {
  console.log(` Server is running on http://localhost:${PORT}`);
});
