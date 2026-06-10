import mongoose from "mongoose";

const aiInsightSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      enum: ["spending", "budget", "savings"],
      default: "spending",
    },
    data: {
      type: mongoose.Schema.Types.Mixed,
    },
    rawPrompt: {
      type: String,
    },
    generatedAt: {
      type: Date,
      default: Date.now,
    },
    month: {
      type: Number,
    },
    year: {
      type: Number,
    },
  },
  { timestamps: true }
);

const AiInsight = mongoose.model("AiInsight", aiInsightSchema);
export default AiInsight;
