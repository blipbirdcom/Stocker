const express = require('express');
const dotenv = require('dotenv');
const tweetsRouter = require('./routes/tweets');

dotenv.config();
const app = express();

app.use(express.json());
app.use('/api/tweets', tweetsRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
