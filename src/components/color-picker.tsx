import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

export function ColorPicker() {
  const [selectedHue, setSelectedHue] = useState(0);
  const [selectedLightness, setSelectedLightness] = useState(65);

  const [visible, setVisible] = useState(false);

  const colorCount = 12;
  const colorDelta = 360 / colorCount;
  const hues = Array.from({ length: colorCount }).map((_, index) => index * colorDelta);
  const paletteSize = 160;
  const radius = 54;
  const lightnessArcRadius = 72;

  const containerSize = paletteSize + 20;
  const center = paletteSize / 2;

  const triggerRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line
  const triggerRect = triggerRef?.current?.getBoundingClientRect();

  function generateArcPath(center: number, radius: number): string {
    // Convert clock positions to degrees
    const startAngle = 300; // 1 o'clock (top/light)
    const endAngle = 60; // 5 o'clock (bottom/dark)

    const start = polarToCartesian(center, center, lightnessArcRadius, startAngle);
    const end = polarToCartesian(center, center, lightnessArcRadius, endAngle);

    // Arc is 120°, so less than 180°, use "0" for largeArcFlag
    const largeArcFlag = "1";

    return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`;
  }
  function polarToCartesian(
    centerX: number,
    centerY: number,
    radius: number,
    angleInDegrees: number,
  ) {
    const angleInRadians = (angleInDegrees * Math.PI) / 180.0;
    return {
      x: centerX + radius * Math.cos(angleInRadians),
      y: centerY + radius * Math.sin(angleInRadians),
    };
  }

  return (
    <>
      <div className="relative" ref={triggerRef}>
        <Swatch hue={selectedHue} size={20} x={0} y={10} onSelect={() => setVisible(true)}></Swatch>
      </div>
      <AnimatePresence>
        {visible && (
          <>
            <motion.div
              initial={{ opacity: 0, backdropFilter: "blur(1.5px)" }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-background/25"
              onClick={() => setVisible(false)}
            />
            <motion.div
              className="flex items-center justify-center absolute"
              style={{
                width: containerSize,
                height: containerSize,
                borderRadius: containerSize,
                left: "50%",
                top: "50%",
                transform: "translate(-50%, -50%)",
              }}
              initial={{
                scale: 0.9,
                opacity: 0,
                left: triggerRect!.left - containerSize / 2 + triggerRect!.width / 2,
                top: triggerRect!.top - containerSize / 2 + triggerRect!.height / 2,
              }}
              animate={{
                boxShadow: `0px 0px 24px hsl(${selectedHue} 75 65)`,
                background: `hsl(${selectedHue} 75 65)`,
                scale: 1,
                opacity: 1,
              }}
              exit={{
                scale: 0.9,
                opacity: 0,
              }}
              transition={{
                type: "spring",
                stiffness: 280,
                damping: 30,
              }}
            >
              <motion.div
                className="relative transition-all ease-out"
                initial={{
                  background: `hsl(${selectedHue} 75 95)`,
                }}
                animate={{
                  background: `hsl(${selectedHue} 75 95)`,
                }}
                style={{
                  width: paletteSize,
                  height: paletteSize,
                  borderRadius: paletteSize,
                }}
              >
                {hues.map((hue, index) => {
                  const angle = (2 * Math.PI * index) / colorCount;
                  const x = center + radius * Math.cos(angle);
                  const y = center + radius * Math.sin(angle);
                  return (
                    <Swatch
                      key={hue}
                      hue={hue}
                      x={x}
                      y={y}
                      size={32}
                      onSelect={() => setSelectedHue(hue)}
                    />
                  );
                })}
              </motion.div>
              <svg
                className="absolute pointer-events-none  bg-black/20"
                style={{
                  width: containerSize + 80,
                  height: containerSize + 80,
                }}
              >
                <defs>
                  <linearGradient id="lightnessGradient" gradientUnits="userSpaceOnUse">
                    {/* Light to dark stops for current hue */}
                  </linearGradient>
                </defs>
                <path
                  d={generateArcPath(center + 40, radius)}
                  stroke="black"
                  strokeWidth={8}
                  fill="none"
                  strokeLinecap="round"
                />
              </svg>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

type SwatchProps = {
  hue: number;
  x: number;
  y: number;
  onSelect: () => void;
  size?: number;
  saturation?: number;
  lightness?: number;
};
function Swatch({ hue, x, y, onSelect, size = 32, saturation = 75, lightness = 65 }: SwatchProps) {
  return (
    <motion.div
      whileHover={{
        scale: 1.15,
      }}
      whileTap={{ scale: 0.95 }}
      onClick={onSelect}
      className="absolute block cursor-pointer transition-all ease-out"
      style={{
        zIndex: 0,
        top: y - size / 2,
        left: x - size / 2,
        width: size,
        height: size,
        borderRadius: size,
        borderWidth: 2,
        borderStyle: "solid",
        borderColor: `hsl(${hue} ${saturation} ${lightness - 10})`,
        background: `hsl(${hue} ${saturation} ${lightness})`,
        transitionDuration: "100ms",
      }}
    ></motion.div>
  );
}
