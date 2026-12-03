declare module 'react' {
  export type ReactNode = any
  export type FormEvent = { preventDefault(): void }
  export const StrictMode: any
  export const Suspense: any
  export function lazy(component: () => Promise<{ default: any }>): any
  export function useState<T>(initial: T | (() => T)): [T, (value: T | ((previous: T) => T)) => void]
  export function useEffect(effect: () => void | (() => void), dependencies?: readonly unknown[]): void
  export function useMemo<T>(factory: () => T, dependencies: readonly unknown[]): T
  export function useRef<T>(initial: T): { current: T }
  export function createElement(...args: any[]): any
}
declare module 'react-dom/client' {
  export function createRoot(root: Element | DocumentFragment): { render(node: any): void }
}
declare module 'react/jsx-runtime' {
  export namespace JSX {
    interface Element { }
    interface IntrinsicAttributes { key?: any }
    interface IntrinsicElements { [element: string]: any }
  }
  export const jsx: any
  export const jsxs: any
  export const Fragment: any
}
declare module 'framer-motion' {
  export const AnimatePresence: any
  export const motion: any
  export function useReducedMotion(): boolean | null
}
