import { BRAND_LOGO_SRC } from "@/lib/brand";

const BrandLogo = ({ size = 56, withWordmark = true, wordmarkSize = "md", className = "" }) => {
  const wm = {
    sm: "text-base",
    md: "text-xl",
    lg: "text-3xl",
    xl: "text-4xl",
  }[wordmarkSize];
  return (
    <div className={`flex flex-col items-center ${className}`}>
      <img
        src={BRAND_LOGO_SRC}
        alt="Cinider"
        style={{ width: size, height: size, objectFit: "contain" }}
      />
      {withWordmark && (
        <p className={`${wm} font-extrabold tracking-tight mt-1.5 leading-none`}>
          <span className="text-foreground">Cin</span>
          <span className="text-primary">ider</span>
        </p>
      )}
    </div>
  );
};

export default BrandLogo;