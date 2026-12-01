import { useState } from "react";
import FormInput from "@/components/ui/FormInput";
import FormModal from "@/components/ui/FormModal";
import ImageUploadField from "@/components/ui/ImageUploadField";
import Switch from "@/components/ui/Switch";
import Textarea from "@/components/ui/Textarea";
import TargetPicker from "@/pages/dashboard/cms/TargetPicker";
import { emptyCmsForm, formFromItem, toCmsPayload } from "@/pages/dashboard/cms/cmsForm";
import { CMS_KIND, CMS_KIND_HELP, CMS_KIND_LABEL } from "@/constants/home.constants";
import { UPLOAD_PURPOSE } from "@/constants/upload.constants";
import { createCmsItem, updateCmsItem } from "@/services/home.service";
import { cn } from "@/utils/cn";

const KINDS = [CMS_KIND.POSTER, CMS_KIND.ANNOUNCEMENT, CMS_KIND.AD];

// Create or edit a poster, announcement or sponsored card
const CmsItemFormModal = ({ item, onClose, onSaved }) => {
  const isNew = !item;
  const [form, setForm] = useState(() => (item ? formFromItem(item) : emptyCmsForm()));
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const set = (name, value) => setForm((current) => ({ ...current, [name]: value }));
  const isAd = form.kind === CMS_KIND.AD;
  const usesImage = form.kind !== CMS_KIND.ANNOUNCEMENT;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    const payload = toCmsPayload(form, { isNew });
    const res = isNew ? await createCmsItem(payload) : await updateCmsItem(item.id, payload);
    setIsSubmitting(false);
    if (!res.ok) {
      setErrors(Object.fromEntries((res.errors ?? []).map((e) => [e.field, e.message])));
      return;
    }
    onSaved(res.data);
  };

  return (
    <FormModal
      open
      onClose={onClose}
      title={isNew ? "New home content" : `Edit ${CMS_KIND_LABEL[form.kind].toLowerCase()}`}
      submitText={isNew ? "Create" : "Save"}
      isSubmitting={isSubmitting}
      onSubmit={handleSubmit}
      size="lg"
    >
      {isNew && (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-xs font-semibold text-fg-muted">Type</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {KINDS.map((kind) => (
              <label
                key={kind}
                className={cn(
                  "flex cursor-pointer flex-col gap-1 rounded-lg border p-3 text-sm",
                  form.kind === kind
                    ? "border-brand-500 bg-brand-50 dark:bg-brand-900/40"
                    : "border-line",
                )}
              >
                <span className="flex items-center gap-2 font-semibold text-fg">
                  <input
                    type="radio"
                    name="kind"
                    value={kind}
                    checked={form.kind === kind}
                    onChange={() => set("kind", kind)}
                    className="accent-brand-600"
                  />
                  {CMS_KIND_LABEL[kind]}
                </span>
                <span className="text-xs text-fg-muted">{CMS_KIND_HELP[kind]}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <FormInput
        name="title"
        label="Title"
        value={form.title}
        onChange={set}
        error={errors.title}
        required
      />
      <Textarea
        name="body"
        label={form.kind === CMS_KIND.ANNOUNCEMENT ? "Details (optional)" : "Text (optional)"}
        value={form.body}
        onChange={set}
        rows={2}
        maxLength={500}
        error={errors.body}
      />
      {usesImage && (
        <ImageUploadField
          label={
            form.kind === CMS_KIND.POSTER
              ? "Poster image (wide, e.g. 1600 × 600)"
              : "Image (square works best)"
          }
          previewUrl={form.imagePreview}
          purpose={UPLOAD_PURPOSE.CMS_IMAGE}
          compression={{ maxWidthOrHeight: 1600 }}
          onUploaded={(key, file) =>
            setForm((current) => ({
              ...current,
              imageKey: key,
              imagePreview: URL.createObjectURL(file),
            }))
          }
          onRemove={
            form.kind === CMS_KIND.POSTER
              ? undefined
              : () => setForm((c) => ({ ...c, imageKey: null, imagePreview: null }))
          }
          previewClassName={
            form.kind === CMS_KIND.POSTER ? "h-24 w-64 rounded-lg" : "size-24 rounded-lg"
          }
        />
      )}
      {errors.imageKey && <p className="-mt-2 text-xs text-danger">{errors.imageKey}</p>}
      <FormInput
        name="link"
        label={isAd ? "Advertiser's website" : "Link (optional)"}
        value={form.link}
        onChange={set}
        placeholder={
          isAd
            ? "https://…"
            : "Paste a Maidaan tournament, team, player or match link, or https://…"
        }
        helperText={
          isAd
            ? "Clicks are counted, then go to this site in a new tab"
            : "Maidaan pages open in the app; other websites in a new tab"
        }
        error={errors.link}
        required={isAd}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {usesImage && (
          <FormInput
            name="ctaLabel"
            label="Button text (optional)"
            value={form.ctaLabel}
            onChange={set}
            placeholder={isAd ? "Visit" : "Open"}
            error={errors.ctaLabel}
          />
        )}
        {isAd && (
          <FormInput
            name="advertiser"
            label="Advertiser"
            value={form.advertiser}
            onChange={set}
            error={errors.advertiser}
          />
        )}
      </div>
      <TargetPicker
        targets={form.targets}
        onChange={(targets) => set("targets", targets)}
        error={errors.targets}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <FormInput
          name="startsAt"
          type="datetime-local"
          label="Starts"
          value={form.startsAt}
          onChange={set}
          helperText="Empty = now"
          error={errors.startsAt}
        />
        <FormInput
          name="endsAt"
          type="datetime-local"
          label="Ends (optional)"
          value={form.endsAt}
          onChange={set}
          error={errors.endsAt}
        />
        <FormInput
          name="sortOrder"
          type="number"
          label="Order"
          value={form.sortOrder}
          onChange={set}
          helperText="Lower shows first"
          error={errors.sortOrder}
        />
      </div>
      <Switch
        name="isActive"
        label="Active"
        description="Turn off to pause without deleting"
        checked={form.isActive}
        onChange={set}
      />
    </FormModal>
  );
};

export default CmsItemFormModal;
