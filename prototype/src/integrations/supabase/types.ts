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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      agent_messages: {
        Row: {
          content: string
          created_at: string
          id: string
          role: string
          thread_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          role: string
          thread_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          role?: string
          thread_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_messages_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "agent_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_threads: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          listing_id: string
          summary: string
          user_id: string
        }
        Insert: {
          created_at?: string
          expires_at: string
          id?: string
          listing_id: string
          summary?: string
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          listing_id?: string
          summary?: string
          user_id?: string
        }
        Relationships: []
      }
      agent_usage: {
        Row: {
          count: number
          day: string
          user_id: string
        }
        Insert: {
          count?: number
          day: string
          user_id: string
        }
        Update: {
          count?: number
          day?: string
          user_id?: string
        }
        Relationships: []
      }
      api_usage: {
        Row: {
          month: string
          requests_count: number
        }
        Insert: {
          month: string
          requests_count?: number
        }
        Update: {
          month?: string
          requests_count?: number
        }
        Relationships: []
      }
      arrival_projects: {
        Row: {
          arrival_date: string
          created_at: string
          id: string
          listing_id: string
          user_id: string
        }
        Insert: {
          arrival_date: string
          created_at?: string
          id?: string
          listing_id: string
          user_id: string
        }
        Update: {
          arrival_date?: string
          created_at?: string
          id?: string
          listing_id?: string
          user_id?: string
        }
        Relationships: []
      }
      arrival_tasks: {
        Row: {
          created_at: string
          done: boolean
          due_date: string | null
          id: string
          project_id: string
          section: string
          title: string
        }
        Insert: {
          created_at?: string
          done?: boolean
          due_date?: string | null
          id?: string
          project_id: string
          section: string
          title: string
        }
        Update: {
          created_at?: string
          done?: boolean
          due_date?: string | null
          id?: string
          project_id?: string
          section?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "arrival_tasks_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "arrival_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      auth_attempts: {
        Row: {
          created_at: string
          id: number
          kind: string
          subject: string
        }
        Insert: {
          created_at?: string
          id?: number
          kind: string
          subject: string
        }
        Update: {
          created_at?: string
          id?: number
          kind?: string
          subject?: string
        }
        Relationships: []
      }
      events: {
        Row: {
          created_at: string
          id: number
          ip_hash: string | null
          name: string
          props: Json
          user_id: string | null
        }
        Insert: {
          created_at?: string
          id?: number
          ip_hash?: string | null
          name: string
          props?: Json
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: number
          ip_hash?: string | null
          name?: string
          props?: Json
          user_id?: string | null
        }
        Relationships: []
      }
      favourites: {
        Row: {
          created_at: string
          listing_id: string | null
          property_code: string
          user_id: string
        }
        Insert: {
          created_at?: string
          listing_id?: string | null
          property_code: string
          user_id: string
        }
        Update: {
          created_at?: string
          listing_id?: string | null
          property_code?: string
          user_id?: string
        }
        Relationships: []
      }
      idealista_token: {
        Row: {
          access_token: string
          expires_at: string
          id: number
        }
        Insert: {
          access_token: string
          expires_at: string
          id?: number
        }
        Update: {
          access_token?: string
          expires_at?: string
          id?: number
        }
        Relationships: []
      }
      landlord_contacts: {
        Row: {
          created_at: string
          draft_en: string
          draft_es: string
          id: string
          last_reply: string | null
          listing_id: string
          replied_at: string | null
          reply_en: string | null
          sent_at: string | null
          status: string
          user_id: string
        }
        Insert: {
          created_at?: string
          draft_en?: string
          draft_es?: string
          id?: string
          last_reply?: string | null
          listing_id: string
          replied_at?: string | null
          reply_en?: string | null
          sent_at?: string | null
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          draft_en?: string
          draft_es?: string
          id?: string
          last_reply?: string | null
          listing_id?: string
          replied_at?: string | null
          reply_en?: string | null
          sent_at?: string | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      listing_insights: {
        Row: {
          bus: Json | null
          commute_done: boolean
          commute_molina_min: number | null
          commute_tower_min: number | null
          computed_at: string
          gym: Json | null
          lat: number | null
          lng: number | null
          metro: Json | null
          property_code: string
          supermarket: Json | null
        }
        Insert: {
          bus?: Json | null
          commute_done?: boolean
          commute_molina_min?: number | null
          commute_tower_min?: number | null
          computed_at?: string
          gym?: Json | null
          lat?: number | null
          lng?: number | null
          metro?: Json | null
          property_code: string
          supermarket?: Json | null
        }
        Update: {
          bus?: Json | null
          commute_done?: boolean
          commute_molina_min?: number | null
          commute_tower_min?: number | null
          computed_at?: string
          gym?: Json | null
          lat?: number | null
          lng?: number | null
          metro?: Json | null
          property_code?: string
          supermarket?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "listing_insights_property_code_fkey"
            columns: ["property_code"]
            isOneToOne: true
            referencedRelation: "listings"
            referencedColumns: ["property_code"]
          },
        ]
      }
      listing_views: {
        Row: {
          first_viewed_at: string
          property_code: string
          user_id: string
        }
        Insert: {
          first_viewed_at?: string
          property_code: string
          user_id: string
        }
        Update: {
          first_viewed_at?: string
          property_code?: string
          user_id?: string
        }
        Relationships: []
      }
      listings: {
        Row: {
          ac_confirmed: boolean
          active: boolean
          address: string | null
          baths: number | null
          bedrooms: number | null
          description: string | null
          district: string | null
          exterior: boolean | null
          features: Json | null
          feel: string
          first_seen: string
          floor: string | null
          has_lift: boolean | null
          last_seen: string
          last_seen_sync: number | null
          lat: number | null
          lng: number | null
          municipality: string | null
          neighborhood: string | null
          num_photos: number | null
          price: number
          price_by_area: number | null
          property_code: string
          public_id: string
          show_address: boolean | null
          size_m2: number | null
          smoking_allowed: boolean | null
          source: string
          status: string | null
          tenant_gender: string | null
          thumbnail: string | null
          type: string
          url: string | null
        }
        Insert: {
          ac_confirmed?: boolean
          active?: boolean
          address?: string | null
          baths?: number | null
          bedrooms?: number | null
          description?: string | null
          district?: string | null
          exterior?: boolean | null
          features?: Json | null
          feel?: string
          first_seen?: string
          floor?: string | null
          has_lift?: boolean | null
          last_seen?: string
          last_seen_sync?: number | null
          lat?: number | null
          lng?: number | null
          municipality?: string | null
          neighborhood?: string | null
          num_photos?: number | null
          price: number
          price_by_area?: number | null
          property_code: string
          public_id?: string
          show_address?: boolean | null
          size_m2?: number | null
          smoking_allowed?: boolean | null
          source?: string
          status?: string | null
          tenant_gender?: string | null
          thumbnail?: string | null
          type: string
          url?: string | null
        }
        Update: {
          ac_confirmed?: boolean
          active?: boolean
          address?: string | null
          baths?: number | null
          bedrooms?: number | null
          description?: string | null
          district?: string | null
          exterior?: boolean | null
          features?: Json | null
          feel?: string
          first_seen?: string
          floor?: string | null
          has_lift?: boolean | null
          last_seen?: string
          last_seen_sync?: number | null
          lat?: number | null
          lng?: number | null
          municipality?: string | null
          neighborhood?: string | null
          num_photos?: number | null
          price?: number
          price_by_area?: number | null
          property_code?: string
          public_id?: string
          show_address?: boolean | null
          size_m2?: number | null
          smoking_allowed?: boolean | null
          source?: string
          status?: string | null
          tenant_gender?: string | null
          thumbnail?: string | null
          type?: string
          url?: string | null
        }
        Relationships: []
      }
      pois: {
        Row: {
          id: number
          kind: string
          lat: number
          lng: number
          name: string
          osm_id: string
          updated_at: string
        }
        Insert: {
          id?: number
          kind: string
          lat: number
          lng: number
          name?: string
          osm_id: string
          updated_at?: string
        }
        Update: {
          id?: number
          kind?: string
          lat?: number
          lng?: number
          name?: string
          osm_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          answers: Json | null
          arrival_date: string | null
          campus: string | null
          consent_ai_notes_at: string | null
          consent_data_at: string | null
          consent_email_reminders: boolean
          consent_email_reminders_at: string | null
          created_at: string
          fast_track_started_at: string | null
          first_name: string
          plan: string
          plan_source: string | null
          plan_ticks: Json
          premium_until: string | null
          preferred_language: string
          privacy_ack_at: string | null
          privacy_version: string | null
          programme: string | null
          stay_months: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          answers?: Json | null
          arrival_date?: string | null
          campus?: string | null
          consent_ai_notes_at?: string | null
          consent_data_at?: string | null
          consent_email_reminders?: boolean
          consent_email_reminders_at?: string | null
          created_at?: string
          fast_track_started_at?: string | null
          first_name?: string
          plan?: string
          plan_source?: string | null
          plan_ticks?: Json
          premium_until?: string | null
          preferred_language?: string
          privacy_ack_at?: string | null
          privacy_version?: string | null
          programme?: string | null
          stay_months?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          answers?: Json | null
          arrival_date?: string | null
          campus?: string | null
          consent_ai_notes_at?: string | null
          consent_data_at?: string | null
          consent_email_reminders?: boolean
          consent_email_reminders_at?: string | null
          created_at?: string
          fast_track_started_at?: string | null
          first_name?: string
          plan?: string
          plan_source?: string | null
          plan_ticks?: Json
          premium_until?: string | null
          preferred_language?: string
          privacy_ack_at?: string | null
          privacy_version?: string | null
          programme?: string | null
          stay_months?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      sync_log: {
        Row: {
          error: string | null
          finished_at: string | null
          id: number
          listings_found: number | null
          listings_inactive: number | null
          listings_new: number | null
          requests_used: number
          started_at: string
          success: boolean
          trigger: string | null
        }
        Insert: {
          error?: string | null
          finished_at?: string | null
          id?: number
          listings_found?: number | null
          listings_inactive?: number | null
          listings_new?: number | null
          requests_used?: number
          started_at?: string
          success?: boolean
          trigger?: string | null
        }
        Update: {
          error?: string | null
          finished_at?: string | null
          id?: number
          listings_found?: number | null
          listings_inactive?: number | null
          listings_new?: number | null
          requests_used?: number
          started_at?: string
          success?: boolean
          trigger?: string | null
        }
        Relationships: []
      }
      sync_settings: {
        Row: {
          cron_token: string
          id: number
        }
        Insert: {
          cron_token?: string
          id?: number
        }
        Update: {
          cron_token?: string
          id?: number
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      bump_agent_usage: {
        Args: { _day: string; _user: string }
        Returns: number
      }
      listing_features: {
        Args: {
          _ac: boolean
          _desc: string
          _exterior: boolean
          _lift: boolean
          _prev: Json
          _status: string
        }
        Returns: Json
      }
      nearest_pois: {
        Args: { _lat: number; _lng: number; _radius?: number }
        Returns: {
          dist_m: number
          kind: string
          lat: number
          lng: number
          name: string
        }[]
      }
      refresh_listing_features: { Args: { _codes: string[] }; Returns: number }
      reserve_idealista_request: { Args: { _cap: number }; Returns: number }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
