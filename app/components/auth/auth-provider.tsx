import { createContext, type PropsWithChildren, use, useMemo } from 'react'
import { useMobileWallet } from '@wallet-ui/react-native-web3js'
import { useMutation } from '@tanstack/react-query'

export interface AuthState {
  isAuthenticated: boolean
  signIn: () => Promise<void>
  signOut: () => Promise<void>
}

const Context = createContext<AuthState>({} as AuthState)

export function useAuth() {
  const value = use(Context)
  if (!value) {
    throw new Error('useAuth must be wrapped in a <AuthProvider />')
  }

  return value
}

// Connect uses a plain Mobile Wallet Adapter authorize (no sign-in payload).
// The authorize + sign_in combination proved unreliable with Phantom in
// Testnet Mode: the connect sheet opened, but the flow never completed.
// Plain authorize is the standard connect path; transaction signing happens
// later, in the payment flow, where it belongs.
function useSignInMutation() {
  const { connect } = useMobileWallet()

  return useMutation({
    mutationFn: async () => {
      await connect()
    },
  })
}

export function AuthProvider({ children }: PropsWithChildren) {
  const { accounts, disconnect } = useMobileWallet()
  const signInMutation = useSignInMutation()

  const value: AuthState = useMemo(
    () => ({
      signIn: async () => await signInMutation.mutateAsync(),
      signOut: async () => await disconnect(),
      isAuthenticated: (accounts?.length ?? 0) > 0,
      isLoading: signInMutation.isPending,
    }),
    [accounts, disconnect, signInMutation],
  )

  return <Context value={value}>{children}</Context>
}
