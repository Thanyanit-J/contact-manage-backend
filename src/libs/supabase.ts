import { createClient } from "@supabase/supabase-js"

const { supabase_url, supabase_secret_key } = process.env

export const supabase = createClient(supabase_url!, supabase_secret_key!)
