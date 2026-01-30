import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type ActionUniversityRequest } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useUniversities() {
  return useQuery({
    queryKey: [api.universities.list.path],
    queryFn: async () => {
      const res = await fetch(api.universities.list.path);
      if (!res.ok) throw new Error("Failed to fetch universities");
      return api.universities.list.responses[200].parse(await res.json());
    },
  });
}

export function useUserUniversities() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const listQuery = useQuery({
    queryKey: [api.userUniversities.list.path],
    queryFn: async () => {
      const res = await fetch(api.userUniversities.list.path);
      if (!res.ok) throw new Error("Failed to fetch your list");
      return api.userUniversities.list.responses[200].parse(await res.json());
    },
  });

  const actionMutation = useMutation({
    mutationFn: async (data: ActionUniversityRequest) => {
      const res = await fetch(api.userUniversities.action.path, {
        method: api.userUniversities.action.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update university status");
      return api.userUniversities.action.responses[200].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.userUniversities.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.auth.me.path] }); // Stage updates on lock
      
      const action = variables.status === 'locked' ? 'Locked' : 'Shortlisted';
      toast({ title: `University ${action}`, description: "Your list has been updated." });
    },
    onError: (err) => {
      toast({ 
        title: "Action failed", 
        description: err.message, 
        variant: "destructive" 
      });
    },
  });

  return {
    userUniversities: listQuery.data,
    isLoading: listQuery.isLoading,
    actionUniversity: actionMutation.mutate,
    isActionPending: actionMutation.isPending,
  };
}
