import { create } from "zustand";
import { subjectApi } from "./subject.api";
import type { Subject } from "@school-result/types";
import { useUIStore } from "@/store/uiStore";
import { PaginationMeta } from "@/lib/api/client";

interface SubjectFilters {
  search: string;
}

interface SubjectState {
  items: Subject[];
  meta: PaginationMeta | null;
  filters: SubjectFilters;
  isLoading: boolean;
  isMutating: boolean;

  fetchList: (page?: number) => Promise<void>;
  create: (data: Partial<Subject>) => Promise<boolean>;
  update: (id: string, data: Partial<Subject>) => Promise<boolean>;
  remove: (id: string) => Promise<boolean>;
  setFilters: (filters: Partial<SubjectFilters>) => void;
}

export const useSubjectStore = create<SubjectState>((set, get) => ({
  items: [],
  meta: null,
  filters: { search: "" },
  isLoading: false,
  isMutating: false,

  fetchList: async (page = 1) => {
    set({ isLoading: true });
    const { filters } = get();
    const res = await subjectApi.list({ page, limit: 10, ...filters });
    if (res.success) {
      set({ items: res.data, meta: res.meta, isLoading: false });
    } else {
      useUIStore.getState().pushToast({ type: "error", message: res.error.message });
      set({ isLoading: false });
    }
  },

  create: async (data) => {
    set({ isMutating: true });
    const res = await subjectApi.create(data);
    set({ isMutating: false });
    if (res.success) {
      useUIStore.getState().pushToast({ type: "success", message: "Subject created successfully" });
      get().fetchList();
      return true;
    }
    useUIStore.getState().pushToast({ type: "error", message: res.error.message });
    return false;
  },

  update: async (id, data) => {
    set({ isMutating: true });
    const res = await subjectApi.update(id, data);
    set({ isMutating: false });
    if (res.success) {
      useUIStore.getState().pushToast({ type: "success", message: "Subject updated successfully" });
      get().fetchList();
      return true;
    }
    useUIStore.getState().pushToast({ type: "error", message: res.error.message });
    return false;
  },

  remove: async (id) => {
    set({ isMutating: true });
    const res = await subjectApi.delete(id);
    set({ isMutating: false });
    if (res.success) {
      useUIStore.getState().pushToast({ type: "success", message: "Subject deleted successfully" });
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
