import BrandLoader from "@/components/ui/BrandLoader";
import { cn } from "@/utils/cn";

// Short loads inside a card or tab: the juggling ball, centred in the space the content will take
const SectionLoader = ({ label = "Loading", className = "min-h-40" }) => (
  <div
    data-app-loader
    className={cn("flex w-full items-center justify-center rounded-2xl", className)}
  >
    <BrandLoader variant="juggle" size={48} label={label} />
  </div>
);

export default SectionLoader;
