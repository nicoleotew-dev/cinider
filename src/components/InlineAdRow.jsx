import AdSlot from "@/components/ads/AdSlot";

// In-feed ad break used between content rows.
const InlineAdRow = ({ className = "" }) => <AdSlot className={className} />;

export default InlineAdRow;
export { InlineAdRow };