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
    "medicines.list": ({ params }) => requireParent(db, params.parentId).medicines,
    "medicines.create": ({ params, body }) => {
      const record = requireParent(db, params.parentId);
      const medicine: Medicine = { ...body, id: newId("med"), parentId: record.parent.id };
      record.medicines = [...record.medicines, medicine];
      return medicine;
    },
    "medicines.update": ({ params, body }) => {
      const { record, item } = requireOwned(db, (r) => r.medicines, params.medicineId, "Medicine");
      const updated: Medicine = { ...item, ...body };
      record.medicines = replaceById(record.medicines, updated);
      return updated;
    },
    "medicines.delete": ({ params }) => {
      const { record } = requireOwned(db, (r) => r.medicines, params.medicineId, "Medicine");
      record.medicines = removeById(record.medicines, params.medicineId);
      return { id: params.medicineId };
    },

    "topics.list": ({ params }) => requireParent(db, params.parentId).topics,
    "topics.create": ({ params, body }) => {
      const record = requireParent(db, params.parentId);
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
    "topics.delete": ({ params }) => {
      const { record } = requireOwned(db, (r) => r.topics, params.topicId, "Topic");
      record.topics = removeById(record.topics, params.topicId);
      return { id: params.topicId };
    },

    "facts.list": ({ params }) => requireParent(db, params.parentId).facts,
    "facts.update": ({ params, body }) => {
      const { record, item } = requireOwned(db, (r) => r.facts, params.factId, "Fact");
      const updated: ParentFact = { ...item, ...body };
      record.facts = replaceById(record.facts, updated);
      return updated;
    },
    "facts.delete": ({ params }) => {
      const { record } = requireOwned(db, (r) => r.facts, params.factId, "Fact");
      record.facts = removeById(record.facts, params.factId);
      return { id: params.factId };
    },
  } satisfies Partial<MockResolvers>;
}
