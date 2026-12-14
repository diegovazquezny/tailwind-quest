import { createContext, useContext } from 'react'
import type { Diagram, End } from '../model'
import type { Notation } from '../notation'

export interface Picker {
  relId: string
  side: 'source' | 'target'
}

export interface ErdCtx {
  diagram: Diagram
  notation: Notation
  /** Sandbox: names can be typed. Levels: names come from the tray. */
  editableNames: boolean
  picker: Picker | null
  setPicker: (p: Picker | null) => void
  setEnd: (relId: string, side: 'source' | 'target', end: End) => void
  removeRel: (relId: string) => void
  cycleKey: (tableId: string, colId: string) => void
  setFk: (tableId: string, colId: string, fk: string) => void
  removeColumn: (tableId: string, colId: string) => void
  removeTable: (tableId: string) => void
  addColumn: (tableId: string) => void
  renameTable: (tableId: string, name: string) => void
  renameColumn: (tableId: string, colId: string, name: string) => void
}

export const ErdContext = createContext<ErdCtx | null>(null)
export const useErd = () => {
  const c = useContext(ErdContext)
  if (!c) throw new Error('useErd outside ErdContext')
  return c
}

export const DRAG_NAME = 'application/x-erd-name'
export const DRAG_END = 'application/x-erd-end'
