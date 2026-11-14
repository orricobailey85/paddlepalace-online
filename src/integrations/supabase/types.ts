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
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      areas: {
        Row: {
          id: string
          name: string
          province_id: string
        }
        Insert: {
          id?: string
          name: string
          province_id: string
        }
        Update: {
          id?: string
          name?: string
          province_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "areas_province_id_fkey"
            columns: ["province_id"]
            isOneToOne: false
            referencedRelation: "provinces"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_events: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          details: Json | null
          entity: string
          entity_id: string | null
          id: string
        }
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          details?: Json | null
          entity: string
          entity_id?: string | null
          id?: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          details?: Json | null
          entity?: string
          entity_id?: string | null
          id?: string
        }
        Relationships: []
      }
      bookings: {
        Row: {
          area_id: string | null
          completed_at: string | null
          court_id: string | null
          created_at: string
          customer_id: string
          hour: number
          id: string
          message: string | null
          play_date: string
          player_id: string
          proposed_rate: number
          rate: number
          responded_at: string | null
          status: Database["public"]["Enums"]["booking_status"]
          updated_at: string
        }
        Insert: {
          area_id?: string | null
          completed_at?: string | null
          court_id?: string | null
          created_at?: string
          customer_id: string
          hour: number
          id?: string
          message?: string | null
          play_date: string
          player_id: string
          proposed_rate: number
          rate: number
          responded_at?: string | null
          status?: Database["public"]["Enums"]["booking_status"]
          updated_at?: string
        }
        Update: {
          area_id?: string | null
          completed_at?: string | null
          court_id?: string | null
          created_at?: string
          customer_id?: string
          hour?: number
          id?: string
          message?: string | null
          play_date?: string
          player_id?: string
          proposed_rate?: number
          rate?: number
          responded_at?: string | null
          status?: Database["public"]["Enums"]["booking_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookings_area_id_fkey"
            columns: ["area_id"]
            isOneToOne: false
            referencedRelation: "areas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_court_id_fkey"
            columns: ["court_id"]
            isOneToOne: false
            referencedRelation: "courts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      cities: {
        Row: {
          id: string
          name: string
          province_id: string
          sort_order: number
        }
        Insert: {
          id?: string
          name: string
          province_id: string
          sort_order?: number
        }
        Update: {
          id?: string
          name?: string
          province_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "cities_province_id_fkey"
            columns: ["province_id"]
            isOneToOne: false
            referencedRelation: "provinces"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          handled: boolean
          id: string
          message: string
          name: string
          topic: string | null
        }
        Insert: {
          created_at?: string
          email: string
          handled?: boolean
          id?: string
          message: string
          name: string
          topic?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          handled?: boolean
          id?: string
          message?: string
          name?: string
          topic?: string | null
        }
        Relationships: []
      }
      courts: {
        Row: {
          address: string | null
          city_id: string
          id: string
          is_active: boolean
          name: string
          province_id: string
          sort_order: number
        }
        Insert: {
          address?: string | null
          city_id: string
          id?: string
          is_active?: boolean
          name: string
          province_id: string
          sort_order?: number
        }
        Update: {
          address?: string | null
          city_id?: string
          id?: string
          is_active?: boolean
          name?: string
          province_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "courts_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "courts_province_id_fkey"
            columns: ["province_id"]
            isOneToOne: false
            referencedRelation: "provinces"
            referencedColumns: ["id"]
          },
        ]
      }
      drop_notifications: {
        Row: {
          created_at: string
          email: string
          id: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          user_id?: string | null
        }
        Relationships: []
      }
      drop_products: {
        Row: {
          created_at: string
          description: string | null
          drop_id: string
          id: string
          image_url: string | null
          name: string
          price: number
          sort_order: number
          status: string
          stock: number | null
        }
        Insert: {
          created_at?: string
          description?: string | null
          drop_id: string
          id?: string
          image_url?: string | null
          name: string
          price?: number
          sort_order?: number
          status?: string
          stock?: number | null
        }
        Update: {
          created_at?: string
          description?: string | null
          drop_id?: string
          id?: string
          image_url?: string | null
          name?: string
          price?: number
          sort_order?: number
          status?: string
          stock?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "drop_products_drop_id_fkey"
            columns: ["drop_id"]
            isOneToOne: false
            referencedRelation: "drops"
            referencedColumns: ["id"]
          },
        ]
      }
      drops: {
        Row: {
          code: string
          created_at: string
          description: string | null
          ends_at: string
          id: string
          is_active: boolean
          starts_at: string
          title: string
        }
        Insert: {
          code: string
          created_at?: string
          description?: string | null
          ends_at: string
          id?: string
          is_active?: boolean
          starts_at?: string
          title: string
        }
        Update: {
          code?: string
          created_at?: string
          description?: string | null
          ends_at?: string
          id?: string
          is_active?: boolean
          starts_at?: string
          title?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          id: string
          link: string | null
          read_at: string | null
          title: string
          user_id: string
        }
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          link?: string | null
          read_at?: string | null
          title: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          link?: string | null
          read_at?: string | null
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      player_areas: {
        Row: {
          area_id: string
          player_id: string
        }
        Insert: {
          area_id: string
          player_id: string
        }
        Update: {
          area_id?: string
          player_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "player_areas_area_id_fkey"
            columns: ["area_id"]
            isOneToOne: false
            referencedRelation: "areas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "player_areas_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      player_availability: {
        Row: {
          hour: number
          player_id: string
          weekday: number
        }
        Insert: {
          hour: number
          player_id: string
          weekday: number
        }
        Update: {
          hour?: number
          player_id?: string
          weekday?: number
        }
        Relationships: [
          {
            foreignKeyName: "player_availability_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      player_courts: {
        Row: {
          court_id: string
          player_id: string
        }
        Insert: {
          court_id: string
          player_id: string
        }
        Update: {
          court_id?: string
          player_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "player_courts_court_id_fkey"
            columns: ["court_id"]
            isOneToOne: false
            referencedRelation: "courts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "player_courts_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      player_payout_accounts: {
        Row: {
          created_at: string
          details_submitted: boolean
          onboarding_status: Database["public"]["Enums"]["payout_onboarding_status"]
          payouts_enabled: boolean
          player_id: string
          requirements_due: string[]
          stripe_account_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          details_submitted?: boolean
          onboarding_status?: Database["public"]["Enums"]["payout_onboarding_status"]
          payouts_enabled?: boolean
          player_id: string
          requirements_due?: string[]
          stripe_account_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          details_submitted?: boolean
          onboarding_status?: Database["public"]["Enums"]["payout_onboarding_status"]
          payouts_enabled?: boolean
          player_id?: string
          requirements_due?: string[]
          stripe_account_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "player_payout_accounts_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: true
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      player_reports: {
        Row: {
          admin_note: string | null
          created_at: string
          details: string | null
          id: string
          player_id: string
          reason: string
          reporter_id: string
          status: Database["public"]["Enums"]["report_status"]
        }
        Insert: {
          admin_note?: string | null
          created_at?: string
          details?: string | null
          id?: string
          player_id: string
          reason: string
          reporter_id: string
          status?: Database["public"]["Enums"]["report_status"]
        }
        Update: {
          admin_note?: string | null
          created_at?: string
          details?: string | null
          id?: string
          player_id?: string
          reason?: string
          reporter_id?: string
          status?: Database["public"]["Enums"]["report_status"]
        }
        Relationships: [
          {
            foreignKeyName: "player_reports_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      player_verifications: {
        Row: {
          consent_at: string
          created_at: string
          email_status: Database["public"]["Enums"]["verification_status"]
          id: string
          id_number_hash: string
          id_number_last4: string
          id_status: Database["public"]["Enums"]["verification_status"]
          mobile_status: Database["public"]["Enums"]["verification_status"]
          photo_status: Database["public"]["Enums"]["verification_status"]
          player_id: string
          review_note: string | null
          reviewed_by: string | null
          updated_at: string
          user_id: string
          verified_at: string | null
        }
        Insert: {
          consent_at?: string
          created_at?: string
          email_status?: Database["public"]["Enums"]["verification_status"]
          id?: string
          id_number_hash: string
          id_number_last4: string
          id_status?: Database["public"]["Enums"]["verification_status"]
          mobile_status?: Database["public"]["Enums"]["verification_status"]
          photo_status?: Database["public"]["Enums"]["verification_status"]
          player_id: string
          review_note?: string | null
          reviewed_by?: string | null
          updated_at?: string
          user_id: string
          verified_at?: string | null
        }
        Update: {
          consent_at?: string
          created_at?: string
          email_status?: Database["public"]["Enums"]["verification_status"]
          id?: string
          id_number_hash?: string
          id_number_last4?: string
          id_status?: Database["public"]["Enums"]["verification_status"]
          mobile_status?: Database["public"]["Enums"]["verification_status"]
          photo_status?: Database["public"]["Enums"]["verification_status"]
          player_id?: string
          review_note?: string | null
          reviewed_by?: string | null
          updated_at?: string
          user_id?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "player_verifications_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: true
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      players: {
        Row: {
          admin_note: string | null
          bio: string | null
          city_id: string | null
          contact_email: string | null
          created_at: string
          date_of_birth: string | null
          experience_years: number
          first_name: string | null
          full_name: string
          games_completed: number
          games_played: number
          id: string
          mobile_number: string | null
          photo_url: string | null
          playing_style: Database["public"]["Enums"]["playing_style"]
          preferred_position: Database["public"]["Enums"]["preferred_position"]
          province_id: string | null
          rate: number
          skill_level: Database["public"]["Enums"]["skill_level"]
          starting_offer: number
          status: Database["public"]["Enums"]["player_status"]
          submitted_at: string | null
          surname: string | null
          updated_at: string
          user_id: string
          verification_status: Database["public"]["Enums"]["verification_status"]
        }
        Insert: {
          admin_note?: string | null
          bio?: string | null
          city_id?: string | null
          contact_email?: string | null
          created_at?: string
          date_of_birth?: string | null
          experience_years?: number
          first_name?: string | null
          full_name: string
          games_completed?: number
          games_played?: number
          id?: string
          mobile_number?: string | null
          photo_url?: string | null
          playing_style?: Database["public"]["Enums"]["playing_style"]
          preferred_position?: Database["public"]["Enums"]["preferred_position"]
          province_id?: string | null
          rate?: number
          skill_level?: Database["public"]["Enums"]["skill_level"]
          starting_offer?: number
          status?: Database["public"]["Enums"]["player_status"]
          submitted_at?: string | null
          surname?: string | null
          updated_at?: string
          user_id: string
          verification_status?: Database["public"]["Enums"]["verification_status"]
        }
        Update: {
          admin_note?: string | null
          bio?: string | null
          city_id?: string | null
          contact_email?: string | null
          created_at?: string
          date_of_birth?: string | null
          experience_years?: number
          first_name?: string | null
          full_name?: string
          games_completed?: number
          games_played?: number
          id?: string
          mobile_number?: string | null
          photo_url?: string | null
          playing_style?: Database["public"]["Enums"]["playing_style"]
          preferred_position?: Database["public"]["Enums"]["preferred_position"]
          province_id?: string | null
          rate?: number
          skill_level?: Database["public"]["Enums"]["skill_level"]
          starting_offer?: number
          status?: Database["public"]["Enums"]["player_status"]
          submitted_at?: string | null
          surname?: string | null
          updated_at?: string
          user_id?: string
          verification_status?: Database["public"]["Enums"]["verification_status"]
        }
        Relationships: [
          {
            foreignKeyName: "players_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "players_province_id_fkey"
            columns: ["province_id"]
            isOneToOne: false
            referencedRelation: "provinces"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      provinces: {
        Row: {
          id: string
          name: string
          sort_order: number
        }
        Insert: {
          id?: string
          name: string
          sort_order?: number
        }
        Update: {
          id?: string
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      reviews: {
        Row: {
          author_id: string
          author_name: string | null
          booking_id: string | null
          comment: string | null
          created_at: string
          id: string
          player_id: string
          rating: number
        }
        Insert: {
          author_id: string
          author_name?: string | null
          booking_id?: string | null
          comment?: string | null
          created_at?: string
          id?: string
          player_id: string
          rating: number
        }
        Update: {
          author_id?: string
          author_name?: string | null
          booking_id?: string | null
          comment?: string | null
          created_at?: string
          id?: string
          player_id?: string
          rating?: number
        }
        Relationships: [
          {
            foreignKeyName: "reviews_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      stripe_events: {
        Row: {
          account_id: string | null
          id: string
          processed_at: string
          type: string
        }
        Insert: {
          account_id?: string | null
          id: string
          processed_at?: string
          type: string
        }
        Update: {
          account_id?: string | null
          id?: string
          processed_at?: string
          type?: string
        }
        Relationships: []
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
      wallet_ledger: {
        Row: {
          amount: number
          booking_id: string | null
          created_at: string
          description: string | null
          id: string
          player_id: string
          status: Database["public"]["Enums"]["ledger_status"]
          updated_at: string
        }
        Insert: {
          amount: number
          booking_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          player_id: string
          status?: Database["public"]["Enums"]["ledger_status"]
          updated_at?: string
        }
        Update: {
          amount?: number
          booking_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          player_id?: string
          status?: Database["public"]["Enums"]["ledger_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_ledger_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wallet_ledger_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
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
      player_experience_level: {
        Args: { _games_completed: number }
        Returns: string
      }
      player_marketplace_rating: {
        Args: { _player_id: string }
        Returns: number
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
      booking_status:
        | "pending"
        | "confirmed"
        | "completed"
        | "cancelled"
        | "declined"
      ledger_status: "pending" | "available" | "paid" | "reversed"
      payout_onboarding_status:
        | "not_started"
        | "pending"
        | "restricted"
        | "enabled"
      player_status:
        | "draft"
        | "submitted"
        | "under_review"
        | "approved"
        | "rejected"
      playing_style:
        | "Social / Fun"
        | "Defensive Wall"
        | "Tactical"
        | "Aggressive"
        | "All-Rounder"
      preferred_position: "Left" | "Right" | "Either"
      report_status: "open" | "reviewing" | "resolved" | "dismissed"
      skill_level: "Beginner" | "Intermediate" | "Advanced"
      verification_status: "unverified" | "pending" | "verified" | "rejected"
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
      booking_status: [
        "pending",
        "confirmed",
        "completed",
        "cancelled",
        "declined",
      ],
      ledger_status: ["pending", "available", "paid", "reversed"],
      payout_onboarding_status: [
        "not_started",
        "pending",
        "restricted",
        "enabled",
      ],
      player_status: [
        "draft",
        "submitted",
        "under_review",
        "approved",
        "rejected",
      ],
      playing_style: [
        "Social / Fun",
        "Defensive Wall",
        "Tactical",
        "Aggressive",
        "All-Rounder",
      ],
      preferred_position: ["Left", "Right", "Either"],
      report_status: ["open", "reviewing", "resolved", "dismissed"],
      skill_level: ["Beginner", "Intermediate", "Advanced"],
      verification_status: ["unverified", "pending", "verified", "rejected"],
    },
  },
} as const
