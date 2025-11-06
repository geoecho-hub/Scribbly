import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { 
  Scribble, 
  InsertScribble, 
  UpdateScribble, 
  Task, 
  InsertTask, 
  UpdateTask,
  SuggestedTask,
  ScribbleWithSuggestions 
} from "@shared/schema";

const API_BASE = "/api";

async function fetchJSON<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: "Request failed" }));
    throw new Error(error.message || "Request failed");
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

export function useScribbles() {
  return useQuery<ScribbleWithSuggestions[]>({
    queryKey: ["scribbles"],
    queryFn: () => fetchJSON(`${API_BASE}/scribbles`),
  });
}

export function useScribble(id: string) {
  return useQuery<Scribble>({
    queryKey: ["scribbles", id],
    queryFn: () => fetchJSON(`${API_BASE}/scribbles/${id}`),
    enabled: !!id,
  });
}

export function useCreateScribble() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: InsertScribble) =>
      fetchJSON<Scribble>(`${API_BASE}/scribbles`, {
        method: "POST",
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["scribbles"] });
    },
  });
}

export function useUpdateScribble() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateScribble }) =>
      fetchJSON<Scribble>(`${API_BASE}/scribbles/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["scribbles"] });
      queryClient.invalidateQueries({ queryKey: ["scribbles", variables.id] });
    },
  });
}

export function useDeleteScribble() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      fetchJSON<void>(`${API_BASE}/scribbles/${id}`, {
        method: "DELETE",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["scribbles"] });
    },
  });
}

export function useGenerateSummary() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      fetchJSON<Scribble>(`${API_BASE}/scribbles/${id}/generate-summary`, {
        method: "POST",
      }),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ["scribbles"] });
      queryClient.invalidateQueries({ queryKey: ["scribbles", id] });
    },
  });
}

export function useTasks() {
  return useQuery<Task[]>({
    queryKey: ["tasks"],
    queryFn: () => fetchJSON(`${API_BASE}/tasks`),
  });
}

export function useCreateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: InsertTask) =>
      fetchJSON<Task>(`${API_BASE}/tasks`, {
        method: "POST",
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTask }) =>
      fetchJSON<Task>(`${API_BASE}/tasks/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      fetchJSON<void>(`${API_BASE}/tasks/${id}`, {
        method: "DELETE",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });
}

export function useSuggestTasks() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (scribbleId: string) =>
      fetchJSON(`${API_BASE}/scribbles/${scribbleId}/suggest-tasks`, {
        method: "POST",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["scribbles"] });
    },
  });
}

export function useAcceptSuggestion() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ suggestionId, taskData }: { suggestionId: string; taskData: InsertTask }) => {
      await fetchJSON(`${API_BASE}/suggested-tasks/${suggestionId}`, {
        method: "PATCH",
        body: JSON.stringify({ accepted: true }),
      });
      return fetchJSON(`${API_BASE}/tasks`, {
        method: "POST",
        body: JSON.stringify(taskData),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["scribbles"] });
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });
}
