// Cabins now use the MongoDB API (images stored in GridFS). Legacy Supabase
// version: src/services/supabase-legacy/apiCabins.js
import { apiFetch, toFormData } from "./apiClient";

export async function getCabins() {
  try {
    return await apiFetch("/cabins");
  } catch (err) {
    console.error(err);
    throw new Error("Cabins could not be loaded");
  }
}

export async function createEditCabin(newCabin, id) {
  // `image` is either a File (new upload) or the URL string of an existing image
  const body = toFormData({
    name: newCabin.name,
    maxCapacity: newCabin.maxCapacity,
    regularPrice: newCabin.regularPrice,
    discount: newCabin.discount,
    description: newCabin.description,
    image: newCabin.image,
  });

  try {
    return await apiFetch(id ? `/cabins/${id}` : "/cabins", {
      method: id ? "PATCH" : "POST",
      body,
    });
  } catch (err) {
    console.error(err);
    throw new Error(
      id ? "Cabin could not be edited" : "Cabin could not be created"
    );
  }
}

export async function deleteCabin(id) {
  try {
    return await apiFetch(`/cabins/${id}`, { method: "DELETE" });
  } catch (err) {
    console.error(err);
    throw new Error(err.status === 409 ? err.message : "Cabin could not be deleted");
  }
}
