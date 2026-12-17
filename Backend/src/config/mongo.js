import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGO_URL);

await client.connect();

export const db = client.db("matchy");
export const notifications = db.collection("notifications");
export const favoris = db.collection("favoris");
export const likes = db.collection("likes");