import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config({ path: './server/.env' });

if (!process.env.MONGODB_URI) {
  throw new Error('MONGODB_URI is required to remove database static UI content.');
}

try {
  await mongoose.connect(process.env.MONGODB_URI);
  const targets = ['slides', 'heroSections', 'features', 'company'];
  const existing = new Set(
    (await mongoose.connection.db.listCollections({}, { nameOnly: true }).toArray())
      .map(({ name }) => name)
  );
  const dropped = [];
  for (const name of targets) {
    if (existing.has(name)) {
      await mongoose.connection.db.dropCollection(name);
      dropped.push(name);
    }
  }
  console.log(`Dropped legacy collections: ${dropped.join(', ') || 'none found'}.`);
} catch (error) {
  console.error('Static content cleanup failed:', error);
  process.exitCode = 1;
} finally {
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
}
