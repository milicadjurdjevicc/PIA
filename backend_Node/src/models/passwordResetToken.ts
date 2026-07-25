import mongoose from "mongoose";

const Schema = mongoose.Schema;

const PasswordResetToken = new Schema({
  username: { type: String, required: true },
  tokenHash: { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true, expires: 0 }
});

export default mongoose.model(
  "PasswordResetTokenModel",
  PasswordResetToken,
  "password_reset_tokens"
);
