import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors()); // allow the Next.js frontend to call this API
app.use(express.json()); // read JSON data sent in the request body

app.get("/", (req, res) => {
  res.send("Expense Tracker API is running");
});

// Connect to MongoDB (pattern from the Mongoose docs)
main().catch((err) => console.log(err));

async function main() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("MongoDB connected");
}

// Start the server (pattern from the Express docs)
app.listen(port, () => {
  console.log(`Expense tracker listening on port ${port}`);
});
