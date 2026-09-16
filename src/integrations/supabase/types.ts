export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      blog_posts: {
        Row: {
          author_name: string | null
          content: string
          cover_image: string | null
          created_at: string
          excerpt: string | null
          id: string
          published_at: string | null
          seo_description: string | null
          seo_title: string | null
          slug: string
          status: string
          tags: string[]
          title: string
          updated_at: string
        }
        Insert: {
          author_name?: string | null
          content?: string
          cover_image?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          published_at?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug: string
          status?: string
          tags?: string[]
          title: string
          updated_at?: string
        }
        Update: {
          author_name?: string | null
          content?: string
          cover_image?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          published_at?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug?: string
          status?: string
          tags?: string[]
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      bundle_items: {
        Row: {
          bundle_id: string
          created_at: string
          id: string
          is_swappable: boolean
          product_id: string
          quantity: number
          role_label: string | null
          sort_order: number
        }
        Insert: {
          bundle_id: string
          created_at?: string
          id?: string
          is_swappable?: boolean
          product_id: string
          quantity?: number
          role_label?: string | null
          sort_order?: number
        }
        Update: {
          bundle_id?: string
          created_at?: string
          id?: string
          is_swappable?: boolean
          product_id?: string
          quantity?: number
          role_label?: string | null
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "bundle_items_bundle_id_fkey"
            columns: ["bundle_id"]
            isOneToOne: false
            referencedRelation: "bundles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bundle_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      bundles: {
        Row: {
          created_at: string
          description: string | null
          discount_percent: number
          id: string
          image: string | null
          is_active: boolean
          name: string
          slug: string
          sort_order: number
          tagline: string | null
          updated_at: string
          use_case: string | null
        }
        Insert: {
          created_at?: string
          description?: string | null
          discount_percent?: number
          id?: string
          image?: string | null
          is_active?: boolean
          name: string
          slug: string
          sort_order?: number
          tagline?: string | null
          updated_at?: string
          use_case?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          discount_percent?: number
          id?: string
          image?: string | null
          is_active?: boolean
          name?: string
          slug?: string
          sort_order?: number
          tagline?: string | null
          updated_at?: string
          use_case?: string | null
        }
        Relationships: []
      }
      cart_items: {
        Row: {
          cart_id: string
          created_at: string
          id: string
          product_id: string
          quantity: number
        }
        Insert: {
          cart_id: string
          created_at?: string
          id?: string
          product_id: string
          quantity?: number
        }
        Update: {
          cart_id?: string
          created_at?: string
          id?: string
          product_id?: string
          quantity?: number
        }
        Relationships: [
          {
            foreignKeyName: "cart_items_cart_id_fkey"
            columns: ["cart_id"]
            isOneToOne: false
            referencedRelation: "carts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cart_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      carts: {
        Row: {
          created_at: string
          id: string
          session_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          session_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          session_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "carts_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: true
            referencedRelation: "shopping_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          created_at: string
          description: string | null
          icon: string | null
          id: string
          name: string
          slug: string
          sort_order: number
        }
        Insert: {
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          name: string
          slug: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          name?: string
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      not_found_hits: {
        Row: {
          created_at: string
          id: string
          path: string
          referrer: string | null
          user_agent: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          path: string
          referrer?: string | null
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          path?: string
          referrer?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      product_recommendation_tags: {
        Row: {
          priority: number
          product_id: string
          tag_id: string
        }
        Insert: {
          priority?: number
          product_id: string
          tag_id: string
        }
        Update: {
          priority?: number
          product_id?: string
          tag_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_recommendation_tags_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_recommendation_tags_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "recommendation_tags"
            referencedColumns: ["id"]
          },
        ]
      }
      product_reviews: {
        Row: {
          author_email: string | null
          author_name: string
          body: string
          created_at: string
          id: string
          product_id: string
          rating: number
          status: string
          title: string | null
          updated_at: string
        }
        Insert: {
          author_email?: string | null
          author_name: string
          body?: string
          created_at?: string
          id?: string
          product_id: string
          rating: number
          status?: string
          title?: string | null
          updated_at?: string
        }
        Update: {
          author_email?: string | null
          author_name?: string
          body?: string
          created_at?: string
          id?: string
          product_id?: string
          rating?: number
          status?: string
          title?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_vehicle_compatibility: {
        Row: {
          created_at: string
          id: string
          make_id: string
          model_id: string | null
          note: string | null
          product_id: string
          year_end: number | null
          year_start: number | null
        }
        Insert: {
          created_at?: string
          id?: string
          make_id: string
          model_id?: string | null
          note?: string | null
          product_id: string
          year_end?: number | null
          year_start?: number | null
        }
        Update: {
          created_at?: string
          id?: string
          make_id?: string
          model_id?: string | null
          note?: string | null
          product_id?: string
          year_end?: number | null
          year_start?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "product_vehicle_compatibility_make_id_fkey"
            columns: ["make_id"]
            isOneToOne: false
            referencedRelation: "vehicle_makes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_vehicle_compatibility_model_id_fkey"
            columns: ["model_id"]
            isOneToOne: false
            referencedRelation: "vehicle_models"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_vehicle_compatibility_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          brand: string | null
          bundle_eligible: boolean
          category_id: string | null
          created_at: string
          description: string | null
          features: string[]
          fitment_notes: string | null
          fitment_status: string | null
          fitment_type: string
          id: string
          image: string | null
          images: Json
          installation_available: boolean
          installation_price: number | null
          is_active: boolean
          name: string
          price: number
          product_priority: number
          sale_price: number | null
          sku: string | null
          slug: string
          source_name: string
          source_url: string | null
          stock_status: string
          updated_at: string
        }
        Insert: {
          brand?: string | null
          bundle_eligible?: boolean
          category_id?: string | null
          created_at?: string
          description?: string | null
          features?: string[]
          fitment_notes?: string | null
          fitment_status?: string | null
          fitment_type?: string
          id?: string
          image?: string | null
          images?: Json
          installation_available?: boolean
          installation_price?: number | null
          is_active?: boolean
          name: string
          price: number
          product_priority?: number
          sale_price?: number | null
          sku?: string | null
          slug: string
          source_name?: string
          source_url?: string | null
          stock_status?: string
          updated_at?: string
        }
        Update: {
          brand?: string | null
          bundle_eligible?: boolean
          category_id?: string | null
          created_at?: string
          description?: string | null
          features?: string[]
          fitment_notes?: string | null
          fitment_status?: string | null
          fitment_type?: string
          id?: string
          image?: string | null
          images?: Json
          installation_available?: boolean
          installation_price?: number | null
          is_active?: boolean
          name?: string
          price?: number
          product_priority?: number
          sale_price?: number | null
          sku?: string | null
          slug?: string
          source_name?: string
          source_url?: string | null
          stock_status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      recommendation_tags: {
        Row: {
          description: string | null
          id: string
          name: string
          slug: string
        }
        Insert: {
          description?: string | null
          id?: string
          name: string
          slug: string
        }
        Update: {
          description?: string | null
          id?: string
          name?: string
          slug?: string
        }
        Relationships: []
      }
      search_logs: {
        Row: {
          budget: number | null
          created_at: string
          goals: string[]
          id: string
          make_slug: string | null
          model_slug: string | null
          query: string
          query_norm: string
          results_count: number
          source: string | null
          use_case: string | null
          year: number | null
        }
        Insert: {
          budget?: number | null
          created_at?: string
          goals?: string[]
          id?: string
          make_slug?: string | null
          model_slug?: string | null
          query: string
          query_norm: string
          results_count?: number
          source?: string | null
          use_case?: string | null
          year?: number | null
        }
        Update: {
          budget?: number | null
          created_at?: string
          goals?: string[]
          id?: string
          make_slug?: string | null
          model_slug?: string | null
          query?: string
          query_norm?: string
          results_count?: number
          source?: string | null
          use_case?: string | null
          year?: number | null
        }
        Relationships: []
      }
      shopping_sessions: {
        Row: {
          budget: number | null
          created_at: string
          id: string
          make_id: string | null
          model_id: string | null
          session_token: string
          updated_at: string
          use_case: string | null
          year: number | null
        }
        Insert: {
          budget?: number | null
          created_at?: string
          id?: string
          make_id?: string | null
          model_id?: string | null
          session_token?: string
          updated_at?: string
          use_case?: string | null
          year?: number | null
        }
        Update: {
          budget?: number | null
          created_at?: string
          id?: string
          make_id?: string | null
          model_id?: string | null
          session_token?: string
          updated_at?: string
          use_case?: string | null
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "shopping_sessions_make_id_fkey"
            columns: ["make_id"]
            isOneToOne: false
            referencedRelation: "vehicle_makes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shopping_sessions_model_id_fkey"
            columns: ["model_id"]
            isOneToOne: false
            referencedRelation: "vehicle_models"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          key: string
          label: string | null
          updated_at: string
          value: string
        }
        Insert: {
          key: string
          label?: string | null
          updated_at?: string
          value?: string
        }
        Update: {
          key?: string
          label?: string | null
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      tyre_brands: {
        Row: {
          about: string | null
          blurb: string | null
          color: string | null
          created_at: string
          founded: string | null
          hero_image: string | null
          id: string
          is_active: boolean
          logo: string | null
          name: string
          origin: string | null
          slug: string
          sort_order: number
          strengths: string[]
          tier: string
        }
        Insert: {
          about?: string | null
          blurb?: string | null
          color?: string | null
          created_at?: string
          founded?: string | null
          hero_image?: string | null
          id?: string
          is_active?: boolean
          logo?: string | null
          name: string
          origin?: string | null
          slug: string
          sort_order?: number
          strengths?: string[]
          tier?: string
        }
        Update: {
          about?: string | null
          blurb?: string | null
          color?: string | null
          created_at?: string
          founded?: string | null
          hero_image?: string | null
          id?: string
          is_active?: boolean
          logo?: string | null
          name?: string
          origin?: string | null
          slug?: string
          sort_order?: number
          strengths?: string[]
          tier?: string
        }
        Relationships: []
      }
      tyre_fitments: {
        Row: {
          created_at: string
          id: string
          is_default: boolean
          make_name: string
          make_slug: string
          model_name: string
          model_slug: string
          note: string | null
          size_id: string
          sort_order: number
          year_end: number
          year_start: number
        }
        Insert: {
          created_at?: string
          id?: string
          is_default?: boolean
          make_name: string
          make_slug: string
          model_name: string
          model_slug: string
          note?: string | null
          size_id: string
          sort_order?: number
          year_end?: number
          year_start?: number
        }
        Update: {
          created_at?: string
          id?: string
          is_default?: boolean
          make_name?: string
          make_slug?: string
          model_name?: string
          model_slug?: string
          note?: string | null
          size_id?: string
          sort_order?: number
          year_end?: number
          year_start?: number
        }
        Relationships: [
          {
            foreignKeyName: "tyre_fitments_size_id_fkey"
            columns: ["size_id"]
            isOneToOne: false
            referencedRelation: "tyre_sizes"
            referencedColumns: ["id"]
          },
        ]
      }
      tyre_sizes: {
        Row: {
          aspect: number
          created_at: string
          id: string
          rim: number
          size: string
          slug: string
          sort_order: number
          width: number
        }
        Insert: {
          aspect: number
          created_at?: string
          id?: string
          rim: number
          size: string
          slug: string
          sort_order?: number
          width: number
        }
        Update: {
          aspect?: number
          created_at?: string
          id?: string
          rim?: number
          size?: string
          slug?: string
          sort_order?: number
          width?: number
        }
        Relationships: []
      }
      tyres: {
        Row: {
          brand_id: string
          condition: string
          created_at: string
          description: string | null
          features: string[]
          id: string
          image: string | null
          is_active: boolean
          load_speed: string | null
          origin: string | null
          pattern: string | null
          price_from: number
          price_to: number | null
          size_id: string
          slug: string | null
          updated_at: string
          warranty: string | null
        }
        Insert: {
          brand_id: string
          condition?: string
          created_at?: string
          description?: string | null
          features?: string[]
          id?: string
          image?: string | null
          is_active?: boolean
          load_speed?: string | null
          origin?: string | null
          pattern?: string | null
          price_from: number
          price_to?: number | null
          size_id: string
          slug?: string | null
          updated_at?: string
          warranty?: string | null
        }
        Update: {
          brand_id?: string
          condition?: string
          created_at?: string
          description?: string | null
          features?: string[]
          id?: string
          image?: string | null
          is_active?: boolean
          load_speed?: string | null
          origin?: string | null
          pattern?: string | null
          price_from?: number
          price_to?: number | null
          size_id?: string
          slug?: string | null
          updated_at?: string
          warranty?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tyres_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "tyre_brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tyres_size_id_fkey"
            columns: ["size_id"]
            isOneToOne: false
            referencedRelation: "tyre_sizes"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      vehicle_makes: {
        Row: {
          created_at: string
          id: string
          name: string
          slug: string
          sort_order: number
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          slug: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      vehicle_models: {
        Row: {
          body_type: string
          created_at: string
          id: string
          is_featured: boolean
          make_id: string
          name: string
          seats: number
          slug: string
          sort_order: number
          year_end: number
          year_start: number
        }
        Insert: {
          body_type?: string
          created_at?: string
          id?: string
          is_featured?: boolean
          make_id: string
          name: string
          seats?: number
          slug: string
          sort_order?: number
          year_end?: number
          year_start?: number
        }
        Update: {
          body_type?: string
          created_at?: string
          id?: string
          is_featured?: boolean
          make_id?: string
          name?: string
          seats?: number
          slug?: string
          sort_order?: number
          year_end?: number
          year_start?: number
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_models_make_id_fkey"
            columns: ["make_id"]
            isOneToOne: false
            referencedRelation: "vehicle_makes"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_years: {
        Row: {
          id: string
          model_id: string
          year: number
        }
        Insert: {
          id?: string
          model_id: string
          year: number
        }
        Update: {
          id?: string
          model_id?: string
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_years_model_id_fkey"
            columns: ["model_id"]
            isOneToOne: false
            referencedRelation: "vehicle_models"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_clicks: {
        Row: {
          created_at: string
          id: string
          label: string | null
          page_path: string | null
          product_slug: string | null
          referrer: string | null
          source: string
        }
        Insert: {
          created_at?: string
          id?: string
          label?: string | null
          page_path?: string | null
          product_slug?: string | null
          referrer?: string | null
          source?: string
        }
        Update: {
          created_at?: string
          id?: string
          label?: string | null
          page_path?: string | null
          product_slug?: string | null
          referrer?: string | null
          source?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
