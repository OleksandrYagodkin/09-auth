import { create } from "zustand";
import { persist } from "zustand/middleware";

type Draft = {
  title: string;
  content: string;
  tag: string;
};

type NoteStore = {
  draft: Draft;
  setDraft: (note: Draft) => void;
  clearDraft: () => void;
};

const initialDraft: Draft = {
  title: "",
  content: "",
  tag: "Todo",
};

export const useNoteStore = create<NoteStore>()(
  persist(
    (set) => ({
      draft: initialDraft,

      setDraft: (note) =>
        set({
          draft: note,
        }),

      clearDraft: () =>
        set({
          draft: initialDraft,
        }),
    }),
    {
      name: "note-draft",
      partialize: (state) => ({
        draft: state.draft,
      }),
    },
  ),
);
