import { useCallback, useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Check, UserX, X } from "lucide-react";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import DataTable from "@/components/ui/DataTable";
import EmptyState from "@/components/ui/EmptyState";
import FormModal from "@/components/ui/FormModal";
import PageHeader from "@/components/ui/PageHeader";
import Tabs from "@/components/ui/Tabs";
import Textarea from "@/components/ui/Textarea";
import useServerTable from "@/hooks/useServerTable";
import {
  ACCOUNT_ROLE_LABEL,
  DELETION_REQUEST_RULES,
  DELETION_REQUEST_STATUS,
  DELETION_REQUEST_STATUS_BADGE,
  DELETION_REQUEST_STATUS_LABEL,
} from "@/constants/user.constants";
import { decideDeletionRequest, listDeletionRequests } from "@/services/account.service";
import { selectCurrentUser } from "@/store/slices/authSlice";
import { formatDate, formatDateTime } from "@/utils/date";

const STATUS_TABS = [
  { value: DELETION_REQUEST_STATUS.PENDING, label: "Waiting" },
  { value: DELETION_REQUEST_STATUS.COMPLETED, label: "Deleted" },
  { value: DELETION_REQUEST_STATUS.REJECTED, label: "Rejected" },
  { value: DELETION_REQUEST_STATUS.CANCELLED, label: "Cancelled" },
];

const DECISION = Object.freeze({ APPROVE: "approve", REJECT: "reject" });

// Same rule as the API: only accounts with a lower role than yours
const canDecide = (actor, requester) =>
  actor.id !== requester.id && actor.accountRole < requester.accountRole;

const DecisionModal = ({ pending, onClose, onDone }) => {
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isApprove = pending?.decision === DECISION.APPROVE;
  const name = pending?.request.requester.fullName;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    const res = await decideDeletionRequest(pending.request.id, {
      decision: pending.decision,
      note: note.trim() || undefined,
    });
    setIsSubmitting(false);
    if (!res.ok) return;
    setNote("");
    onDone();
  };

  return (
    <FormModal
      open={Boolean(pending)}
      onClose={onClose}
      title={isApprove ? `Delete ${name}'s account?` : `Reject ${name}'s request?`}
      submitText={isApprove ? "Delete account" : "Reject request"}
      submitVariant={isApprove ? "danger" : "primary"}
      isSubmitting={isSubmitting}
      onSubmit={handleSubmit}
    >
      <p className="text-sm text-fg-muted">
        {isApprove
          ? "Their personal data is removed and can't be brought back. Goals, results and awards stay as “Deleted player”. They're emailed at their old address."
          : "Their account stays. They're emailed with your note, so say what they need to do first."}
      </p>
      <Textarea
        name="note"
        label={isApprove ? "Note (optional, kept with the request)" : "Note to the person"}
        value={note}
        onChange={(_, value) => setNote(value)}
        maxLength={DELETION_REQUEST_RULES.NOTE_MAX}
      />
    </FormModal>
  );
};

const DeletionRequestsPage = () => {
  const actor = useSelector(selectCurrentUser);
  const { tableState, onPaginationChange, onSortingChange, queryParams } = useServerTable();
  const [status, setStatus] = useState(DELETION_REQUEST_STATUS.PENDING);
  const [result, setResult] = useState({ items: [], total: 0, queryKey: null });
  const [reloadCount, setReloadCount] = useState(0);
  const [pending, setPending] = useState(null);

  const queryKey = JSON.stringify({ params: { ...queryParams, status }, reloadCount });
  const isLoading = result.queryKey !== queryKey;

  useEffect(() => {
    const controller = new AbortController();
    listDeletionRequests(JSON.parse(queryKey).params, { signal: controller.signal }).then((res) => {
      if (res.cancelled) return;
      setResult({ items: res.ok ? res.data : [], total: res.meta?.total ?? 0, queryKey });
    });
    return () => controller.abort();
  }, [queryKey]);

  const reload = useCallback(() => setReloadCount((count) => count + 1), []);

  const handleStatusChange = (value) => {
    setStatus(value);
    onPaginationChange((previous) => ({ ...previous, pageIndex: 0 }));
  };

  const columns = useMemo(
    () => [
      {
        id: "requester",
        header: "Person",
        cell: ({ row }) => {
          const { requester } = row.original;
          return (
            <div>
              <p className="font-semibold">{requester.fullName}</p>
              <p className="text-xs text-fg-muted">
                {requester.email ?? "Personal data removed"} ·{" "}
                {ACCOUNT_ROLE_LABEL[requester.accountRole]} since{" "}
                {formatDate(requester.memberSince)}
              </p>
            </div>
          );
        },
      },
      {
        accessorKey: "reason",
        header: "Reason",
        cell: ({ getValue }) => (
          <p className="max-w-xs text-sm whitespace-normal text-fg-muted">{getValue() || "—"}</p>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Asked",
        cell: ({ getValue }) => formatDateTime(getValue()),
      },
      {
        id: "outcome",
        header: "Status",
        cell: ({ row }) => {
          const request = row.original;
          return (
            <div className="flex flex-col items-start gap-1">
              <Badge variant={DELETION_REQUEST_STATUS_BADGE[request.status]}>
                {DELETION_REQUEST_STATUS_LABEL[request.status]}
              </Badge>
              {request.decidedBy && (
                <span className="text-xs text-fg-muted">
                  by {request.decidedBy.fullName}, {formatDate(request.decidedAt)}
                </span>
              )}
              {request.decisionNote && (
                <span className="max-w-xs text-xs whitespace-normal text-fg-muted">
                  “{request.decisionNote}”
                </span>
              )}
            </div>
          );
        },
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => {
          const request = row.original;
          if (request.status !== DELETION_REQUEST_STATUS.PENDING) return null;
          if (!canDecide(actor, request.requester))
            return <span className="text-xs text-fg-muted">Superadmin decides</span>;
          return (
            <div className="flex justify-end gap-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setPending({ request, decision: DECISION.REJECT })}
                startIcon={<X className="size-4" />}
              >
                Reject
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={() => setPending({ request, decision: DECISION.APPROVE })}
                startIcon={<Check className="size-4" />}
              >
                Delete
              </Button>
            </div>
          );
        },
      },
    ],
    [actor],
  );

  return (
    <>
      <PageHeader
        title="Account deletion requests"
        subtitle="People who asked to delete their account. Deleting removes their personal data; their football record stays as “Deleted player”."
      />
      <Tabs items={STATUS_TABS} value={status} onChange={handleStatusChange} className="mb-4" />
      <DataTable
        columns={columns.map((column) => ({ enableSorting: false, ...column }))}
        data={result.items}
        total={result.total}
        state={tableState}
        onPaginationChange={onPaginationChange}
        onSortingChange={onSortingChange}
        loading={isLoading}
        getRowId={(row) => row.id}
        emptyState={
          <EmptyState
            icon={UserX}
            title={
              status === DELETION_REQUEST_STATUS.PENDING
                ? "No requests waiting"
                : "Nothing here yet"
            }
            description="Requests appear here when someone asks to delete their account."
          />
        }
      />
      <DecisionModal
        pending={pending}
        onClose={() => setPending(null)}
        onDone={() => {
          setPending(null);
          reload();
        }}
      />
    </>
  );
};

export default DeletionRequestsPage;
