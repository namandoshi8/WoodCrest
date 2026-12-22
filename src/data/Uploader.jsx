// Re-seeds the MongoDB database with the sample data in src/data via the API.
// Legacy Supabase version: src/data/Uploader.supabase.jsx
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { apiFetch } from "../services/apiClient";
import Button from "../ui/Button";

function Uploader() {
  const [isLoading, setIsLoading] = useState(false);
  const queryClient = useQueryClient();

  async function seed(scope) {
    setIsLoading(true);
    try {
      await apiFetch("/seed", { method: "POST", body: { scope } });
      await queryClient.invalidateQueries();
      toast.success(
        scope === "all" ? "Sample data uploaded" : "Sample bookings uploaded"
      );
    } catch (err) {
      console.error(err);
      toast.error(err.message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div
      style={{
        marginTop: "auto",
        backgroundColor: "#e0e7ff",
        padding: "8px",
        borderRadius: "5px",
        textAlign: "center",
        display: "flex",
        flexDirection: "column",
        gap: "8px",
      }}
    >
      <h3>SAMPLE DATA</h3>

      <Button onClick={() => seed("all")} disabled={isLoading}>
        Upload ALL
      </Button>

      <Button onClick={() => seed("bookings")} disabled={isLoading}>
        Upload bookings ONLY
      </Button>
    </div>
  );
}

export default Uploader;
