import { readFile } from 'node:fs/promises';
import { MongoClient } from 'mongodb';

const client = new MongoClient(process.env.MONGODB_URI);
export const db = client.db(); // database name comes from the URI

// Creates indexes and adds the products (safe to run on every start)
export async function initDb() {
    await client.connect();
    await db.collection('users').createIndex({ email: 1 }, { unique: true });
    await db.collection('products').createIndex({ id: 1 }, { unique: true });
    const products = JSON.parse(await readFile(new URL('./seed.json', import.meta.url), 'utf8'));
    await db.collection('products').bulkWrite(products.map(p => ({
        updateOne: { filter: { id: p.id }, update: { $setOnInsert: p }, upsert: true }
    })));
}
