import axios, { AxiosError } from "axios";

export type ApiError = AxiosError<{ error: string }>;

export const api = axios.create({
  baseURL: "https://notehub-api.goit.study",
  withCredentials: true,
});

export const nextServer = axios.create({
  baseURL: "http://localhost:3000/api",
  withCredentials: true,
});

export const deleteNote = async (noteId: string) => {
  const response = await api.delete(`/notes/${noteId}`);
  return response.data;
};
