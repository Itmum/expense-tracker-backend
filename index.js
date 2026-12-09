import "dotenv/config";
import express from "express";
import cors from "cors";
import { MongoClient, ObjectId } from "mongodb";

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Database
const client = new MongoClient(process.env.MONGO_URI);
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

// Returns an error message, or null if the data is valid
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

app.get("/", (req, res) => {
  res.send("Expense Tracker API is running");
});

// READ: list expenses, newest first
// Optional query: ?category=Food&from=2026-12-01&to=2026-12-31
app.get("/api/expenses", async (req, res) => {
  const { category, from, to } = req.query;

  const filter = {};
  if (category) {
    filter.category = category;
  }
  if (from || to) {
    filter.date = {};
  }
  if (from) {
    filter.date.$gte = from;
  }
  if (to) {
    filter.date.$lte = to;
  }

  const expenses = await expensesCollection.find(filter).sort({ date: -1 }).toArray();
  res.json(expenses);
});

// CREATE: add a new expense
app.post("/api/expenses", async (req, res) => {
  console.log("Received from form:", req.body);

  const error = validateExpense(req.body);
  if (error) {
    return res.status(400).json({ message: error });
  }

  // Save only the known fields
  const expense = {
    title: req.body.title.trim(),
    amount: Number(req.body.amount),
    category: req.body.category,
    date: req.body.date, // "YYYY-MM-DD"
    note: req.body.note || "",
    createdAt: new Date(),
  };

  await expensesCollection.insertOne(expense);

  res.json({ message: "Expense added" });
});

// DELETE: remove an expense by id
app.delete("/api/expenses/:id", async (req, res) => {
  const { id } = req.params;
  const result = await expensesCollection.deleteOne({ _id: new ObjectId(id) });
  res.json({ message: "Expense deleted" });
});

// UPDATE: change an expense by id
app.patch("/api/expenses/:id", async (req, res) => {
  const { id } = req.params;
  const updatedData = req.body;
  const result = await expensesCollection.updateOne(
    { _id: new ObjectId(id) },
    { $set: updatedData }
  );
  res.json(result);
});

connectToMongoDB();

app.listen(port, () => {
  console.log(`Expense tracker listening on port ${port}`);
});
