import { create } from "zustand";
import { examApi } from "./exam.api";
import type { Exam } from "@school-result/types";
import { useUIStore } from "@/store/uiStore";
import { PaginationMeta } from "@/lib/api/client";

interface ExamFilters {
  search: string;
  status: string;
}

interface ExamState {
  items: Exam[];
  meta: PaginationMeta | null;
  filters: ExamFilters;
  isLoading: boolean;
  isMutating: boolean;

  fetchList: (page?: number) => Promise<void>;
  create: (data: Partial<Exam>) => Promise<boolean>;
  update: (id: string, data: Partial<Exam>) => Promise<boolean>;
  updateStatus: (id: string, status: "DRAFT" | "PUBLISHED" | "COMPLETED") => Promise<boolean>;
  remove: (id: string) => Promise<boolean>;
  setFilters: (filters: Partial<ExamFilters>) => void;
}

export const useExamStore = create<ExamState>((set, get) => ({
  items: [],
  meta: null,
  filters: { search: "", status: "" },
  isLoading: false,
  isMutating: false,

  fetchList: async (page = 1) => {
    set({ isLoading: true });
    const { filters } = get();
    const res = await examApi.list({ page, limit: 10, ...filters });
    if (res.success) {
      set({ items: res.data, meta: res.meta, isLoading: false });
    } else {
      useUIStore.getState().pushToast({ type: "error", message: res.error.message });
      set({ isLoading: false });
    }
  },

  create: async (data) => {
    set({ isMutating: true });
    const res = await examApi.create(data);
    set({ isMutating: false });
    if (res.success) {
      useUIStore.getState().pushToast({ type: "success", message: "Exam created successfully" });
      get().fetchList();
      return true;
    }
    useUIStore.getState().pushToast({ type: "error", message: res.error.message });
    return false;
  },

  update: async (id, data) => {
    set({ isMutating: true });
    const res = await examApi.update(id, data);
    set({ isMutating: false });
    if (res.success) {
      useUIStore.getState().pushToast({ type: "success", message: "Exam updated successfully" });
      get().fetchList();
      return true;
    }
    useUIStore.getState().pushToast({ type: "error", message: res.error.message });
    return false;
  },

  updateStatus: async (id, status) => {
    set({ isMutating: true });
    const res = await examApi.updateStatus(id, status);
    set({ isMutating: false });
    if (res.success) {
      useUIStore.getState().pushToast({ type: "success", message: "Exam status updated" });
      get().fetchList();
      return true;
    }
    useUIStore.getState().pushToast({ type: "error", message: res.error.message });
    return false;
  },

  remove: async (id) => {
    set({ isMutating: true });
    const res = await examApi.delete(id);
    set({ isMutating: false });
    if (res.success) {
      useUIStore.getState().pushToast({ type: "success", message: "Exam deleted successfully" });
      get().fetchList();
      return true;
    }
    useUIStore.getState().pushToast({ type: "error", message: res.error.message });
    return false;
  },

  setFilters: (newFilters) => {
    set((state) => ({ filters: { ...state.filters, ...newFilters } }));
    get().fetchList(1);
  },
}));
