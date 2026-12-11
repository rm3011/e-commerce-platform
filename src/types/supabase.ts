export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: number;
          email: string;
          password: string;
          name: string;
          role: 'user' | 'seller';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: number;
          email: string;
          password: string;
          name: string;
          role?: 'user' | 'seller';
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: number;
          email?: string;
          password?: string;
          name?: string;
          role?: 'user' | 'seller';
          created_at?: string;
          updated_at?: string;
        };
      };
      products: {
        Row: {
          id: number;
          name: string;
          description: string | null;
          price: number;
          original_price: number | null;
          category: string;
          images: string[];
          stock: number;
          is_new: boolean;
          seller_id: number;
          rating: number;
          reviews: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: number;
          name: string;
          description?: string | null;
          price: number;
          original_price?: number | null;
          category: string;
          images?: string[];
          stock?: number;
          is_new?: boolean;
          seller_id: number;
          rating?: number;
          reviews?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: number;
          name?: string;
          description?: string | null;
          price?: number;
          original_price?: number | null;
          category?: string;
          images?: string[];
          stock?: number;
          is_new?: boolean;
          seller_id?: number;
          rating?: number;
          reviews?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      orders: {
        Row: {
          id: number;
          order_number: string;
          user_id: number;
          user_name: string;
          user_email: string;
          total_amount: number;
          shipping_address: string;
          phone: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: number;
          order_number: string;
          user_id: number;
          user_name: string;
          user_email: string;
          total_amount: number;
          shipping_address: string;
          phone?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: number;
          order_number?: string;
          user_id?: number;
          user_name?: string;
          user_email?: string;
          total_amount?: number;
          shipping_address?: string;
          phone?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      order_items: {
        Row: {
          id: number;
          order_id: number;
          product_id: number;
          product_name: string;
          product_image: string | null;
          quantity: number;
          price: number;
          seller_id: number;
          status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
          tracking_number: string | null;
          estimated_delivery: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: number;
          order_id: number;
          product_id: number;
          product_name: string;
          product_image?: string | null;
          quantity: number;
          price: number;
          seller_id: number;
          status?: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
          tracking_number?: string | null;
          estimated_delivery?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: number;
          order_id?: number;
          product_id?: number;
          product_name?: string;
          product_image?: string | null;
          quantity?: number;
          price?: number;
          seller_id?: number;
          status?: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
          tracking_number?: string | null;
          estimated_delivery?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      order_status_history: {
        Row: {
          id: number;
          order_item_id: number;
          status: string;
          note: string | null;
          created_at: string;
        };
        Insert: {
          id?: number;
          order_item_id: number;
          status: string;
          note?: string | null;
          created_at?: string;
        };
        Update: {
          id?: number;
          order_item_id?: number;
          status?: string;
          note?: string | null;
          created_at?: string;
        };
      };
    };
  };
}