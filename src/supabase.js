import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://pqjhwxdxotcvzrbnclle.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBxamh3eGR4b3RjdnpyYm5jbGxlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk2MjY3NzYsImV4cCI6MjA5NTIwMjc3Nn0.X9Azxs3xpO0dNvlHy2FZ6ReCrqyY5K80y3_k8shdPTo';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
