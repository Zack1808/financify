export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type CategoryKind = 'income' | 'expense'
export type Bucket = 'needs' | 'wants' | 'savings' | 'debt'
export type Frequency = 'weekly' | 'monthly' | 'yearly'

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: '12'
  }
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          display_name: string | null
          currency: string
          locale: string
          created_at: string
        }
        Insert: {
          id: string
          display_name?: string | null
          currency?: string
          locale?: string
          created_at?: string
        }
        Update: {
          id?: string
          display_name?: string | null
          currency?: string
          locale?: string
          created_at?: string
        }
        Relationships: []
      }
      categories: {
        Row: {
          id: string
          user_id: string
          name: string
          kind: CategoryKind
          bucket: Bucket | null
          system_key: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string
          name: string
          kind: CategoryKind
          bucket?: Bucket | null
          system_key?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          kind?: CategoryKind
          bucket?: Bucket | null
          system_key?: string | null
          created_at?: string
        }
        Relationships: []
      }
      recurring_transactions: {
        Row: {
          id: string
          user_id: string
          category_id: string | null
          amount_cents: number
          currency: string
          note: string | null
          frequency: Frequency
          starts_on: string
          ends_on: string | null
          added_through: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string
          category_id?: string | null
          amount_cents: number
          currency?: string
          note?: string | null
          frequency: Frequency
          starts_on: string
          ends_on?: string | null
          added_through?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          category_id?: string | null
          amount_cents?: number
          currency?: string
          note?: string | null
          frequency?: Frequency
          starts_on?: string
          ends_on?: string | null
          added_through?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'recurring_transactions_category_id_fkey'
            columns: ['category_id']
            isOneToOne: false
            referencedRelation: 'categories'
            referencedColumns: ['id']
          },
        ]
      }
      transactions: {
        Row: {
          id: string
          user_id: string
          category_id: string | null
          amount_cents: number
          currency: string
          occurred_on: string
          note: string | null
          recurring_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string
          category_id?: string | null
          amount_cents: number
          currency?: string
          occurred_on?: string
          note?: string | null
          recurring_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          category_id?: string | null
          amount_cents?: number
          currency?: string
          occurred_on?: string
          note?: string | null
          recurring_id?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'transactions_category_id_fkey'
            columns: ['category_id']
            isOneToOne: false
            referencedRelation: 'categories'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'transactions_recurring_id_fkey'
            columns: ['recurring_id']
            isOneToOne: false
            referencedRelation: 'recurring_transactions'
            referencedColumns: ['id']
          },
        ]
      }
    }
    Views: { [_ in never]: never }
    Functions: {
      add_due_recurring: {
        Args: { today: string }
        Returns: number
      }
    }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}

export type Category = Database['public']['Tables']['categories']['Row']
export type TransactionRow = Database['public']['Tables']['transactions']['Row']
export type RecurringRow = Database['public']['Tables']['recurring_transactions']['Row']
