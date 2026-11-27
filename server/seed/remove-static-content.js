import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config({ path: './server/.env' });

if (!process.env.MONGODB_URI) {
  throw new Error('MONGODB_URI is required to remove database static UI content.');
}

try {
  await mongoose.connect(process.env.MONGODB_URI);
  const [slides, heroSections, features, company] = await Promise.all([
    mongoose.connection.collection('slides').deleteMany({}),
    mongoose.connection.collection('heroSections').deleteMany({}),
    mongoose.connection.collection('features').deleteMany({}),
    mongoose.connection.collection('company').deleteMany({}),
  ]);
  console.log(
    `Removed ${slides.deletedCount} slides, ${heroSections.deletedCount} hero sections, ${features.deletedCount} features, and ${company.deletedCount} company records.`
  );
} catch (error) {
  console.error('Static content cleanup failed:', error);
  process.exitCode = 1;
} finally {
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
}
