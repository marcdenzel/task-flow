import { Column } from "../model/column.model.js";
import { TASK_STATUSES } from "../model/task.model.js";

const LEGACY_FIRST_KEY = "to-do";
const LEGACY_FIRST_LABEL = "To Do";
const LEGACY_DONE_KEY = "done";
const LEGACY_DONE_LABEL = "Done";
const LEGACY_BEFORE_DONE_KEY = "in-progress";
const LEGACY_BEFORE_DONE_LABEL = "In Progress";

export async function loadBoardConfig() {
  const columns = await Column.find()
    .sort({ order: 1, createdAt: 1 })
    .lean();

  if (columns.length === 0) {
    return {
      columns: [],
      keys: [...TASK_STATUSES],
      firstKey: LEGACY_FIRST_KEY,
      firstLabel: LEGACY_FIRST_LABEL,
      doneKey: LEGACY_DONE_KEY,
      doneLabel: LEGACY_DONE_LABEL,
      beforeDoneKey: LEGACY_BEFORE_DONE_KEY,
      beforeDoneLabel: LEGACY_BEFORE_DONE_LABEL,
    };
  }

  const doneColumn =
    columns.find((c) => c.kind === "done") || columns[columns.length - 1];
  const doneIndex = columns.indexOf(doneColumn);
  const firstColumn = columns[0];
  const beforeDoneColumn = columns[doneIndex - 1] || firstColumn;

  return {
    columns,
    keys: columns.map((c) => c.key),
    firstKey: firstColumn.key,
    firstLabel: firstColumn.label,
    doneKey: doneColumn.key,
    doneLabel: doneColumn.label,
    beforeDoneKey: beforeDoneColumn.key,
    beforeDoneLabel: beforeDoneColumn.label,
  };
}
