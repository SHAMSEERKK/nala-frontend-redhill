import { emblemPaths, rulePaths, viewBoxes, wordmarkPaths } from "./logo-paths";

type LogoProps = {
  /** full: horseman + rule + wordmark, emblem: horseman only, wordmark: "NALA" only */
  variant?: keyof typeof viewBoxes;
  className?: string;
};

export default function Logo({ variant = "full", className }: LogoProps) {
  const showEmblem = variant !== "wordmark";
  const showWordmark = variant !== "emblem";

  return (
    <svg
      viewBox={viewBoxes[variant]}
      fill="currentColor"
      role="img"
      aria-label="NALA"
      className={className}
    >
      {showEmblem && emblemPaths.map((d, i) => <path key={i} d={d} />)}
      {variant === "full" && (
        <g fillRule="evenodd">
          {rulePaths.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>
      )}
      {showWordmark && wordmarkPaths.map((d, i) => <path key={i} d={d} />)}
    </svg>
  );
}
