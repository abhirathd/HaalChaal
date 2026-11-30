import type { Medicine, ParentFact, Topic } from "@haalchaal/contracts";
import {
  newId,
  removeById,
  replaceById,
  requireOwned,
  requireParent,
  type MockDatabase,
} from "../db/database";
import type { MockResolvers } from "./types";

/** Medicines, topics and learned facts: the lists edited on Settings. */
export function careResolvers(db: MockDatabase) {
  return {
    "medicines.list": ({ params }, context) =>
      requireParent(db, context, params.parentId).medicines,
    "medicines.create": ({ params, body }, context) => {
      const record = requireParent(db, context, params.parentId);
      const medicine: Medicine = { ...body, id: newId("med"), parentId: record.parent.id };
      record.medicines = [...record.medicines, medicine];
      return medicine;
    },
    "medicines.update": ({ params, body }, context) => {
      const { record, item } = requireOwned(
        db,
        context,
        (r) => r.medicines,
        params.medicineId,
        "Medicine",
      );
      const updated: Medicine = { ...item, ...body };
      record.medicines = replaceById(record.medicines, updated);
      return updated;
    },
    "medicines.delete": ({ params }, context) => {
      const { record } = requireOwned(
        db,
        context,
        (r) => r.medicines,
        params.medicineId,
        "Medicine",
      );
      record.medicines = removeById(record.medicines, params.medicineId);
      return { id: params.medicineId };
    },

    "topics.list": ({ params }, context) => requireParent(db, context, params.parentId).topics,
    "topics.create": ({ params, body }, context) => {
      const record = requireParent(db, context, params.parentId);
      const topic: Topic = {
        id: newId("top"),
        parentId: record.parent.id,
        text: body.text,
        askedCount: 0,
        lastAskedAt: null,
      };
      record.topics = [...record.topics, topic];
      return topic;
    },
    "topics.delete": ({ params }, context) => {
      const { record } = requireOwned(db, context, (r) => r.topics, params.topicId, "Topic");
      record.topics = removeById(record.topics, params.topicId);
      return { id: params.topicId };
    },

    "facts.list": ({ params }, context) => requireParent(db, context, params.parentId).facts,
    "facts.update": ({ params, body }, context) => {
      const { record, item } = requireOwned(db, context, (r) => r.facts, params.factId, "Fact");
      const updated: ParentFact = { ...item, ...body };
      record.facts = replaceById(record.facts, updated);
      return updated;
    },
    "facts.delete": ({ params }, context) => {
      const { record } = requireOwned(db, context, (r) => r.facts, params.factId, "Fact");
      record.facts = removeById(record.facts, params.factId);
      return { id: params.factId };
    },
  } satisfies Partial<MockResolvers>;
}
