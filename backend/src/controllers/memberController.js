import Item from "../models/itemModel.js";
import Member from "../models/memberModel.js";

export const createMember = async (req, res) => {
  // TODO 4: Implement createMember function
  try {
    const newMember = new Member(req.body);
    await newMember.save();
    res.status(200).json({ message: "Member created" });
  } catch (err) {
    if (err.name === "ValidationError") {
      res.status(400).json({ error: "Bad Request" });
    } else {
      res.status(500).json({ error: "Internal server error." });
    }
  }
};

export const getMembers = async (req, res) => {
  // TODO 4: Implement getMembers function
  try {
    const members = await Member.find();
    res.status(200).json(members);
  } catch {
    res.status(500).json({ error: "Internal server error." });
  }
};

export const deleteMember = async (req, res) => {
  // TODO 4: Implement deleteMember function
  try {
    // ลบสมาชิกออกจาก DB ก่อน
    const deletedMember = await Member.findByIdAndDelete(req.params.id);
    if (!deletedMember) {
      return res.status(404).json({ error: "Member not found" });
    }

    await Item.deleteMany({ name: deletedMember.name });

    res.status(200).json({ message: "Deleted member and related items" });
  } catch (err) {
    if (err.name === "CastError") {
      res.status(400).json({ error: "Invalid ID format" });
    } else {
      res.status(500).json({ error: "Internal server error." });
    }
  }
};
