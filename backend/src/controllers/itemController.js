import Item from "../models/itemModel.js";
import Member from "../models/memberModel.js";

export const createItem = async (req, res) => {
  try {
    const exists = await Member.exists({ name: req.body.name });
    if (!exists) {
      return res.status(400).json({ error: "Member not found" });
    }
    const newItem = new Item(req.body);
    await newItem.save();
    res.status(200).json({ message: "OK" });
  } catch (err) {
    if (err.name === "ValidationError") {
      res.status(400).json({ error: "Bad Request" });
    } else {
      res.status(500).json({ error: "Internal server error." });
    }
  }
};

export const getItems = async (req, res) => {
  try {
    const members = await Member.find().select("name -_id");
    const names = members.map(m => m.name);
    const items = await Item.find({ name: { $in: names } }); // คืนเฉพาะที่มีเจ้าของจริง
    res.status(200).json(items);
  } catch {
    res.status(500).json({ error: "Internal server error." });
  }
};

export const deleteItem = async (req, res) => {
  try {
    const deletedItem = await Item.findByIdAndDelete(req.params.id);
    if (!deletedItem) {
      return res.status(404).json({ error: "Item not found" });
    }
    res.status(200).json({ message: "Deleted successfully" });
  } catch (err) {
    if (err.name === "CastError") {
      res.status(400).json({ error: "Invalid ID format" });
    } else {
      res.status(500).json({ error: "Internal server error" });
    }
  }
};

export const deleteOrphanItems = async (req, res) => {
  try {
    const members = await Member.find().select("name -_id");
    const names = members.map(m => m.name);
    const result = await Item.deleteMany({ name: { $nin: names } });
    res.status(200).json({ message: "Orphan items removed", deletedCount: result.deletedCount });
  } catch (err) {
    res.status(500).json({ error: "Internal server error." });
  }
};

export const filterItems = async (req, res) => {
  try {
    let { name, lowerPrice, upperPrice } = req.body;

    const query = {};

    if (name && name !== "ทั้งหมด") {
      query.name = name;
    }

    const hasLower = lowerPrice !== "" && lowerPrice != null;
    const hasUpper = upperPrice !== "" && upperPrice != null;

    if (hasLower || hasUpper) {
      const lo = hasLower ? Number(lowerPrice) : 0;
      const hi = hasUpper ? Number(upperPrice) : 1_000_000_000;

      if (Number.isNaN(lo) || Number.isNaN(hi)) {
        return res.status(400).json({ error: "Bad Request: price must be a number" });
      }

      query.price = { $gte: lo, $lte: hi };
    }

    const items = await Item.find(query);
    res.status(200).json(items);
  } catch (err) {
    res.status(500).json({ error: "Internal server error." });
  }
};
