import { useRef, useState, useCallback, type Ref } from "react";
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
  const arcAngle = 60; // degrees

  const containerSize = paletteSize + 20;
  const center = paletteSize / 2;

  const triggerRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line
  const triggerRect = triggerRef?.current?.getBoundingClientRect();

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
                <LightnessArc
                  cx={0}
                  cy={center}
                  radius={arcRadius + arcOffset + arcStrokeWidth / 2}
                  startAngle={-arcAngle / 2}
                  endAngle={arcAngle / 2}
                  strokeWidth={arcStrokeWidth}
                  hue={selectedHue}
                  lightnessMin={lightnessMin}
                  lightnessMax={lightnessMax}
                  value={(selectedLightness - lightnessMin) / (lightnessMax - lightnessMin)}
                  onChange={(value) => {
                    const newLightness = lightnessMin + value * (lightnessMax - lightnessMin);
                    setSelectedLightness(newLightness);
                  }}
                  paletteSize={paletteSize}
                />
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
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

type LightnessArcProps = {
  cx: number;
  cy: number;
  radius: number;
  startAngle: number; // in degrees
  endAngle: number; // in degrees
  strokeWidth: number;
  hue: number;
  lightnessMin: number;
  lightnessMax: number;
  value: number; // 0..1
  onChange: (value: number) => void;
  paletteSize: number;
};

function LightnessArc({
  cx,
  cy,
  radius,
  startAngle,
  endAngle,
  strokeWidth,
  hue,
  lightnessMin,
  lightnessMax,
  value,
  onChange,
  paletteSize,
}: LightnessArcProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Convert degrees to radians
  const startRad = (startAngle * Math.PI) / 180;
  const endRad = (endAngle * Math.PI) / 180;
  const angleRange = endRad - startRad;

  // Calculate handle position on arc
  // value=1 (lightnessMax) -> startRad (top), value=0 (lightnessMin) -> endRad (bottom)
  const currentAngle = endRad - value * angleRange;
  const handleX = cx + radius * Math.cos(currentAngle);
  const handleY = cy + radius * Math.sin(currentAngle);

  // Update value from pointer position
  const updateFromPointer = useCallback(
    (clientX: number, clientY: number) => {
      if (!svgRef.current) return;

      const svg = svgRef.current;
      const pt = svg.createSVGPoint();
      pt.x = clientX;
      pt.y = clientY;

      const ctm = svg.getScreenCTM();
      if (!ctm) return;

      const svgP = pt.matrixTransform(ctm.inverse());

      // Calculate angle from center
      const dx = svgP.x - cx;
      const dy = svgP.y - cy;
      let angle = Math.atan2(dy, dx);

      // Normalize angle to start from 0 at startRad
      // Clamp to arc bounds
      if (angle < startRad) angle = startRad;
      if (angle > endRad) angle = endRad;

      const t = (angle - startRad) / angleRange;
      // Invert so top = lightnessMax (value=1) and bottom = lightnessMin (value=0)
      onChange(1 - Math.min(1, Math.max(0, t)));
    },
    [cx, cy, startRad, endRad, angleRange, onChange],
  );

  const handleClickOnArc = (e: React.PointerEvent) => {
    e.preventDefault();
    (e.target as Element).setPointerCapture(e.pointerId);
    updateFromPointer(e.clientX, e.clientY);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    (e.target as Element).setPointerCapture(e.pointerId);
    setIsDragging(true);
    updateFromPointer(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    updateFromPointer(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    (e.target as Element).releasePointerCapture(e.pointerId);
    setIsDragging(false);
  };

  // Generate arc path
  const startX = cx + radius * Math.cos(startRad);
  const startY = cy + radius * Math.sin(startRad);
  const endX = cx + radius * Math.cos(endRad);
  const endY = cy + radius * Math.sin(endRad);
  const largeArcFlag = angleRange > Math.PI ? 1 : 0;
  const pathD = `M ${startX} ${startY} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${endX} ${endY}`;

  // Tight bounds for just the arc
  const arcWidth = radius + strokeWidth + 16;
  const arcHeight = endY - startY + strokeWidth + 16;

  return (
    <motion.svg
      className="absolute touch-none"
      ref={svgRef}
      width={arcWidth}
      height={arcHeight}
      viewBox={`${-strokeWidth / 2 - 8} ${startY - strokeWidth / 2 - 8} ${arcWidth} ${arcHeight}`}
      initial={{ x: -12, opacity: 0, scale: 0.8 }}
      animate={{ x: 0, opacity: 1, scale: 1 }}
      transition={{
        delay: 0.15,
      }}
      style={{
        left: 72,
        top: 14,
      }}
    >
      <defs>
        <linearGradient id={`lightnessGradient-${hue}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={`hsl(${hue}, 75%, ${lightnessMax}%)`} />
          <stop offset="100%" stopColor={`hsl(${hue}, 75%, ${lightnessMin}%)`} />
        </linearGradient>
      </defs>
      {/* Border path */}
      <motion.path
        d={pathD}
        fill="none"
        animate={{
          stroke: `hsl(${hue} 75 65 / 0.75)`,
        }}
        strokeWidth={strokeWidth + 3}
        strokeLinecap="round"
      />
      {/* Gradient path */}
      <motion.path
        className="fill-none cursor-pointer"
        d={pathD}
        animate={{
          stroke: `url(#lightnessGradient-${hue})`,
        }}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        onPointerDown={handleClickOnArc}
      />
      {/* Handle */}
      <motion.circle
        r={8}
        stroke="white"
        strokeWidth={3}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        style={{
          filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.3))",
          cursor: isDragging ? "grabbing" : "grab",
          offsetPath: `path("${pathD}")`,
        }}
        initial={{
          offsetDistance: `${(1 - value) * 100}%`,
        }}
        animate={{
          fill: `hsl(${hue} 75 ${lightnessMin + value * (lightnessMax - lightnessMin)})`,
          // cx: handleX,
          // cy: handleY,
          offsetDistance: `${(1 - value) * 100}%`,
          scale: isDragging ? 1.15 : 1,
        }}
        transition={
          isDragging
            ? { type: "tween", duration: 0.01 }
            : { type: "spring", stiffness: 300, damping: 25 }
        }
      />
    </motion.svg>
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
