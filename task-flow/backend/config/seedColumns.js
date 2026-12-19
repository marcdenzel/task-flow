import { Column } from "../model/column.model.js";

const DEFAULTS = [
  { key: "to-do", label: "To Do", order: 0, kind: "normal" },
  { key: "in-progress", label: "In Progress", order: 1, kind: "normal" },
  { key: "done", label: "Done", order: 2, kind: "done" },
];

export async function ensureDefaultColumns() {
  for (const column of DEFAULTS) {
    await Column.updateOne(
      { key: column.key },
      { $setOnInsert: column },
      { upsert: true },
    );
  }
}
