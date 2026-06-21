import { create } from "zustand";

export interface Toast {
  id: string;
  title?: string;
  message: string;
  type: "success" | "error" | "info" | "warning";
}

interface UIState {
  toasts: Toast[];
  modal: React.ReactNode | null;
  drawer: React.ReactNode | null;
  
  pushToast: (toast: Omit<Toast, "id">) => void;
  removeToast: (id: string) => void;
  
  openModal: (content: React.ReactNode) => void;
  closeModal: () => void;
  
  openDrawer: (content: React.ReactNode) => void;
  closeDrawer: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  toasts: [],
  modal: null,
  drawer: null,
  
  pushToast: (toast) => {
    const id = Math.random().toString(36).substring(7);
    set((state) => ({ toasts: [...state.toasts, { ...toast, id }] }));
    setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
    }, 5000);
  },
  removeToast: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
  
  openModal: (content) => set({ modal: content }),
  closeModal: () => set({ modal: null }),
  
  openDrawer: (content) => set({ drawer: content }),
  closeDrawer: () => set({ drawer: null }),
}));
