import mongoose from "mongoose";

const Schema = mongoose.Schema;

let Order = new Schema({
  user: { type: Schema.Types.ObjectId, ref: "UserModel" },
  status: { type: String },
  items: [{ type: Schema.Types.ObjectId, ref: "ItemModel" }]
});

export default mongoose.model("OrderModel", Order, "orders");
