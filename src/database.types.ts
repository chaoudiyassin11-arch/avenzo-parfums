export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type ProductRow = {
  id: string;
  name: Json;
  notes: Json;
  price_mad: number;
  color: string;
  image_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

type ProductInsert = {
  id?: string;
  name: Json;
  notes: Json;
  price_mad: number;
  color?: string;
  image_url?: string | null;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
};

type ProductUpdate = Partial<ProductInsert>;

export type Database = {
  public: {
    Tables: {
      admin_users: {
        Row: { user_id: string; created_at: string };
        Insert: { user_id: string; created_at?: string };
        Update: { user_id?: string; created_at?: string };
        Relationships: [];
      };
      products: {
        Row: ProductRow;
        Insert: ProductInsert;
        Update: ProductUpdate;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_store_admin: { Args: Record<string, never>; Returns: boolean };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
