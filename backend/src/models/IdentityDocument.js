
import mongoose from "mongoose";

const identityDocumentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    documentType: {
      type: String,
      enum: ["aadhaar", "pan", "passport", "other"],
      required: true,
    },

    // Never store the full Aadhaar or PAN number.
    maskedNumber: {
      type: String,
      trim: true,
      default: "",
    },

    // Private Cloudinary asset reference, never a public URL.
    publicId: {
      type: String,
      required: true,
    },

    resourceType: {
      type: String,
      enum: ["image", "raw"],
      required: true,
    },

    format: {
      type: String,
      default: "",
    },

    verificationStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },

    rejectionReason: {
      type: String,
      trim: true,
      default: "",
    },

    reviewedAt: {
      type: Date,
      default: null,
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);

const IdentityDocument =
  mongoose.models.IdentityDocument ||
  mongoose.model("IdentityDocument", identityDocumentSchema);

export default IdentityDocument;
