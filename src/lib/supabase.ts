import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Report = {
  id: string
  company_name: string
  content: ReportContent
  created_at: string
}

export type ReportContent = {
  summary: string
  basic_info: {
    industry: string
    founded: string
    headquarters: string
    employees: string
    website: string
  }
  business: string
  financials: string
  recent_news: string[]
  risks: string
  outlook: string
}
