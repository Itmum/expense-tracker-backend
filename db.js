import { MongoClient, ServerApiVersion } from "mongodb";

// Create a MongoClient (code from MongoDB Atlas "Connect" page)
const client = new MongoClient(process.env.MONGO_URI, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

export async function connectToMongoDB() {
  try {
    await client.connect();
    console.log("You successfully connected to MongoDB!");
    return client;
  } catch (err) {
    console.dir(err);
  }
}

// Our database and collection (like a MySQL database and table)
const db = client.db("expense_tracker");
export const expensesCollection = db.collection("expenses");
