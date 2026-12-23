import { useMutation, useQueryClient } from "@tanstack/react-query";
import { logout as logoutApi } from "../../services/apiAuth";
import { useNavigate } from "react-router-dom";
import { useBasePath } from "../../v2/useBasePath";

export function useLogout() {
  const navigate = useNavigate();
  const base = useBasePath();
  const queryClient = useQueryClient();

  const { mutate: logout, isPending: isLoading } = useMutation({
    mutationFn: logoutApi,
    onSuccess: () => {
      queryClient.removeQueries();
      navigate(`${base}/login`, { replace: true });
    },
  });

  return { logout, isLoading };
}
