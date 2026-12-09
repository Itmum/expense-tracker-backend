import "dotenv/config";
import express from "express";
import cors from "cors";
import { MongoClient, ServerApiVersion } from "mongodb";

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors()); // allow the Next.js frontend to call this API
app.use(express.json()); // read JSON data sent in the request body

// Create a MongoClient (code from MongoDB Atlas "Connect" page)
const client = new MongoClient(process.env.MONGO_URI, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

// Our database and collection (like a MySQL database and table)
const db = client.db("expense_tracker");
const expensesCollection = db.collection("expenses");

async function connectToMongoDB() {
  try {
    await client.connect();
    console.log("You successfully connected to MongoDB!");
  } catch (err) {
    console.dir(err);
  }
}

// Routes
app.get("/", (req, res) => {
  res.send("Expense Tracker API is running");
});

// Connect to MongoDB
connectToMongoDB();

// Start the server
app.listen(port, () => {
  console.log(`Expense tracker listening on port ${port}`);
});
