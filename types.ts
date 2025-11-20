export interface Flashcard {
  id: string;
  term: string;
  definition: string;
  starred?: boolean;
}

export interface Folder {
  id: string;
  name: string;
  description?: string;
  createdAt: number;
}

export interface StudySet {
  id: string;
  title: string;
  description: string;
  cards: Flashcard[];
  createdAt: number;
  folderId?: string; // Optional: if undefined, it's in the root library
}

export type ViewState = 'dashboard' | 'create' | 'study';

export interface CreateSetFormData {
  title: string;
  description: string;
  cards: Omit<Flashcard, 'id'>[];
}