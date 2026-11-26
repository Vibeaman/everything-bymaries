// Placeholder types matching what the app uses today.
// Replace by running: npx supabase gen types typescript --project-id <ref> > src/integrations/supabase/types.ts
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      product_photo_sets: {
        Row: { product_id: string; photos: Json; description: string | null; updated_at: string };
        Insert: { product_id: string; photos?: Json; description?: string | null; updated_at?: string };
        Update: { product_id?: string; photos?: Json; description?: string | null; updated_at?: string };
        Relationships: [];
      };
      catalog_categories: {
        Row: { slug: string; name: string; tagline: string; uses_sizes: boolean; created_at: string };
        Insert: { slug: string; name: string; tagline?: string; uses_sizes?: boolean; created_at?: string };
        Update: { slug?: string; name?: string; tagline?: string; uses_sizes?: boolean; created_at?: string };
        Relationships: [];
      };
      catalog_products: {
        Row: { id: string; name: string; category: string; description: string; tags: string[]; created_at: string };
        Insert: { id: string; name: string; category: string; description?: string; tags?: string[]; created_at?: string };
        Update: { id?: string; name?: string; category?: string; description?: string; tags?: string[]; created_at?: string };
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
