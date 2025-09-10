// backend/models/memberModel.js
import mongoose from "mongoose";

const memberSchema = new mongoose.Schema({
  name: { type: String, required: true },
});

memberSchema.post("findOneAndDelete", async function (doc) {
  if (!doc) return;
  const { default: Item } = await import("../models/itemModel.js");
  await Item.deleteMany({ name: doc.name });
});

const Member = mongoose.model("Member", memberSchema);
export default Member;
