/**
 * @deprecated Supabase is no longer used by the app – it now talks to the
 * MongoDB-backed REST API in /server through src/services/apiClient.js.
 *
 * This client is kept only for the legacy implementations in
 * src/services/supabase-legacy/ and src/data/Uploader.supabase.jsx.
 * Nothing in the running app imports it.
 */
import { createClient } from "@supabase/supabase-js";
export const supabaseUrl = process.env.SUPABASE_URL;
export const supabaseKey = process.env.SUPABASE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

export default supabase;
