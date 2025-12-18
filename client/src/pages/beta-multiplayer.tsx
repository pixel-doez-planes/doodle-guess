import { useQuery } from "@tanstack/react-query";

export default function Multiplayer() {
  const { data, isLoading } = useQuery({
    queryKey: ["multiplayer"],
    queryFn: async () => {
      const response = await fetch("/api/multiplayer");
      return response.json();
    },
  })
}