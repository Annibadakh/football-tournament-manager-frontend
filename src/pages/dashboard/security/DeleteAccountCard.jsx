import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Trash2, Undo2 } from "lucide-react";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import FormModal from "@/components/ui/FormModal";
import SectionLoader from "@/components/ui/SectionLoader";
import Textarea from "@/components/ui/Textarea";
import {
  ACCOUNT_ROLE,
  DELETION_REQUEST_RULES,
  DELETION_REQUEST_STATUS,
  DELETION_REQUEST_STATUS_BADGE,
  DELETION_REQUEST_STATUS_LABEL,
} from "@/constants/user.constants";
import {
  cancelAccountDeletion,
  getMyDeletionRequest,
  requestAccountDeletion,
} from "@/services/me.service";
import { selectCurrentUser } from "@/store/slices/authSlice";
import { formatDate } from "@/utils/date";

const WHAT_HAPPENS = [
  "Your name, email, mobile number, photo, date of birth, city, bio and positions are removed, and you're signed out everywhere.",
  "Goals, cards, results and awards stay in tournament history as “Deleted player”, no longer linked to you.",
  "Payment receipts are kept as Indian accounting law requires.",
];

// Members ask; an admin reviews (they can't delete someone still needed by a running tournament)
const DeleteAccountCard = () => {
  const user = useSelector(selectCurrentUser);
  const [state, setState] = useState({ isLoading: true, request: null });
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCancelOpen, setIsCancelOpen] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    getMyDeletionRequest({ signal: controller.signal, errorToast: false }).then((res) => {
      if (!res.cancelled) setState({ isLoading: false, request: res.ok ? res.data : null });
    });
    return () => controller.abort();
  }, []);

  if (user.accountRole === ACCOUNT_ROLE.SUPERADMIN) {
    return (
      <Card
        title="Delete account"
        subtitle="The platform owner's account can't be deleted from the app."
      >
        <p className="text-sm text-fg-muted">
          Hand the platform over first, then remove this account from the server.
        </p>
      </Card>
    );
  }

  const { request } = state;
  const isPending = request?.status === DELETION_REQUEST_STATUS.PENDING;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    const res = await requestAccountDeletion({ reason: reason.trim() || undefined });
    setIsSubmitting(false);
    if (!res.ok) return;
    setState({ isLoading: false, request: res.data });
    setIsFormOpen(false);
    setReason("");
  };

  const handleCancel = async () => {
    setIsSubmitting(true);
    const res = await cancelAccountDeletion();
    setIsSubmitting(false);
    setIsCancelOpen(false);
    if (res.ok) setState({ isLoading: false, request: res.data });
  };

  return (
    <Card
      title="Delete my account"
      subtitle="Ask us to delete your account and personal data"
      className="border-red-200 dark:border-red-900"
    >
      {state.isLoading ? (
        <SectionLoader />
      ) : (
        <div className="flex flex-col gap-4 text-sm">
          {request && (
            <div className="flex flex-col gap-2 rounded-lg border border-line p-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={DELETION_REQUEST_STATUS_BADGE[request.status]}>
                  {DELETION_REQUEST_STATUS_LABEL[request.status]}
                </Badge>
                <span className="text-fg-muted">Asked on {formatDate(request.createdAt)}</span>
              </div>
              {isPending && (
                <p className="text-fg-muted">
                  An admin will review your request and email you. You can keep using Maidaan until
                  then, or cancel the request.
                </p>
              )}
              {request.status === DELETION_REQUEST_STATUS.REJECTED && request.decisionNote && (
                <p className="text-fg">
                  <span className="font-semibold">Admin&apos;s note:</span> {request.decisionNote}
                </p>
              )}
            </div>
          )}
          {!isPending && (
            <ul className="ml-5 list-disc space-y-1 text-fg-muted">
              {WHAT_HAPPENS.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          )}
          <div>
            {isPending ? (
              <Button
                variant="secondary"
                onClick={() => setIsCancelOpen(true)}
                startIcon={<Undo2 className="size-4" />}
              >
                Cancel my request
              </Button>
            ) : (
              <Button
                variant="danger"
                onClick={() => setIsFormOpen(true)}
                startIcon={<Trash2 className="size-4" />}
              >
                Request account deletion
              </Button>
            )}
          </div>
        </div>
      )}
      <FormModal
        open={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title="Delete your account?"
        submitText="Send request"
        submitVariant="danger"
        isSubmitting={isSubmitting}
        onSubmit={handleSubmit}
      >
        <p className="text-sm text-fg-muted">
          An admin reviews every request. If you organize a running tournament or captain a team in
          one, hand that over first.
        </p>
        <Textarea
          name="reason"
          label="Why are you leaving? (optional)"
          value={reason}
          onChange={(_, value) => setReason(value)}
          maxLength={DELETION_REQUEST_RULES.REASON_MAX}
        />
      </FormModal>
      <ConfirmDialog
        open={isCancelOpen}
        onClose={() => setIsCancelOpen(false)}
        onConfirm={handleCancel}
        loading={isSubmitting}
        variant="primary"
        title="Cancel your deletion request?"
        message="Your account stays as it is."
        confirmText="Keep my account"
      />
    </Card>
  );
};

export default DeleteAccountCard;
