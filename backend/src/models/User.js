import mongoose from "mongoose";

// User schema stores account credentials and password-reset information.
// Passwords are never stored as plain text.

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, "Email is required."],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: [254, "Email is too long."],
    },

    // Store the bcrypt hash, never the original password
    // select: false prevents this field from appearing in normal queries.
    passwordHash: {
      type: String,
      required: [true, "Password hash is required."],
      select: false,
    },

    // Store only a hash of the password-reset token.
    /// The actual token will be sent to the user's email.

    passwordResetTokenHash: {
      type: String,
      select: false,
    },

    // The reset token expires after a limited period.
    passwordResetExpires: {
      type: Date,
      select: false,
    },

    // Increment this after password reset to invalidate
    // JWTs issued before the password change.
    tokenVersion: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

// Mongoose creates a unique index for email.
// Duplicate email registration will be rejected by MongoDB.

const User = mongoose.model("User", userSchema);

export default User;
