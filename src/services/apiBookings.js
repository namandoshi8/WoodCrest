// Bookings now use the MongoDB API. Legacy Supabase version:
// src/services/supabase-legacy/apiBookings.js
import { apiFetch } from "./apiClient";
import { PAGE_SIZE } from "../utils/constants";

export async function getBookings({ filter, sortBy, page }) {
  try {
    return await apiFetch("/bookings", {
      query: {
        filterField: filter?.field,
        filterValue: filter?.value,
        filterMethod: filter?.method,
        sortBy: !sortBy
          ? undefined
          : sortBy.direction
            ? `${sortBy.field}-${sortBy.direction}`
            : sortBy.field,
        page,
        pageSize: page ? PAGE_SIZE : undefined,
      },
    }); // { data, count }
  } catch (err) {
    console.error(err);
    throw new Error("Bookings could not be loaded");
  }
}

export async function getBooking(id) {
  try {
    return await apiFetch(`/bookings/${id}`);
  } catch (err) {
    console.error(err);
    throw new Error("Booking not found");
  }
}

// Returns all BOOKINGS that were created after the given date. Useful to get bookings created in the last 30 days, for example.
// date: ISOString
export async function getBookingsAfterDate(date) {
  try {
    return await apiFetch("/bookings/after", { query: { date } });
  } catch (err) {
    console.error(err);
    throw new Error("Bookings could not get loaded");
  }
}

// Returns all STAYS that were created after the given date
export async function getStaysAfterDate(date) {
  try {
    return await apiFetch("/bookings/stays-after", { query: { date } });
  } catch (err) {
    console.error(err);
    throw new Error("Bookings could not get loaded");
  }
}

// Activity means that there is a check in or a check out today
export async function getStaysTodayActivity() {
  try {
    return await apiFetch("/bookings/today-activity");
  } catch (err) {
    console.error(err);
    throw new Error("Bookings could not get loaded");
  }
}

export async function updateBooking(id, obj) {
  try {
    return await apiFetch(`/bookings/${id}`, { method: "PATCH", body: obj });
  } catch (err) {
    console.error(err);
    throw new Error("Booking could not be updated");
  }
}

export async function deleteBooking(id) {
  try {
    return await apiFetch(`/bookings/${id}`, { method: "DELETE" });
  } catch (err) {
    console.error(err);
    throw new Error("Booking could not be deleted");
  }
}
