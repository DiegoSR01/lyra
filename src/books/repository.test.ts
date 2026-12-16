import { beforeEach, describe, expect, it } from 'vitest'
import { memoryDb } from '../test/memoryDb'
import { createBookRepository, type BookRepository, type NewBook } from './repository'

const book = (over: Partial<NewBook> = {}): NewBook => ({
  id: 'b1',
  title: "Cien años de soledad: 'edición' \"especial\"",
  author: 'Gabriel García Márquez',
  format: 'epub',
  fileHash: 'hash-1',
  hasCover: true,
  language: 'es',
  totalUnits: 0,
  ...over,
})

describe('repositorio de libros', () => {
  let repo: BookRepository
  beforeEach(async () => {
    repo = createBookRepository(await memoryDb())
  })

  it('guarda y recupera un libro con comillas y acentos en el título', async () => {
    await repo.insert(book())
    const b = await repo.get('b1')
    expect(b?.title).toBe("Cien años de soledad: 'edición' \"especial\"")
    expect(b?.hasCover).toBe(true)
    expect(b?.progress).toBe(0)
  })

  it('encuentra libros repetidos por su firma', async () => {
    await repo.insert(book())
    expect((await repo.findByHash('hash-1'))?.id).toBe('b1')
    expect(await repo.findByHash('otra')).toBeNull()
  })

  it('guarda el progreso y lo actualiza sin duplicar', async () => {
    await repo.insert(book())
    await repo.saveProgress('b1', 'epubcfi(/6/4)', 0.1)
    await repo.saveProgress('b1', 'epubcfi(/6/8)', 0.42)
    const b = await repo.get('b1')
    expect(b?.locator).toBe('epubcfi(/6/8)')
    expect(b?.progress).toBeCloseTo(0.42)
  })

  it('limita el progreso entre 0 y 1', async () => {
    await repo.insert(book())
    await repo.saveProgress('b1', 'page:9', 3)
    expect((await repo.get('b1'))?.progress).toBe(1)
    await repo.saveProgress('b1', 'page:1', Number.NaN)
    expect((await repo.get('b1'))?.progress).toBe(0)
  })

  it('suma tiempo de lectura', async () => {
    await repo.insert(book())
    await repo.saveProgress('b1', 'page:1', 0)
    await repo.addReadingTime('b1', 30)
    await repo.addReadingTime('b1', 45.4)
    expect((await repo.get('b1'))?.readingSeconds).toBe(75)
  })

  it('ordena por lectura más reciente', async () => {
    await repo.insert(book({ id: 'a', fileHash: 'a' }))
    await repo.insert(book({ id: 'b', fileHash: 'b' }))
    await new Promise((r) => setTimeout(r, 5))
    await repo.saveProgress('a', 'page:2', 0.2)
    expect((await repo.list()).map((b) => b.id)).toEqual(['a', 'b'])
  })

  it('al borrar un libro se va su progreso', async () => {
    await repo.insert(book())
    await repo.saveProgress('b1', 'page:3', 0.3)
    await repo.remove('b1')
    expect(await repo.list()).toEqual([])
  })
})
