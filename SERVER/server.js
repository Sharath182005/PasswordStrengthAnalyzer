const express = require("express");
const cors = require("cors");
require("./config/database");
require("dotenv").config();

const app = express();

const passwordRoutes = require("./routes/passwordRoutes");

app.use(cors());
app.use(express.json());

app.use("/api/password", passwordRoutes);

app.get("/", (req, res) => {
  res.send("Backend Running");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on ${PORT}`);
});