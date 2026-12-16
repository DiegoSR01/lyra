import { beforeEach, describe, expect, it, vi } from 'vitest'
import { memoryDb } from '../test/memoryDb'
import { repairStoredMeta } from './repair'
import { createBookRepository } from './repository'

describe('reparación de datos guardados', () => {
  beforeEach(() => {
    const store = new Map<string, string>()
    vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v) })
  })

  it('quita autores falsos y separa el autor pegado al título, una sola vez', async () => {
    const repo = createBookRepository(await memoryDb())
    const base = { format: 'pdf' as const, hasCover: false, language: 'es', totalUnits: 1 }
    await repo.insert({ ...base, id: 'a', title: 'Psicología de las masas', author: 'SOLIDWORKS', fileHash: 'h1' })
    await repo.insert({ ...base, id: 'b', title: 'El tejido del cosmos Brian Greene', author: null, fileHash: 'h2' })
    await repo.insert({ ...base, id: 'c', title: 'Cien años de soledad', author: 'Gabriel García Márquez', fileHash: 'h3' })
    await repairStoredMeta(repo)
    expect(await repo.get('a')).toMatchObject({ title: 'Psicología de las masas', author: null })
    expect(await repo.get('b')).toMatchObject({ title: 'El tejido del cosmos', author: 'Brian Greene' })
    expect(await repo.get('c')).toMatchObject({ title: 'Cien años de soledad', author: 'Gabriel García Márquez' })
    const spy = vi.spyOn(repo, 'list')
    await repairStoredMeta(repo)
    expect(spy).not.toHaveBeenCalled()
  })
})
