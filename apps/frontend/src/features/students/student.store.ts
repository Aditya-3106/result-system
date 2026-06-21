import { create } from "zustand";
import { studentApi } from "./student.api";
import type { Student } from "@school-result/types";
import { useUIStore } from "@/store/uiStore";
import { PaginationMeta } from "@/lib/api/client";

interface StudentFilters {
  search: string;
  status: string;
}

interface StudentState {
  items: Student[];
  meta: PaginationMeta | null;
  selected: Student | null;
  filters: StudentFilters;
  isLoading: boolean;
  isMutating: boolean;

  fetchList: (page?: number) => Promise<void>;
  setSelected: (student: Student | null) => void;
  create: (data: Partial<Student>) => Promise<boolean>;
  update: (id: string, data: Partial<Student>) => Promise<boolean>;
  remove: (id: string) => Promise<boolean>;
  setFilters: (filters: Partial<StudentFilters>) => void;
}

export const useStudentStore = create<StudentState>((set, get) => ({
  items: [],
  meta: null,
  selected: null,
  filters: { search: "", status: "" },
  isLoading: false,
  isMutating: false,

  fetchList: async (page = 1) => {
    set({ isLoading: true });
    const { filters } = get();
    const res = await studentApi.list({ page, limit: 10, ...filters });
    if (res.success) {
      set({ items: res.data, meta: res.meta, isLoading: false });
    } else {
      useUIStore.getState().pushToast({ type: "error", message: res.error.message });
      set({ isLoading: false });
    }
  },

  setSelected: (selected) => set({ selected }),

  create: async (data) => {
    set({ isMutating: true });
    const res = await studentApi.create(data);
    set({ isMutating: false });
    if (res.success) {
      useUIStore.getState().pushToast({ type: "success", message: "Student created successfully" });
      get().fetchList();
      return true;
    }
    useUIStore.getState().pushToast({ type: "error", message: res.error.message });
    return false;
  },

  update: async (id, data) => {
    set({ isMutating: true });
    const res = await studentApi.update(id, data);
    set({ isMutating: false });
    if (res.success) {
      useUIStore.getState().pushToast({ type: "success", message: "Student updated successfully" });
      get().fetchList();
      return true;
    }
    useUIStore.getState().pushToast({ type: "error", message: res.error.message });
    return false;
  },

  remove: async (id) => {
    set({ isMutating: true });
    const res = await studentApi.delete(id);
    set({ isMutating: false });
    if (res.success) {
      useUIStore.getState().pushToast({ type: "success", message: "Student deleted successfully" });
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
