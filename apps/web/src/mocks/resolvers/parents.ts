import type { Parent, ParentSummary } from "@haalchaal/contracts";
import { newId, requireAdmin, requireParent, type MockDatabase } from "../db/database";
import { createEmptyParentRecord } from "../db/empty-parent";
import type { MockResolvers } from "./types";

const toSummary = ({ id, name, addressAs, city, status }: Parent): ParentSummary => ({
  id,
  name,
  addressAs,
  city,
  status,
});

export function parentResolvers(db: MockDatabase) {
  return {
    "parents.list": (_request, context) => {
      const admin = requireAdmin(db, context);
      return Object.values(db.parents)
        .filter((record) => record.adminId === admin.id)
        .map((record) => toSummary(record.parent));
    },
    "parents.get": ({ params }, context) => requireParent(db, context, params.parentId).parent,
    "parents.create": ({ body }, context) => {
      const admin = requireAdmin(db, context);
      const { medicines, admin: relationToParent, ...profile } = body;
      const parent: Parent = {
        ...profile,
        id: newId("par"),
        admin: { name: admin.name, ...relationToParent },
        status: "onboarding",
      };
      db.parents[parent.id] = createEmptyParentRecord({
        adminId: admin.id,
        parent,
        medicines: medicines.map((medicine) => ({
          ...medicine,
          id: newId("med"),
          parentId: parent.id,
        })),
        now: context.now,
      });
      return parent;
    },
    "parents.update": ({ params, body }, context) => {
      const record = requireParent(db, context, params.parentId);
      record.parent = { ...record.parent, ...body };
      return record.parent;
    },
  } satisfies Partial<MockResolvers>;
}
