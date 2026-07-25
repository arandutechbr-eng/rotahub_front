import { Toaster as SonnerToaster } from 'sonner'

export function Toaster() {
  return (
    <SonnerToaster
      position="top-right"
      richColors
      closeButton
      style={{ zIndex: 100000 }}
      toastOptions={{
        classNames: {
          toast: 'font-sans !z-[100000]',
        },
      }}
    />
  )
}
