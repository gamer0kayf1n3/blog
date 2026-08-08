import Database from 'better-sqlite3'
import * as fs from 'fs'
import * as path from 'path'

import { fileURLToPath } from 'url'
const __dirname = path.dirname(fileURLToPath(import.meta.url))

const db = new Database('blog.db', { verbose: console.log })

db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')

function initializeDatabase() { 
    try {
        const schemaPath = path.join(__dirname, 'schema.sql')
        const schema = fs.readFileSync(schemaPath, 'utf-8')
        db.exec(schema)
    } catch (error) {
        console.error('Error initializing database:', error)
        throw error
    }
}

initializeDatabase()

type UUID = string

export interface Posts {
    id: UUID,
    slug: string,
    title: string,
    content: string,
    author: string,
    description: string | null,
    image: string | null,
    created_at: string,
    updated_at: string,
    deleted_at: string | null,
}

export interface PostRevisions {
    id: UUID,
    post_id: UUID,
    title: string,
    content: string,
    description: string | null,
    image: string | null,
    edited_at: string
}

export interface Comments {
    id: UUID,
    post_id: UUID,
    author_name: string,
    content: string,
    created_at: string,
    deleted_at: string | null
}

export interface Reactions {
    id: UUID,
    post_id: UUID,
    type: 'like' | 'dislike' | 'love' | 'laugh' | 'sad' | 'angry',
    session_id: string,
    created_at: string
}

export interface PostViews {
    id: UUID,
    post_id: UUID,
    viewed_at: string
}

export interface ReadingSessions {
    reader_id: string,
    article_id: string,
    engaged_seconds: number,
    scroll_state: number,
    viewed_at: string
}

export interface Admin {
    id: number,
    password_hash: string,
    updated_at: string
}

export interface Tags {
    id: UUID,
    name: string,
    created_at: string
}

export interface PostTags {
    post_id: UUID,
    tag_id: UUID
}

export interface TopPost {
    id: UUID,
    slug: string,
    title: string,
    author: string,
    created_at: string,
    view_count: number,
    description: string
}

export interface PostMetrics {
    id: UUID,
    slug: string,
    title: string,
    description: string | null,
    created_at: string,
    deleted_at: string | null,
    views: number,
    weekviews: number,
    monthviews: number,
    reading_time: number
}

export default db