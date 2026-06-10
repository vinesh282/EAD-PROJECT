import mongoose from "mongoose";

const incomeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: 0,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: ["Salary", "Freelance", "Investment", "Business", "Other"],
    },
    date: {
      type: Date,
      required: [true, "Date is required"],
    },
    currency: {
      type: String,
      default: "PKR",
    },
  },
  { timestamps: true }
);

const Income = mongoose.model("Income", incomeSchema);
export default Income;
