const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const articleRoutes = require('./routes/articleRoutes');

dotenv.config(); // ✅ load .env BEFORE using process.env

const app = express();
app.use(express.json());
app.use('/api', articleRoutes);
console.log("Loaded article routes");

app.use('/api', require('./routes/userRoutes'));
app.use('/api', require('./routes/categoryRoutes'));
app.use('/api', require('./routes/sourceRoutes'));
app.use('/api', require('./routes/bookmarkRoutes'));
app.use('/api',require('./routes/commentRoutes'));



console.log("Loaded article routes");

// 🔍 Debug line
console.log("MONGO_URI is:", process.env.MONGO_URI);

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected successfully"))
  .catch((err) => console.log("❌ mongoDB connection error", err));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
