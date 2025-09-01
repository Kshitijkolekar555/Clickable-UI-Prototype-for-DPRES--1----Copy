// For browser environment - these would be set during build/deployment
export const projectId = (typeof window !== 'undefined' && (window as any).SUPABASE_PROJECT_ID) || 
                          (typeof process !== 'undefined' && process.env?.SUPABASE_PROJECT_ID) || 
                          'dpres-demo-project';

export const publicAnonKey = (typeof window !== 'undefined' && (window as any).SUPABASE_ANON_KEY) || 
                             (typeof process !== 'undefined' && process.env?.SUPABASE_ANON_KEY) || 
                             'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.demo-anon-key';