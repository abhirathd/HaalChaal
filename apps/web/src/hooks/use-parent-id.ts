import { useParams } from "react-router";

/** The parent in the current URL (/p/:parentId/...). */
export function useParentId(): string {
  const { parentId } = useParams();
  if (!parentId) throw new Error("useParentId must be used under /p/:parentId");
  return parentId;
}
