import { DEFAULT_END, uid, type Column, type Diagram, type End } from './model'

/** Pure edits on a diagram. Each returns a new diagram (or the same one when nothing changes). */
export const ops = {
  addTable(d: Diagram, name: string, x: number, y: number): Diagram {
    return {
      ...d,
      tables: [...d.tables, { id: uid('t'), name, x: Math.round(x), y: Math.round(y), columns: [] }],
    }
  },
  moveTable(d: Diagram, id: string, x: number, y: number): Diagram {
    return {
      ...d,
      tables: d.tables.map((t) => (t.id === id ? { ...t, x: Math.round(x), y: Math.round(y) } : t)),
    }
  },
  renameTable(d: Diagram, id: string, name: string): Diagram {
    return {
      ...d,
      tables: d.tables.map((t) => (t.id === id ? { ...t, name } : t)),
    }
  },
  removeTables(d: Diagram, ids: Set<string>): Diagram {
    if (!ids.size) return d
    return {
      tables: d.tables
        .filter((t) => !ids.has(t.id))
        .map((t) => ({
          ...t,
          columns: t.columns.map((c) => (c.fk && ids.has(c.fk) ? { ...c, fk: null } : c)),
        })),
      rels: d.rels.filter((r) => !ids.has(r.source) && !ids.has(r.target)),
    }
  },
  addColumn(d: Diagram, tableId: string, name: string): Diagram {
    const col: Column = { id: uid('c'), name, pk: false, fk: null }
    return {
      ...d,
      tables: d.tables.map((t) => (t.id === tableId ? { ...t, columns: [...t.columns, col] } : t)),
    }
  },
  updateColumn(d: Diagram, tableId: string, colId: string, patch: Partial<Column>): Diagram {
    return {
      ...d,
      tables: d.tables.map((t) =>
        t.id === tableId
          ? {
              ...t,
              columns: t.columns.map((c) => (c.id === colId ? { ...c, ...patch } : c)),
            }
          : t,
      ),
    }
  },
  removeColumn(d: Diagram, tableId: string, colId: string): Diagram {
    return {
      ...d,
      tables: d.tables.map((t) => (t.id === tableId ? { ...t, columns: t.columns.filter((c) => c.id !== colId) } : t)),
    }
  },
  /** Key badge cycle: none → PK → FK → PK+FK → none. A new FK points at a related table. */
  cycleKey(d: Diagram, tableId: string, colId: string): Diagram {
    const t = d.tables.find((x) => x.id === tableId)
    const c = t?.columns.find((x) => x.id === colId)
    if (!t || !c) return d
    const guessFk = () => {
      // By name first: student_id → Student, country_code → Country, head_doctor_id → Doctor.
      const base = c.name.toLowerCase().replace(/_(id|code|number|no)$/, '')
      const byName = d.tables.find((x) => {
        const n = x.name.toLowerCase()
        return x.id !== tableId && (base === n || base.endsWith('_' + n))
      })
      if (byName) return byName.id
      const related = d.rels.flatMap((r) => (r.source === tableId ? [r.target] : r.target === tableId ? [r.source] : []))
      return related.find((id) => id !== tableId) ?? related[0] ?? d.tables.find((x) => x.id !== tableId)?.id ?? tableId
    }
    const state = (c.pk ? 1 : 0) + (c.fk ? 2 : 0) // 0 none, 1 PK, 2 FK, 3 PK+FK
    const next = (state + 1) % 4
    return ops.updateColumn(d, tableId, colId, {
      pk: next === 1 || next === 3,
      fk: next >= 2 ? (c.fk ?? guessFk()) : null,
    })
  },
  addRel(d: Diagram, source: string, target: string): Diagram {
    return {
      ...d,
      rels: [
        ...d.rels,
        {
          id: uid('r'),
          source,
          target,
          sourceEnd: DEFAULT_END,
          targetEnd: DEFAULT_END,
        },
      ],
    }
  },
  setEnd(d: Diagram, relId: string, side: 'source' | 'target', end: End): Diagram {
    return {
      ...d,
      rels: d.rels.map((r) => (r.id === relId ? { ...r, [side === 'source' ? 'sourceEnd' : 'targetEnd']: end } : r)),
    }
  },
  removeRels(d: Diagram, ids: Set<string>): Diagram {
    return ids.size ? { ...d, rels: d.rels.filter((r) => !ids.has(r.id)) } : d
  },
}
