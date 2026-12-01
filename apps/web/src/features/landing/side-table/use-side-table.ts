import { useCallback, useState } from "react";
import type { TableObjectId } from "./table-objects";

/** What is happening on the table: which note is open, whether the diya is lit, and so on. */
export function useSideTable(onHearCall: () => void) {
  const [openId, setOpenId] = useState<TableObjectId | null>(null);
  const [isEvening, setIsEvening] = useState(false);
  const [impression, setImpression] = useState(0);
  const [hasHeardCall, setHasHeardCall] = useState(false);

  const press = useCallback(
    (id: TableObjectId) => {
      if (id === "phone") {
        setOpenId(null);
        setHasHeardCall(true);
        onHearCall();
        return;
      }
      if (id === "stamp") {
        setOpenId(null);
        setImpression((count) => count + 1);
        return;
      }
      if (id === "diya") {
        setIsEvening((lit) => !lit);
        setOpenId("diya");
        return;
      }
      setOpenId((current) => (current === id ? null : id));
    },
    [onHearCall],
  );

  const closeNote = useCallback(() => setOpenId(null), []);

  return { openId, isEvening, impression, hasHeardCall, press, closeNote };
}
