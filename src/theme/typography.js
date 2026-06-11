// typography.ts
import { fs, lh } from "../utils/scale";

export const Typography = {
  h1: fs(24),
  h2: fs(20),
  h3: fs(18),
  body: fs(16),
  small: fs(14),
  tiny: fs(12),
};

export const LineHeight = {
  h1: lh(32),
  h2: lh(28),
  h3: lh(24),
  body: lh(22),
  small: lh(20),
};
export const LetterSpacing = {
  tight: -0.5,
  normal: 0,
  wide: 0.5,
};

export const fontStyle = {
  regular: "Poppins_400Regular",
  medium: "Poppins_500Medium",
  semiBold: "Poppins_600SemiBold",
  bold: "Poppins_700Bold",
};
