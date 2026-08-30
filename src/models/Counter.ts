import { Schema, model, models } from "mongoose";

// Generic atomic counter, used to generate readable sequential IDs (e.g. SR-10001)
// instead of exposing MongoDB ObjectIds to customers.
const CounterSchema = new Schema({
  _id: { type: String, required: true },
  seq: { type: Number, required: true, default: 10000 },
});

const CounterModel = models.Counter || model("Counter", CounterSchema);

/** Atomically returns the next sequence number for `counterName`, starting at 10001. */
export async function getNextSequence(counterName: string): Promise<number> {
  const counter = await CounterModel.findByIdAndUpdate(
    counterName,
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
  );
  return counter.seq;
}

export default CounterModel;
