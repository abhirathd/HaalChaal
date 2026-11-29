import { useState } from "react";
import { PeekCard } from "@/components/ui/peek-card";
import { Button } from "@/components/ui/button";
import { ReplyDialog } from "./ReplyDialog";

interface FamilyNoteProps {
  message: string | null;
  aiName: string;
  addressAs: string;
  /** "the 8:05 am call", for the peek preview. */
  saidOn: string | null;
  /** "at the 7:30 pm call" or "on the next call". */
  whenDelivered: string;
}

/** Her message for the family, on a paper note, with a way to answer through the helper. */
export function FamilyNote({ message, aiName, addressAs, saidOn, whenDelivered }: FamilyNoteProps) {
  const [isReplying, setIsReplying] = useState(false);

  return (
    <section
      aria-label="Message from her"
      className="min-w-0 rounded-[20px] border border-line bg-paper paper-grain p-5 md:p-6"
    >
      <h2 className="mb-3 text-xl font-bold">For the family</h2>
      {message ? (
        <PeekCard
          delay={300}
          renderContent={() => (
            <p className="max-w-60 text-sm text-ink-soft">
              {addressAs} said this {saidOn ? `on ${saidOn}` : "today"}. {aiName} wrote it down word
              for word.
            </p>
          )}
        >
          <blockquote className="font-display text-xl leading-snug text-ink italic">
            “{message}”
          </blockquote>
        </PeekCard>
      ) : (
        <p className="text-ink-soft">No message today. You can still send her one.</p>
      )}
      <Button
        variant="outline"
        className="mt-4 min-h-11 rounded-[10px]"
        onClick={() => setIsReplying(true)}
      >
        {message ? `Reply through ${aiName}` : `Send a message through ${aiName}`}
      </Button>
      <ReplyDialog
        isOpen={isReplying}
        onOpenChange={setIsReplying}
        aiName={aiName}
        addressAs={addressAs}
        whenDelivered={whenDelivered}
      />
    </section>
  );
}
