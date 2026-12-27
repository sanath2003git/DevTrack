import mongoose from 'mongoose'

const connectDB = async () => {
  const uri = process.env.MONGODB_URI

  if (typeof uri !== 'string' || uri.trim().length === 0) {
    const error = new Error('MONGODB_URI is missing or empty.')
    error.name = 'MongoDBConfigurationError'
    error.code = 'MONGODB_URI_MISSING'
    throw error
  }

  await mongoose.connect(uri)
  console.log('MongoDB connected successfully.')
}

export default connectDB
