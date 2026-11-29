import { GrainGradient } from "@paper-design/shaders-react";
import { useTokenColors } from "../use-token-colors";

const TOKENS = ["--wall", "--neel", "--haldi"];

/** The hero's grainy neel and haldi gradient. Loaded lazily; `isMoving` false freezes it. */
export default function GrainShader({ isMoving }: { isMoving: boolean }) {
  const [wall, neel, haldi] = useTokenColors(TOKENS);
  if (!wall || !neel || !haldi) return null;

  return (
    <GrainGradient
      className="absolute inset-0 h-full w-full"
      colorBack={wall}
      colors={[neel, haldi]}
      softness={0.9}
      intensity={0.35}
      noise={0.4}
      shape="wave"
      speed={isMoving ? 0.25 : 0}
    />
  );
}
