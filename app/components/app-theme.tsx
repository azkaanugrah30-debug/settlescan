import { PropsWithChildren } from 'react'
import { DarkTheme as NavDarkTheme, DefaultTheme as NavLightTheme, ThemeProvider } from 'expo-router'
import { useColorScheme } from 'react-native'
import { Brand } from '@/constants/colors'

const AppThemeLight = {
  ...NavLightTheme,
  colors: {
    ...NavLightTheme.colors,
    primary: Brand.primary,
    background: '#FFFFFF',
    card: '#FFFFFF',
    border: Brand.lavenderBorder,
    notification: Brand.primary,
  },
}

const AppThemeDark = {
  ...NavDarkTheme,
  colors: {
    ...NavDarkTheme.colors,
    primary: Brand.primary,
    background: Brand.abyss,
    card: Brand.deep,
    border: Brand.deepBorder,
    notification: Brand.primary,
  },
}

export function useAppTheme() {
  const colorScheme = useColorScheme()
  const isDark = colorScheme === 'dark'
  const theme = isDark ? AppThemeDark : AppThemeLight
  return {
    colorScheme,
    isDark,
    theme,
  }
}

export function AppTheme({ children }: PropsWithChildren) {
  const { theme } = useAppTheme()

  return <ThemeProvider value={theme}>{children}</ThemeProvider>
}
