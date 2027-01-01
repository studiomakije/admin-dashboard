import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://uybxzlnjjbuukuyplghf.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV5Ynh6bG5qamJ1dWt1eXBsZ2hmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTE3MDI5OTksImV4cCI6MjEwNzI3ODk5OX0.Ck9H_XAMLIQqgJiJK6NfcMDMwOGuxKPkaFwtMX14yRI';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});

