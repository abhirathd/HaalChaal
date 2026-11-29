import { useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { requestTour } from "@/lib/tour";
import { SettingsSection } from "../components/SettingsSection";

/** Runs the product tour again from the Today screen. */
export function TourSection({ parentId }: { parentId: string }) {
  const navigate = useNavigate();

  function replayTour() {
    requestTour();
    navigate(`/p/${parentId}/today`);
  }

  return (
    <SettingsSection
      id="tour"
      title="Tour"
      description="A short walk through the screens you use most, starting from Today."
    >
      <Button variant="outline" className="h-11" onClick={replayTour}>
        Replay the tour
      </Button>
    </SettingsSection>
  );
}
