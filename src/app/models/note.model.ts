export type MediaType = 'image' | 'video' | 'audio';

/** A row of the `notes` table in Supabase. */
export interface Note {
  id: string;
  created_at: string;
  author: string;
  title: string;
  content: string | null;
  latitude: number;
  longitude: number;
  media_url: string | null;
  media_type: MediaType | null;
}

/** Fields needed to create a note. `id` and `created_at` are set by the database. */
export type NewNote = Omit<Note, 'id' | 'created_at'>;

/** Fields that can be changed when editing a note. The location stays the same. */
export type NoteUpdate = Partial<Pick<Note, 'title' | 'content' | 'media_url' | 'media_type'>>;
