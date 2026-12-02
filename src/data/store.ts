
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { editData } from '../domain/model'
import type { Collection, Data, RecordOf, Settings } from '../domain/model'
import { createMock } from './mock'

const defaults: Settings = { shop: 'Cửa hàng của tôi', margin: 30 }
interface FruitStore {
  data: Data
  settings: Settings
  read: string[]
  save: <K extends Collection>(collection: K, id: string, entry?: RecordOf<K>) => void
  saveSettings: (settings: Settings) => void
  markRead: (ids: string[]) => void
  reset: () => void
}
export const useFruitStore = create<FruitStore>()(persist((set) => ({
  data: createMock(),
  settings: defaults,
  read: [],
  save: (collection, id, entry) => set(state => ({ data: editData(state.data, collection, id, entry) })),
  saveSettings: settings => set({ settings }),
  markRead: ids => set(state => ({ read: [...new Set([...state.read, ...ids])] })),
  reset: () => set({ data: createMock(), settings: defaults, read: [] }),
}), { name: 'fruitbi-demo-v1', partialize: ({ data, settings, read }) => ({ data, settings, read }) }))
