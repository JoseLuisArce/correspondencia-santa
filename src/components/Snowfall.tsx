interface SnowflakeConfig {
  left: string;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
}

const SNOWFLAKES: SnowflakeConfig[] = [
  { left: "3%", size: 5, duration: 12, delay: -2, opacity: 0.85 },
  { left: "7%", size: 7, duration: 16, delay: -9, opacity: 0.7 },
  { left: "11%", size: 4, duration: 10, delay: -4, opacity: 0.9 },
  { left: "15%", size: 6, duration: 14, delay: -11, opacity: 0.75 },
  { left: "19%", size: 5, duration: 18, delay: -6, opacity: 0.65 },
  { left: "23%", size: 8, duration: 13, delay: -1, opacity: 0.75 },
  { left: "27%", size: 4, duration: 11, delay: -7, opacity: 0.85 },
  { left: "31%", size: 6, duration: 17, delay: -13, opacity: 0.7 },
  { left: "35%", size: 5, duration: 12, delay: -3, opacity: 0.8 },
  { left: "39%", size: 7, duration: 15, delay: -10, opacity: 0.75 },
  { left: "43%", size: 4, duration: 9, delay: -5, opacity: 0.9 },
  { left: "47%", size: 6, duration: 16, delay: -14, opacity: 0.65 },
  { left: "51%", size: 5, duration: 13, delay: -2, opacity: 0.8 },
  { left: "55%", size: 7, duration: 19, delay: -8, opacity: 0.7 },
  { left: "59%", size: 4, duration: 11, delay: -6, opacity: 0.85 },
  { left: "63%", size: 6, duration: 14, delay: -12, opacity: 0.75 },
  { left: "67%", size: 5, duration: 17, delay: -4, opacity: 0.7 },
  { left: "71%", size: 8, duration: 15, delay: -10, opacity: 0.75 },
  { left: "75%", size: 4, duration: 10, delay: -1, opacity: 0.9 },
  { left: "79%", size: 6, duration: 13, delay: -7, opacity: 0.75 },
  { left: "83%", size: 5, duration: 18, delay: -15, opacity: 0.65 },
  { left: "87%", size: 7, duration: 12, delay: -3, opacity: 0.75 },
  { left: "91%", size: 4, duration: 11, delay: -9, opacity: 0.85 },
  { left: "95%", size: 6, duration: 16, delay: -5, opacity: 0.75 },
];

export function Snowfall() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20 overflow-hidden"
    >
      {SNOWFLAKES.map((flake, index) => (
        <span
          key={index}
          className="snowflake"
          style={{
            left: flake.left,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            opacity: flake.opacity,
            animationDuration: `${flake.duration}s`,
            animationDelay: `${flake.delay}s`,
          }}
        />
      ))}
    </div>
  );
}
