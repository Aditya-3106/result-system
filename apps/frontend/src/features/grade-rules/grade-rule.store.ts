import { create } from "zustand";
import { gradeRuleApi } from "./grade-rule.api";
import type { GradeRule } from "@school-result/types";
import { useUIStore } from "@/store/uiStore";

interface GradeRuleState {
  items: GradeRule[];
  isLoading: boolean;
  isMutating: boolean;

  fetchList: () => Promise<void>;
  create: (data: Partial<GradeRule>) => Promise<boolean>;
  update: (id: string, data: Partial<GradeRule>) => Promise<boolean>;
  remove: (id: string) => Promise<boolean>;
}

export const useGradeRuleStore = create<GradeRuleState>((set, get) => ({
  items: [],
  isLoading: false,
  isMutating: false,

  fetchList: async () => {
    set({ isLoading: true });
    const res = await gradeRuleApi.list();
    if (res.success) {
      set({ items: res.data, isLoading: false });
    } else {
      useUIStore.getState().pushToast({ type: "error", message: res.error.message });
      set({ isLoading: false });
    }
  },

  create: async (data) => {
    set({ isMutating: true });
    const res = await gradeRuleApi.create(data);
    set({ isMutating: false });
    if (res.success) {
      useUIStore.getState().pushToast({ type: "success", message: "Grade Rule created successfully" });
      get().fetchList();
      return true;
    }
    useUIStore.getState().pushToast({ type: "error", message: res.error.message });
    return false;
  },

  update: async (id, data) => {
    set({ isMutating: true });
    const res = await gradeRuleApi.update(id, data);
    set({ isMutating: false });
    if (res.success) {
      useUIStore.getState().pushToast({ type: "success", message: "Grade Rule updated successfully" });
      get().fetchList();
      return true;
    }
    useUIStore.getState().pushToast({ type: "error", message: res.error.message });
    return false;
  },

  remove: async (id) => {
    set({ isMutating: true });
    const res = await gradeRuleApi.delete(id);
    set({ isMutating: false });
    if (res.success) {
      useUIStore.getState().pushToast({ type: "success", message: "Grade Rule deleted successfully" });
      get().fetchList();
      return true;
    }
    useUIStore.getState().pushToast({ type: "error", message: res.error.message });
    return false;
  },
}));
