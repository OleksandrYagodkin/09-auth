import type { Note } from "@/types/note";
import type { User } from "@/types/user";
import { api } from "./api";

interface FetchNotesResponse {
  notes: Note[];
  totalPages: number;
}

interface CreateNoteRequest {
  title: string;
  content: string;
  tag: string;
}

interface AuthRequest {
  email: string;
  password: string;
}

interface UpdateUserRequest {
  username: string;
}

export const fetchNotes = async (
  searchQuery: string,
  page: number,
  tag?: string,
): Promise<FetchNotesResponse> => {
  const response = await api.get<FetchNotesResponse>("/notes", {
    params: {
      search: searchQuery,
      page,
      perPage: 12,
      tag,
    },
  });

  return response.data;
};

export const fetchNoteById = async (id: string): Promise<Note> => {
  const response = await api.get<Note>(`/notes/${id}`);

  return response.data;
};

export const createNote = async (note: CreateNoteRequest): Promise<Note> => {
  const response = await api.post<Note>("/notes", note);

  return response.data;
};

export const deleteNote = async (id: string): Promise<Note> => {
  const response = await api.delete<Note>(`/notes/${id}`);

  return response.data;
};

export const register = async (data: AuthRequest): Promise<User> => {
  const response = await api.post<User>("/auth/register", data);

  return response.data;
};

export const login = async (data: AuthRequest): Promise<User> => {
  const response = await api.post<User>("/auth/login", data);

  return response.data;
};

export const logout = async (): Promise<void> => {
  await api.post("/auth/logout");
};

export const checkSession = async (): Promise<User | null> => {
  const response = await api.get<User | null>("/auth/session");

  return response.data;
};

export const getMe = async (): Promise<User> => {
  const response = await api.get<User>("/users/me");

  return response.data;
};

export const updateMe = async (data: UpdateUserRequest): Promise<User> => {
  const response = await api.patch<User>("/users/me", data);

  return response.data;
};
