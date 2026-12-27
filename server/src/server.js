import mongoose from 'mongoose'
import app from './app.js'
import connectDB from './config/db.js'

const port = process.env.PORT || 5000

const getSafeErrorDiagnostics = (error) => {
  const diagnostics = {}

  if (
    typeof error?.name === 'string' &&
    /^[A-Za-z][A-Za-z0-9_.-]{0,63}$/.test(error.name)
  ) {
    diagnostics.name = error.name
  }

  if (
    Number.isSafeInteger(error?.code) ||
    (typeof error?.code === 'string' &&
      /^[A-Z][A-Z0-9_]{0,31}$/.test(error.code))
  ) {
    diagnostics.code = error.code
  }

  return diagnostics
}

const startServer = async () => {
  try {
    await connectDB()
  } catch (error) {
    if (error.code === 'MONGODB_URI_MISSING') {
      console.error('MONGODB_URI is missing or empty.')
    } else {
      console.error(
        'Unable to start server because MongoDB connection failed.',
        getSafeErrorDiagnostics(error),
      )
    }

    process.exitCode = 1
    return
  }

  app.listen(port, async (error) => {
    if (error) {
      console.error(
        'Failed to start DevTrack HTTP server.',
        getSafeErrorDiagnostics(error),
      )
      process.exitCode = 1

      try {
        await mongoose.disconnect()
      } catch (disconnectError) {
        console.error(
          'Failed to disconnect MongoDB after HTTP server startup failure.',
          getSafeErrorDiagnostics(disconnectError),
        )
      }

      return
    }

    console.log(`DevTrack server listening on port ${port}`)
  })
}

startServer()
