import "dotenv/config";
import express from "express";
import cors from "cors";
import { MongoClient } from "mongodb";

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors()); // allow the Next.js frontend to call this API
app.use(express.json()); // read JSON data sent in the request body

// Create a MongoClient (code from MongoDB Atlas "Connect" page)
const client = new MongoClient(process.env.MONGO_URI);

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

// Allowed categories
const categories = [
  "Food",
  "Transport",
  "Shopping",
  "Bills",
  "Health",
  "Entertainment",
  "Other",
];

// Check the expense data sent by the form.
// Returns an error message, or null if everything is OK.
function validateExpense(data) {
  if (!data.title || data.title.trim() === "") {
    return "Title is required";
  }
  if (data.title.length > 100) {
    return "Title must be 100 characters or less";
  }
  if (isNaN(data.amount) || Number(data.amount) <= 0) {
    return "Amount must be a number greater than 0";
  }
  if (!categories.includes(data.category)) {
    return "Please choose a valid category";
  }
  if (!data.date || isNaN(new Date(data.date))) {
    return "A valid date is required";
  }
  if (data.note && data.note.length > 200) {
    return "Note must be 200 characters or less";
  }
  return null;
}

// Routes
app.get("/", (req, res) => {
  res.send("Expense Tracker API is running");
});

// CREATE: receive a new expense from the form
app.post("/api/expenses", (req, res) => {
  console.log("Received from form:", req.body);
  res.json({ message: "Data received" });
});

// Connect to MongoDB
connectToMongoDB();

// Start the server
app.listen(port, () => {
  console.log(`Expense tracker listening on port ${port}`);
});
