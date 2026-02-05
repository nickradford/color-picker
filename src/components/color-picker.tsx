import { useRef, useState, type Ref } from "react";
import { AnimatePresence, motion } from "motion/react";

export function ColorPicker() {
  const [selectedHue, setSelectedHue] = useState(0);
  const [selectedLightness, setSelectedLightness] =
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    useState(65);

  const [visible, setVisible] = useState(false);

  const colorCount = 12;
  const colorDelta = 360 / colorCount;
  const hues = Array.from({ length: colorCount }).map((_, index) => index * colorDelta);
  const paletteSize = 160;
  const radius = 54;

  const lightnessMin = 25;
  const lightnessMax = 80;
  const arcOffset = 32;
  const arcStrokeWidth = 10;
  const arcRadius = 72;
  const arcAngle = 60;
  const arcStartAngle = -arcAngle / 2;
  const arcEndAngle = arcAngle / 2;

  const containerSize = paletteSize + 20;
  const center = paletteSize / 2;

  const triggerRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line
  const triggerRect = triggerRef?.current?.getBoundingClientRect();

  const generateArcPath = (
    cx: number,
    cy: number,
    r: number,
    startAngle: number,
    endAngle: number,
  ) => {
    // Angles: 0° = right, 90° = down, -90° = up
    const start = {
      x: cx + r * Math.cos((startAngle * Math.PI) / 180),
      y: cy + r * Math.sin((startAngle * Math.PI) / 180),
    };
    const end = {
      x: cx + r * Math.cos((endAngle * Math.PI) / 180),
      y: cy + r * Math.sin((endAngle * Math.PI) / 180),
    };
    const largeArcFlag = endAngle - startAngle <= 180 ? 0 : 1;

    return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`;
  };

  return (
    <>
      <div className="relative top-2.5 -left-2.5">
        <Swatch
          hue={selectedHue}
          size={20}
          x={0}
          y={0}
          onSelect={() => setVisible(true)}
          swatchRef={triggerRef}
        ></Swatch>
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
              }}
              initial={{
                scale: 0.9,
                opacity: 0,
                left: triggerRect!.left - containerSize / 2 + triggerRect!.width / 2,
                top: triggerRect!.top - containerSize / 2 + triggerRect!.height / 2,
              }}
              animate={{
                boxShadow: `0px 0px 12px hsl(${selectedHue} 75 ${selectedLightness})`,
                background: `hsl(${selectedHue} 75 ${selectedLightness})`,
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
                <motion.svg
                  width={arcRadius + arcStrokeWidth + arcOffset + 20}
                  height={paletteSize + 40}
                  viewBox={`0 -20 ${arcRadius + arcStrokeWidth + arcOffset + 20} ${paletteSize + 40}`}
                  initial={{ scale: 0.9, opacity: 0, x: -10 }}
                  animate={{ scale: 1, opacity: 1, x: 0 }}
                  exit={{ scale: 0.9, opacity: 0, x: -10 }}
                  transition={{ delay: 0.15 }}
                  style={{
                    position: "absolute",
                    left: center,
                    top: -20,
                    pointerEvents: "none",
                  }}
                >
                  <defs>
                    <linearGradient
                      id={`lightnessGradient-${selectedHue}`}
                      x1="0%"
                      y1="0%"
                      x2="0%"
                      y2="100%"
                    >
                      <motion.stop
                        offset="0%"
                        animate={{
                          stopColor: `hsl(${selectedHue}, 75%, ${lightnessMax}%)`,
                        }}
                      />
                      <motion.stop
                        offset="100%"
                        animate={{
                          stopColor: `hsl(${selectedHue}, 75%, ${lightnessMin}%)`,
                        }}
                      />
                    </linearGradient>
                  </defs>
                  <motion.path
                    d={generateArcPath(
                      0,
                      center,
                      arcRadius + arcOffset + arcStrokeWidth / 2,
                      arcStartAngle,
                      arcEndAngle,
                    )}
                    fill="none"
                    animate={{
                      stroke: `hsl(${selectedHue} 75 65 / 0.75)`,
                    }}
                    strokeWidth={arcStrokeWidth + 3}
                    strokeLinecap="round"
                  />
                  <path
                    d={generateArcPath(
                      0,
                      center,
                      arcRadius + arcOffset + arcStrokeWidth / 2,
                      arcStartAngle,
                      arcEndAngle,
                    )}
                    fill="none"
                    stroke={`url(#lightnessGradient-${selectedHue})`}
                    strokeWidth={arcStrokeWidth}
                    strokeLinecap="round"
                  />
                </motion.svg>
              </motion.div>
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
  swatchRef?: Ref<HTMLDivElement>;
  onSelect: () => void;
  size?: number;
  saturation?: number;
  lightness?: number;
};
function Swatch({
  hue,
  x,
  y,
  onSelect,
  swatchRef,
  size = 32,
  saturation = 75,
  lightness = 65,
}: SwatchProps) {
  return (
    <motion.div
      ref={swatchRef}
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
