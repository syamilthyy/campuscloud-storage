import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://bgfcrkoabfjmxkcvyfqv.supabase.co';
const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJnZmNya29hYmZqbXhrY3Z5ZnF2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcwMDQ1NDcsImV4cCI6MjExMjU4MDU0N30.K6ln0Gy_elpeSRuSXa5FxfH3B5tWX9OP9UeF-q9-Snw';

export const STORAGE_BUCKET_NAME = 'campuscloud-files';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
