import { useCallback, useEffect, useState } from "react";
import { BarChart3, Globe2, Megaphone, Pause, Pencil, Play, Plus, Trash2 } from "lucide-react";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import EmptyState from "@/components/ui/EmptyState";
import LoadFailedState from "@/components/ui/LoadFailedState";
import PageHeader from "@/components/ui/PageHeader";
import Pagination from "@/components/ui/Pagination";
import SectionLoader from "@/components/ui/SectionLoader";
import Select from "@/components/ui/Select";
import Tabs from "@/components/ui/Tabs";
import CmsItemFormModal from "@/pages/dashboard/cms/CmsItemFormModal";
import CmsStatsModal from "@/pages/dashboard/cms/CmsStatsModal";
import {
  CMS_KIND,
  CMS_KIND_LABEL,
  CMS_STATUS,
  CMS_STATUS_BADGE,
  CMS_STATUS_LABEL,
  CMS_TARGET_SCOPE_LABEL,
} from "@/constants/home.constants";
import { deleteCmsItem, listCmsItems, updateCmsItem } from "@/services/home.service";
import { formatDateTime } from "@/utils/date";

const PAGE_SIZE = 20;
const STATUS_TABS = [
  { value: "", label: "All" },
  ...Object.values(CMS_STATUS).map((status) => ({
    value: status,
    label: CMS_STATUS_LABEL[status],
  })),
];
const KIND_OPTIONS = Object.values(CMS_KIND).map((kind) => ({
  value: kind,
  label: CMS_KIND_LABEL[kind],
}));

const windowText = (item) =>
  item.endsAt
    ? `${formatDateTime(item.startsAt)} → ${formatDateTime(item.endsAt)}`
    : `From ${formatDateTime(item.startsAt)}`;

const targetText = (item) =>
  item.targets.length
    ? item.targets
        .map((t) => `${t.name} (${CMS_TARGET_SCOPE_LABEL[t.scope].toLowerCase()})`)
        .join(", ")
    : "All India";

const ItemRow = ({ item, onEdit, onStats, onToggle, onDelete }) => (
  <li className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center">
    <div className="flex min-w-0 flex-1 items-start gap-3">
      <div className="flex h-14 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-surface-muted">
        {item.imageUrl ? (
          <img src={item.imageUrl} alt="" className="size-full object-cover" />
        ) : (
          <Megaphone className="size-5 text-fg-muted" aria-hidden="true" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="neutral" size="sm">
            {CMS_KIND_LABEL[item.kind]}
          </Badge>
          <Badge variant={CMS_STATUS_BADGE[item.status]} size="sm">
            {CMS_STATUS_LABEL[item.status]}
          </Badge>
          {item.sortOrder !== 0 && (
            <span className="text-xs text-fg-muted">Order {item.sortOrder}</span>
          )}
        </div>
        <p className="mt-1 truncate font-semibold text-fg">{item.title}</p>
        <p className="flex items-center gap-1 truncate text-xs text-fg-muted">
          <Globe2 className="size-3.5 shrink-0" aria-hidden="true" />
          {targetText(item)}
        </p>
        <p className="text-xs text-fg-muted">{windowText(item)}</p>
        {item.kind === CMS_KIND.AD && (
          <p className="text-xs text-fg-muted">
            {item.advertiser ? `${item.advertiser} · ` : ""}
            {item.totals.impressions.toLocaleString("en-IN")} seen ·{" "}
            {item.totals.clicks.toLocaleString("en-IN")} clicks
          </p>
        )}
      </div>
    </div>
    <div className="flex flex-wrap gap-2 sm:justify-end">
      <Button
        size="sm"
        variant="outline"
        onClick={() => onEdit(item)}
        startIcon={<Pencil className="size-4" />}
      >
        Edit
      </Button>
      {item.kind === CMS_KIND.AD && (
        <Button
          size="sm"
          variant="ghost"
          onClick={() => onStats(item)}
          startIcon={<BarChart3 className="size-4" />}
        >
          Report
        </Button>
      )}
      {item.status !== CMS_STATUS.EXPIRED && (
        <Button
          size="sm"
          variant="ghost"
          onClick={() => onToggle(item)}
          startIcon={item.isActive ? <Pause className="size-4" /> : <Play className="size-4" />}
        >
          {item.isActive ? "Pause" : "Resume"}
        </Button>
      )}
      <Button
        size="sm"
        variant="ghost"
        onClick={() => onDelete(item)}
        aria-label={`Delete ${item.title}`}
      >
        <Trash2 className="size-4" />
      </Button>
    </div>
  </li>
);

// Admins: posters, announcements and sponsored cards on the home page
const HomeContentPage = () => {
  const [status, setStatus] = useState("");
  const [kind, setKind] = useState(null);
  const [page, setPage] = useState(1);
  const [reload, setReload] = useState(0);
  const [result, setResult] = useState(null);
  const [editing, setEditing] = useState(null);
  const [reporting, setReporting] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const refresh = useCallback(() => setReload((value) => value + 1), []);

  useEffect(() => {
    let isActive = true;
    listCmsItems(
      { page, pageSize: PAGE_SIZE, ...(status && { status }), ...(kind && { kind }) },
      { errorToast: false },
    ).then(
      (res) =>
        isActive && setResult(res.ok ? { items: res.data, meta: res.meta } : { failed: true }),
    );
    return () => {
      isActive = false;
    };
  }, [status, kind, page, reload]);

  const change = (setter) => (value) => {
    setResult(null);
    setPage(1);
    setter(value);
  };

  const toggle = async (item) => {
    const res = await updateCmsItem(item.id, { isActive: !item.isActive });
    if (res.ok) refresh();
  };

  const confirmDelete = async () => {
    setIsDeleting(true);
    const res = await deleteCmsItem(deleting.id);
    setIsDeleting(false);
    if (res.ok) {
      setDeleting(null);
      refresh();
    }
  };

  return (
    <>
      <PageHeader
        title="Home content"
        subtitle="Posters, announcements and sponsored cards on the home page, by place and date"
        actions={
          <Button onClick={() => setEditing("new")} startIcon={<Plus className="size-4" />}>
            New item
          </Button>
        }
      />
      <Card bodyClassName="p-0">
        <div className="flex flex-col gap-2 border-b border-line px-2 sm:flex-row sm:items-end sm:justify-between">
          <Tabs
            items={STATUS_TABS}
            value={status}
            onChange={change(setStatus)}
            className="border-b-0"
          />
          <div className="w-full pb-2 sm:w-48">
            <Select
              name="kind"
              value={kind}
              onChange={(_, value) => change(setKind)(value)}
              options={KIND_OPTIONS}
              placeholder="All types"
              clearable
              ariaLabel="Type"
            />
          </div>
        </div>
        <div className="px-4">
          {!result && <SectionLoader className="min-h-60" label="Loading home content" />}
          {result?.failed && <LoadFailedState what="home content" onRetry={refresh} />}
          {result?.items?.length === 0 && (
            <EmptyState
              icon={Megaphone}
              title="Nothing here yet"
              description="Add a poster for a big tournament, an announcement, or a sponsored card."
            />
          )}
          {result?.items?.length > 0 && (
            <ul className="divide-y divide-line">
              {result.items.map((item) => (
                <ItemRow
                  key={item.id}
                  item={item}
                  onEdit={setEditing}
                  onStats={setReporting}
                  onToggle={toggle}
                  onDelete={setDeleting}
                />
              ))}
            </ul>
          )}
        </div>
        {result?.meta?.totalPages > 1 && (
          <div className="border-t border-line p-3">
            <Pagination
              page={page}
              pageSize={PAGE_SIZE}
              total={result.meta.total}
              onPageChange={setPage}
            />
          </div>
        )}
      </Card>
      {editing && (
        <CmsItemFormModal
          item={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            refresh();
          }}
        />
      )}
      {reporting && <CmsStatsModal item={reporting} onClose={() => setReporting(null)} />}
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        loading={isDeleting}
        title="Delete this item?"
        message="It leaves the home page straight away. Its report numbers are kept."
        confirmText="Delete"
        variant="danger"
      />
    </>
  );
};

export default HomeContentPage;
