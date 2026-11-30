import BrandLoader from "@/components/ui/BrandLoader";

// Whole-page / route loading: the ball rolls a lap round the centre circle
const PageLoader = ({ label = "Loading..." }) => (
  <div data-app-loader className="flex min-h-[40vh] flex-col items-center justify-center gap-4">
    <BrandLoader variant="lap" size={72} label={label} />
    <p className="text-sm text-fg-muted">{label}</p>
  </div>
);

export default PageLoader;
