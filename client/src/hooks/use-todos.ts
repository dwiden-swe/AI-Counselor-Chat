import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useTodos() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const listQuery = useQuery({
    queryKey: [api.todos.list.path],
    queryFn: async () => {
      const res = await fetch(api.todos.list.path);
      if (!res.ok) throw new Error("Failed to fetch tasks");
      return api.todos.list.responses[200].parse(await res.json());
    },
  });

  const toggleMutation = useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.todos.toggle.path, { id });
      const res = await fetch(url, {
        method: api.todos.toggle.method,
      });
      if (!res.ok) throw new Error("Failed to toggle task");
      return api.todos.toggle.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.todos.list.path] });
    },
  });

  const generateMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(api.todos.generate.path, {
        method: api.todos.generate.method,
      });
      if (!res.ok) throw new Error("Failed to generate tasks");
      return api.todos.generate.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.todos.list.path] });
      toast({ title: "Tasks Generated", description: "Your application roadmap is ready." });
    },
  });

  return {
    todos: listQuery.data,
    isLoading: listQuery.isLoading,
    toggleTodo: toggleMutation.mutate,
    generateTodos: generateMutation.mutate,
    isGenerating: generateMutation.isPending,
  };
}
