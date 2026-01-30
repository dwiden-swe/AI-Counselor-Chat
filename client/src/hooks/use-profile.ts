import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type OnboardingRequest } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useProfile() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const profileQuery = useQuery({
    queryKey: [api.profile.get.path],
    queryFn: async () => {
      const res = await fetch(api.profile.get.path);
      if (!res.ok) throw new Error("Failed to fetch profile");
      const data = await res.json();
      // Handle null profile case
      if (!data) return null;
      return api.profile.get.responses[200].parse(data);
    },
  });

  const createProfileMutation = useMutation({
    mutationFn: async (data: OnboardingRequest) => {
      const res = await fetch(api.profile.create.path, {
        method: api.profile.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create profile");
      return api.profile.create.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.profile.get.path] });
      queryClient.invalidateQueries({ queryKey: [api.auth.me.path] }); // To update stage
      toast({ title: "Profile created!", description: "Your journey begins now." });
    },
    onError: (err) => {
      toast({ 
        title: "Error creating profile", 
        description: err.message, 
        variant: "destructive" 
      });
    },
  });

  return {
    profile: profileQuery.data,
    isLoading: profileQuery.isLoading,
    createProfile: createProfileMutation.mutate,
    isCreating: createProfileMutation.isPending,
  };
}
