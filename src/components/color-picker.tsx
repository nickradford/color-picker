import { useRef, useState, type Ref } from "react";
import { AnimatePresence, motion } from "motion/react";

export function ColorPicker() {
  const [selectedHue, setSelectedHue] = useState(0);

  const [visible, setVisible] = useState(false);

  const colorCount = 12;
  const colorDelta = 360 / colorCount;
  const hues = Array.from({ length: colorCount }).map((_, index) => index * colorDelta);
  const paletteSize = 160;
  const radius = 54;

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
