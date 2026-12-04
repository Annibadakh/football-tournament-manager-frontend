import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ScrollText, X } from "lucide-react";
import Badge from "@/components/ui/Badge";
import DataTable from "@/components/ui/DataTable";
import EmptyState from "@/components/ui/EmptyState";
import FormInput from "@/components/ui/FormInput";
import PageHeader from "@/components/ui/PageHeader";
import Select from "@/components/ui/Select";
import useServerTable from "@/hooks/useServerTable";
import {
  AUDIT_ACTION_BADGE,
  AUDIT_ACTION_LABEL,
  AUDIT_ACTION_OPTIONS,
} from "@/constants/audit.constants";
import { buildPath, ROUTES } from "@/constants/routes.constants";
import { ACCOUNT_ROLE_LABEL } from "@/constants/user.constants";
import { listAuditLogs } from "@/services/account.service";
import { formatDateTime } from "@/utils/date";
import { describeAuditDetails } from "@/pages/dashboard/audit-log/auditDetails";

const EMPTY_FILTERS = { action: null, from: "", to: "", actor: null, tournament: null };

// A filter chip for "only this person / tournament", set by clicking a name in the table
const FilterChip = ({ label, onClear }) => (
  <span className="inline-flex h-10 items-center gap-2 rounded-lg border border-brand-300 bg-brand-50 px-3 text-sm text-brand-800 dark:border-brand-700 dark:bg-brand-950 dark:text-brand-200">
    {label}
    <button type="button" onClick={onClear} aria-label={`Clear filter ${label}`}>
      <X className="size-4" />
    </button>
  </span>
);

/** Superadmin: who did what, when (organizers and admins), newest first. */
const AuditLogPage = () => {
  const { tableState, onPaginationChange, onSortingChange, queryParams } = useServerTable({
    pageSize: 20,
  });
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [result, setResult] = useState({ items: [], total: 0, queryKey: null });

  const params = useMemo(
    () => ({
      ...queryParams,
      ...(filters.action && { action: filters.action }),
      ...(filters.from && { from: filters.from }),
      ...(filters.to && { to: filters.to }),
      ...(filters.actor && { actorId: filters.actor.id }),
      ...(filters.tournament && { tournamentId: filters.tournament.id }),
    }),
    [queryParams, filters],
  );
  const queryKey = JSON.stringify(params);
  const isLoading = result.queryKey !== queryKey;

  useEffect(() => {
    const controller = new AbortController();
    listAuditLogs(JSON.parse(queryKey), { signal: controller.signal }).then((res) => {
      if (res.cancelled) return;
      setResult({ items: res.ok ? res.data : [], total: res.meta?.total ?? 0, queryKey });
    });
    return () => controller.abort();
  }, [queryKey]);

  const setFilter = (name, value) => {
    setFilters((previous) => ({ ...previous, [name]: value }));
    onPaginationChange((previous) => ({ ...previous, pageIndex: 0 }));
  };

  const columns = useMemo(
    () => [
      {
        accessorKey: "createdAt",
        header: "When",
        cell: ({ getValue }) => (
          <span className="whitespace-nowrap">{formatDateTime(getValue())}</span>
        ),
      },
      {
        id: "actor",
        header: "Who",
        cell: ({ row }) => {
          const { actor, ipAddress } = row.original;
          if (!actor) return <span className="text-fg-muted">System</span>;
          return (
            <div>
              <button
                type="button"
                onClick={() => setFilter("actor", actor)}
                className="text-left font-semibold hover:underline"
                title="Show only this person's actions"
              >
                {actor.fullName}
              </button>
              <p className="text-xs text-fg-muted">
                {ACCOUNT_ROLE_LABEL[actor.accountRole]}
                {ipAddress && ` · ${ipAddress}`}
              </p>
            </div>
          );
        },
      },
      {
        id: "what",
        header: "What",
        cell: ({ row }) => {
          const entry = row.original;
          const extra = describeAuditDetails(entry);
          return (
            <div className="flex max-w-xl flex-col items-start gap-1 whitespace-normal">
              <Badge size="sm" variant={AUDIT_ACTION_BADGE[entry.action] ?? "neutral"}>
                {AUDIT_ACTION_LABEL[entry.action] ?? "Action"}
              </Badge>
              <p className="text-sm text-fg">{entry.summary}</p>
              {extra && <p className="text-xs text-fg-muted">{extra}</p>}
            </div>
          );
        },
      },
      {
        id: "tournament",
        header: "Tournament",
        cell: ({ row }) => {
          const { tournament } = row.original;
          if (!tournament) return <span className="text-fg-muted">—</span>;
          return (
            <div className="flex flex-col items-start gap-0.5 whitespace-normal">
              <button
                type="button"
                onClick={() => setFilter("tournament", tournament)}
                className="text-left text-sm font-semibold hover:underline"
                title="Show only this tournament"
              >
                {tournament.name}
              </button>
              <Link
                to={buildPath(ROUTES.TOURNAMENT, { tournamentId: tournament.slug })}
                className="text-xs text-link hover:underline"
              >
                Open page
              </Link>
            </div>
          );
        },
      },
    ],
    // setFilter only uses state setters
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  return (
    <>
      <PageHeader
        title="Audit log"
        subtitle="What admins and organizers changed, and when. Entries are kept for 2 years."
      />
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
            icon={ScrollText}
            title="No entries"
            description="Nothing matches these filters."
          />
        }
        toolbar={
          <>
            <Select
              name="action"
              placeholder="All actions"
              clearable
              searchable
              options={AUDIT_ACTION_OPTIONS}
              value={filters.action}
              onChange={setFilter}
              className="w-full sm:w-56"
            />
            <FormInput
              name="from"
              label="From"
              type="date"
              value={filters.from}
              onChange={setFilter}
              className="w-full sm:w-44"
            />
            <FormInput
              name="to"
              label="To"
              type="date"
              value={filters.to}
              onChange={setFilter}
              className="w-full sm:w-44"
            />
            {filters.actor && (
              <FilterChip label={filters.actor.fullName} onClear={() => setFilter("actor", null)} />
            )}
            {filters.tournament && (
              <FilterChip
                label={filters.tournament.name}
                onClear={() => setFilter("tournament", null)}
              />
            )}
          </>
        }
      />
    </>
  );
};

export default AuditLogPage;
