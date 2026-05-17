require('dotenv').config()
const mongoose = require('mongoose')
const User = require('../models/User')
const Book = require('../models/Book')
const { Category } = require('../models/index')

const connectDB = require('../config/db')

const CATEGORIES = [
  { name: 'Fiction', slug: 'fiction', color: '#6366f1', icon: '📖', description: 'Novels and short stories', order: 1 },
  { name: 'Non-Fiction', slug: 'non-fiction', color: '#06b6d4', icon: '📚', description: 'Real events and facts', order: 2 },
  { name: 'Science', slug: 'science', color: '#10b981', icon: '🔬', description: 'Scientific works', order: 3 },
  { name: 'Technology', slug: 'technology', color: '#3b82f6', icon: '💻', description: 'Tech and programming', order: 4 },
  { name: 'History', slug: 'history', color: '#f59e0b', icon: '🏛️', description: 'Historical accounts', order: 5 },
  { name: 'Biography', slug: 'biography', color: '#8b5cf6', icon: '👤', description: 'Life stories', order: 6 },
  { name: 'Fantasy', slug: 'fantasy', color: '#ec4899', icon: '🧙', description: 'Magic and adventure', order: 7 },
  { name: 'Mystery', slug: 'mystery', color: '#ef4444', icon: '🔍', description: 'Thrillers and crime', order: 8 },
  { name: 'Self-Help', slug: 'self-help', color: '#f97316', icon: '🌟', description: 'Personal development', order: 9 },
  { name: 'Romance', slug: 'romance', color: '#e879f9', icon: '💕', description: 'Love stories', order: 10 },
  { name: 'Poetry', slug: 'poetry', color: '#a3e635', icon: '✍️', description: 'Poems and verse', order: 11 },
  { name: 'Business', slug: 'business', color: '#38bdf8', icon: '💼', description: 'Business and economics', order: 12 },
]

const seedCategories = async () => {
  await Category.deleteMany({})
  const cats = await Category.insertMany(CATEGORIES)
  console.log(`✅ Seeded ${cats.length} categories`)
  return cats
}

const seedAdmin = async () => {
  await User.deleteOne({ email: 'admin@bookorbit.app' })
  const admin = await User.create({
    name: 'Admin',
    email: 'admin@bookorbit.app',
    password: 'Admin@123456',
    role: 'admin',
    isActive: true,
  })
  console.log(`✅ Admin created: admin@bookorbit.app / Admin@123456`)
  return admin
}

const run = async () => {
  await connectDB()
  await seedCategories()
  await seedAdmin()
  console.log('\n🚀 Database seeded successfully!')
  process.exit(0)
}

run().catch(err => { console.error(err); process.exit(1) })
