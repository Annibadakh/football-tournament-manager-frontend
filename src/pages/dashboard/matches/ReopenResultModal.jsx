import { useState } from "react";
import FormModal from "@/components/ui/FormModal";
import Textarea from "@/components/ui/Textarea";
import { reopenResult } from "@/services/match.service";
import { apiErrorsToFieldErrors } from "@/utils/form";

const REASON_MIN = 5;
const REASON_MAX = 300;

// Admin only: puts a finished match back so the score can be corrected; the reason goes to the match log
const ReopenResultModal = ({ match, onClose, onReopened }) => {
  const [reason, setReason] = useState("");
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (reason.trim().length < REASON_MIN)
      return setError("Explain why the result is being reopened");
    setIsSubmitting(true);
    const res = await reopenResult(match.id, reason.trim());
    setIsSubmitting(false);
    if (res.ok) onReopened();
    else setError(apiErrorsToFieldErrors(res.errors).reason ?? null);
  };

  return (
    <FormModal
      open
      onClose={onClose}
      title="Reopen this result?"
      submitText="Reopen result"
      submitVariant="danger"
      isSubmitting={isSubmitting}
      onSubmit={handleSubmit}
    >
      <ul className="list-inside list-disc text-sm text-fg-muted">
        <li>
          A played match goes back to Live at the final whistle; goals and cards can be corrected
          (undo works).
        </li>
        <li>A walkover or forfeit goes back to Scheduled.</li>
        <li>
          Teams it sent into the next knockout match are taken out again until the result is
          declared.
        </li>
      </ul>
      <Textarea
        name="reason"
        label="Reason (saved in the match log)"
        required
        rows={3}
        maxLength={REASON_MAX}
        value={reason}
        onChange={(_, value) => {
          setReason(value);
          setError(null);
        }}
        error={error}
      />
    </FormModal>
  );
};

export default ReopenResultModal;
