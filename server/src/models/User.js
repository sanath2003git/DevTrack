import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required.'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required.'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Email must be a valid email address.'],
    },
    password: {
      type: String,
      required: [true, 'Password is required.'],
      select: false,
    },
    authVersion: {
      type: Number,
      default: 0,
      select: false,
    },
  },
  { timestamps: true },
)

userSchema.set('toJSON', {
  transform(_document, returnedUser) {
    delete returnedUser.password
    delete returnedUser.authVersion
    return returnedUser
  },
})

const User = mongoose.models.User || mongoose.model('User', userSchema)

export default User
