import { getDatabase } from '../db/database'
import { createBookRepository, type BookRepository } from './repository'

let repo: Promise<BookRepository> | null = null
export const getBookRepository = () => (repo ??= getDatabase().then(createBookRepository))
