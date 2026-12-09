import "dotenv/config";
import express from "express";
import cors from "cors";
import { MongoClient, ObjectId } from "mongodb";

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

// READ: get expenses, newest date first
// Optional filters: /api/expenses?category=Food&from=2026-12-01&to=2026-12-31
app.get("/api/expenses", async (req, res) => {
  const { category, from, to } = req.query;

  // Build the filter step by step (like a WHERE clause)
  const filter = {};
  if (category) {
    filter.category = category;
  }
  if (from || to) {
    filter.date = {};
  }
  if (from) {
    filter.date.$gte = from; // date >= from
  }
  if (to) {
    filter.date.$lte = to; // date <= to
  }

  const expenses = await expensesCollection.find(filter).sort({ date: -1 }).toArray();
  res.json(expenses);
});

// CREATE: save a new expense from the form
app.post("/api/expenses", async (req, res) => {
  console.log("Received from form:", req.body);

  // 1. Check the data
  const error = validateExpense(req.body);
  if (error) {
    return res.status(400).json({ message: error });
  }

  // 2. Pick only the fields we want to save
  const expense = {
    title: req.body.title.trim(),
    amount: Number(req.body.amount),
    category: req.body.category,
    date: req.body.date, // saved as "YYYY-MM-DD"
    note: req.body.note || "",
    createdAt: new Date(),
  };

  // 3. Save it in MongoDB (like INSERT INTO expenses)
  await expensesCollection.insertOne(expense);

  res.json({ message: "Expense added" });
});

// DELETE: remove one expense by its id
app.delete("/api/expenses/:id", async (req, res) => {
  const { id } = req.params;
  const result = await expensesCollection.deleteOne({ _id: new ObjectId(id) });
  res.json({ message: "Expense deleted" });
});

// UPDATE: change one expense by its id
app.patch("/api/expenses/:id", async (req, res) => {
  const { id } = req.params;
  const updatedData = req.body;
  const result = await expensesCollection.updateOne(
    { _id: new ObjectId(id) },
    { $set: updatedData }
  );
  res.json(result);
});

// Connect to MongoDB
connectToMongoDB();

// Start the server
app.listen(port, () => {
  console.log(`Expense tracker listening on port ${port}`);
});
