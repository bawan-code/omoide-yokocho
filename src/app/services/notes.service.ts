import { inject, Injectable } from '@angular/core';

import type { MediaType, NewNote, Note, NoteUpdate } from '../models/note.model';
import { baseMimeType } from '../utils/media';

import { SupabaseService } from './supabase.service';

const TABLE = 'notes';
const BUCKET = 'note-media';

/** CRUD actions for notes and upload of their media files. */
@Injectable({ providedIn: 'root' })
export class NotesService {
  private readonly supabase = inject(SupabaseService).client;

  /** Read: all notes of one user, newest first. */
  async getNotes(author: string): Promise<Note[]> {
    const { data, error } = await this.supabase
      .from(TABLE)
      .select('*')
      .eq('author', author)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data as Note[];
  }

  /** Read: a single note. */
  async getNote(id: string): Promise<Note> {
    const { data, error } = await this.supabase.from(TABLE).select('*').eq('id', id).single();
    if (error) throw error;
    return data as Note;
  }

  /** Create: save a new note. */
  async createNote(note: NewNote): Promise<Note> {
    const { data, error } = await this.supabase.from(TABLE).insert(note).select().single();
    if (error) throw error;
    return data as Note;
  }

  /** Update: change title, text or media of a note. */
  async updateNote(id: string, changes: NoteUpdate): Promise<Note> {
    const { data, error } = await this.supabase.from(TABLE).update(changes).eq('id', id).select().single();
    if (error) throw error;
    return data as Note;
  }

  /** Delete: remove a note and its media file. */
  async deleteNote(note: Note): Promise<void> {
    if (note.media_url) await this.deleteMedia(note.media_url);
    const { error } = await this.supabase.from(TABLE).delete().eq('id', note.id);
    if (error) throw error;
  }

  /** Uploads a photo, video or voice message and returns its public URL. */
  async uploadMedia(file: Blob, type: MediaType): Promise<string> {
    // "audio/webm;codecs=opus" → content type "audio/webm", extension "webm"
    const contentType = baseMimeType(file.type);
    const extension = contentType.split('/')[1] || 'bin';
    const path = `${type}/${crypto.randomUUID()}.${extension}`;
    const { error } = await this.supabase.storage.from(BUCKET).upload(path, file, { contentType });
    if (error) throw error;
    return this.supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  }

  /** Removes a media file from storage, using the path at the end of its public URL. */
  async deleteMedia(mediaUrl: string): Promise<void> {
    const path = mediaUrl.split(`/${BUCKET}/`)[1];
    if (!path) return;
    const { error } = await this.supabase.storage.from(BUCKET).remove([decodeURIComponent(path)]);
    if (error) throw error;
  }
}
