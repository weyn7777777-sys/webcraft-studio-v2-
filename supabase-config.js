const SUPABASE_URL = "ТВОЙ_PROJECT_URL";
const SUPABASE_KEY = "ТВОЙ_PUBLISHABLE_KEY";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);
