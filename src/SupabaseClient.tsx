import { createClient } from '@supabase/supabase-js'

const supabaseURL = 'https://ssrlmkucknucygoyfpfq.supabase.co'
const supabasekey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNzcmxta3Vja251Y3lnb3lmcGZxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM5NDYwNTIsImV4cCI6MjA2OTUyMjA1Mn0.XMCT0de3j-Zn4nanbpETe1cwG_xlFIWUHZsTKwADiXQ'

export const supabase = createClient(supabaseURL, supabasekey)