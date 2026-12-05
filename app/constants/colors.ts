/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

/** SettleScan brand palette — Solana purple family. */
export const Brand = {
  /** Primary brand purple (Solana). */
  primary: '#9945FF',
  /** Lighter purple for accents on dark surfaces. */
  primarySoft: '#C09AFF',
  /** Deep violet for dark cards/surfaces. */
  deep: '#2A0A4A',
  /** Darkest violet, dark-mode app background. */
  abyss: '#1B0533',
  /** Soft lavender for light tinted surfaces/cards. */
  lavender: '#F3EEFF',
  /** Lavender border on light surfaces. */
  lavenderBorder: '#E4DBFF',
  /** Violet border on dark surfaces. */
  deepBorder: '#3D1A6E',
  onPrimary: '#FFFFFF',
}

const tintColorLight = Brand.primary
const tintColorDark = Brand.primarySoft

export const Colors = {
  light: {
    background: '#fff',
    border: Brand.lavenderBorder,
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: tintColorLight,
    text: '#11181C',
    tint: tintColorLight,
  },
  dark: {
    background: Brand.abyss,
    border: Brand.deepBorder,
    icon: '#B9A8D9',
    tabIconDefault: '#B9A8D9',
    tabIconSelected: tintColorDark,
    text: '#ECEDEE',
    tint: tintColorDark,
  },
}
