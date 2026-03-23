/// <reference types="vite/client" />

export interface ElectronAPI {
  printReceipt: (receiptData: string) => Promise<{ success: boolean; error?: string }>
  minimizeWindow: () => Promise<void>
  maximizeWindow: () => Promise<void>
  closeWindow: () => Promise<void>
  platform: string
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI
  }
}
