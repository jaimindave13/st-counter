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
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      activity_logs: {
        Row: {
          action: string
          created_at: string
          entity_id: string | null
          entity_table: string | null
          id: string
          metadata: Json | null
          shop_id: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string
          entity_id?: string | null
          entity_table?: string | null
          id?: string
          metadata?: Json | null
          shop_id?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          entity_id?: string | null
          entity_table?: string | null
          id?: string
          metadata?: Json | null
          shop_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "activity_logs_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "dashboard_today"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "activity_logs_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      brands: {
        Row: {
          created_at: string
          id: string
          name: string
          shop_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          shop_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          shop_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "brands_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "dashboard_today"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "brands_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      customers: {
        Row: {
          created_at: string
          created_by: string | null
          deleted_at: string | null
          id: string
          name: string
          notes: string | null
          phone: string
          shop_id: string
          updated_at: string
          vehicle: string | null
          vehicle_number: string | null
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          name: string
          notes?: string | null
          phone: string
          shop_id: string
          updated_at?: string
          vehicle?: string | null
          vehicle_number?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          name?: string
          notes?: string | null
          phone?: string
          shop_id?: string
          updated_at?: string
          vehicle?: string | null
          vehicle_number?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "customers_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "dashboard_today"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "customers_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      idempotency_keys: {
        Row: {
          created_at: string
          key: string
          operation: string
          response: Json | null
        }
        Insert: {
          created_at?: string
          key: string
          operation: string
          response?: Json | null
        }
        Update: {
          created_at?: string
          key?: string
          operation?: string
          response?: Json | null
        }
        Relationships: []
      }
      inventory_balances: {
        Row: {
          current_qty: number
          last_movement_at: string | null
          product_id: string
          shop_id: string
        }
        Insert: {
          current_qty?: number
          last_movement_at?: string | null
          product_id: string
          shop_id: string
        }
        Update: {
          current_qty?: number
          last_movement_at?: string | null
          product_id?: string
          shop_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_balances_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "inventory_view"
            referencedColumns: ["product_id"]
          },
          {
            foreignKeyName: "inventory_balances_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_balances_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "dashboard_today"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "inventory_balances_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      mechanic_adjustments: {
        Row: {
          adjust_date: string
          amount: number
          created_at: string
          created_by: string | null
          id: string
          kind: Database["public"]["Enums"]["mechanic_adjustment_kind"]
          mechanic_id: string
          note: string | null
          shop_id: string
        }
        Insert: {
          adjust_date: string
          amount: number
          created_at?: string
          created_by?: string | null
          id?: string
          kind: Database["public"]["Enums"]["mechanic_adjustment_kind"]
          mechanic_id: string
          note?: string | null
          shop_id: string
        }
        Update: {
          adjust_date?: string
          amount?: number
          created_at?: string
          created_by?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["mechanic_adjustment_kind"]
          mechanic_id?: string
          note?: string | null
          shop_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mechanic_adjustments_mechanic_id_fkey"
            columns: ["mechanic_id"]
            isOneToOne: false
            referencedRelation: "mechanic_balances"
            referencedColumns: ["mechanic_id"]
          },
          {
            foreignKeyName: "mechanic_adjustments_mechanic_id_fkey"
            columns: ["mechanic_id"]
            isOneToOne: false
            referencedRelation: "mechanics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mechanic_adjustments_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "dashboard_today"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "mechanic_adjustments_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      mechanics: {
        Row: {
          created_at: string
          created_by: string | null
          deleted_at: string | null
          id: string
          name: string
          notes: string | null
          phone: string
          shop_id: string
          shop_name: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          name: string
          notes?: string | null
          phone: string
          shop_id: string
          shop_name?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          name?: string
          notes?: string | null
          phone?: string
          shop_id?: string
          shop_name?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mechanics_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "dashboard_today"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "mechanics_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          client_mutation_id: string
          created_at: string
          created_by: string | null
          direction: Database["public"]["Enums"]["payment_direction"]
          id: string
          mode: Database["public"]["Enums"]["payment_mode_kind"]
          notes: string | null
          party_id: string
          party_type: Database["public"]["Enums"]["party_kind"]
          payment_date: string
          receipt_no: string | null
          ref_sale_id: string | null
          shop_id: string
        }
        Insert: {
          amount: number
          client_mutation_id: string
          created_at?: string
          created_by?: string | null
          direction: Database["public"]["Enums"]["payment_direction"]
          id?: string
          mode: Database["public"]["Enums"]["payment_mode_kind"]
          notes?: string | null
          party_id: string
          party_type: Database["public"]["Enums"]["party_kind"]
          payment_date: string
          receipt_no?: string | null
          ref_sale_id?: string | null
          shop_id: string
        }
        Update: {
          amount?: number
          client_mutation_id?: string
          created_at?: string
          created_by?: string | null
          direction?: Database["public"]["Enums"]["payment_direction"]
          id?: string
          mode?: Database["public"]["Enums"]["payment_mode_kind"]
          notes?: string | null
          party_id?: string
          party_type?: Database["public"]["Enums"]["party_kind"]
          payment_date?: string
          receipt_no?: string | null
          ref_sale_id?: string | null
          shop_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_ref_sale_id_fkey"
            columns: ["ref_sale_id"]
            isOneToOne: false
            referencedRelation: "sales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "dashboard_today"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "payments_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      po_items: {
        Row: {
          id: string
          line_total: number
          po_id: string
          product_id: string
          product_name: string
          qty: number
          shop_id: string
          unit_cost: number
        }
        Insert: {
          id?: string
          line_total: number
          po_id: string
          product_id: string
          product_name: string
          qty: number
          shop_id: string
          unit_cost: number
        }
        Update: {
          id?: string
          line_total?: number
          po_id?: string
          product_id?: string
          product_name?: string
          qty?: number
          shop_id?: string
          unit_cost?: number
        }
        Relationships: [
          {
            foreignKeyName: "po_items_po_id_fkey"
            columns: ["po_id"]
            isOneToOne: false
            referencedRelation: "purchase_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "po_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "inventory_view"
            referencedColumns: ["product_id"]
          },
          {
            foreignKeyName: "po_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "po_items_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "dashboard_today"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "po_items_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          ah: number | null
          brand: string
          buy_price: number
          created_at: string
          created_by: string | null
          default_exchange_value: number
          deleted_at: string | null
          id: string
          is_active: boolean
          mechanic_price: number | null
          model: string
          mrp: number | null
          sell_price: number
          shop_id: string
          updated_at: string
          vehicle_type: string | null
          warranty_months: number
        }
        Insert: {
          ah?: number | null
          brand: string
          buy_price: number
          created_at?: string
          created_by?: string | null
          default_exchange_value?: number
          deleted_at?: string | null
          id?: string
          is_active?: boolean
          mechanic_price?: number | null
          model: string
          mrp?: number | null
          sell_price: number
          shop_id: string
          updated_at?: string
          vehicle_type?: string | null
          warranty_months?: number
        }
        Update: {
          ah?: number | null
          brand?: string
          buy_price?: number
          created_at?: string
          created_by?: string | null
          default_exchange_value?: number
          deleted_at?: string | null
          id?: string
          is_active?: boolean
          mechanic_price?: number | null
          model?: string
          mrp?: number | null
          sell_price?: number
          shop_id?: string
          updated_at?: string
          vehicle_type?: string | null
          warranty_months?: number
        }
        Relationships: [
          {
            foreignKeyName: "products_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "dashboard_today"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "products_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string | null
          id: string
          phone: string | null
          photo_url: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          display_name?: string | null
          id: string
          phone?: string | null
          photo_url?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          id?: string
          phone?: string | null
          photo_url?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      purchase_orders: {
        Row: {
          created_at: string
          created_by: string | null
          expected_date: string | null
          id: string
          notes: string | null
          order_date: string
          po_no: string
          received_at: string | null
          shop_id: string
          status: Database["public"]["Enums"]["po_status_kind"]
          supplier_id: string
          total: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          expected_date?: string | null
          id?: string
          notes?: string | null
          order_date: string
          po_no: string
          received_at?: string | null
          shop_id: string
          status?: Database["public"]["Enums"]["po_status_kind"]
          supplier_id: string
          total?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          expected_date?: string | null
          id?: string
          notes?: string | null
          order_date?: string
          po_no?: string
          received_at?: string | null
          shop_id?: string
          status?: Database["public"]["Enums"]["po_status_kind"]
          supplier_id?: string
          total?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchase_orders_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "dashboard_today"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "purchase_orders_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_orders_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "supplier_balances"
            referencedColumns: ["supplier_id"]
          },
          {
            foreignKeyName: "purchase_orders_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      quick_entries_archive: {
        Row: {
          amount: number
          created_at: string
          entry_date: string | null
          entry_type: string | null
          id: string
          legacy_id: string | null
          notes: string | null
          payment_mode: string | null
          shop_id: string
        }
        Insert: {
          amount: number
          created_at?: string
          entry_date?: string | null
          entry_type?: string | null
          id?: string
          legacy_id?: string | null
          notes?: string | null
          payment_mode?: string | null
          shop_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          entry_date?: string | null
          entry_type?: string | null
          id?: string
          legacy_id?: string | null
          notes?: string | null
          payment_mode?: string | null
          shop_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quick_entries_archive_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "dashboard_today"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "quick_entries_archive_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      sale_items: {
        Row: {
          created_at: string
          id: string
          line_total: number
          mrp_snapshot: number | null
          product_id: string
          purchase_price_snapshot: number
          qty: number
          sale_id: string
          serial_ids: string[]
          unit_price: number
        }
        Insert: {
          created_at?: string
          id?: string
          line_total: number
          mrp_snapshot?: number | null
          product_id: string
          purchase_price_snapshot?: number
          qty: number
          sale_id: string
          serial_ids?: string[]
          unit_price: number
        }
        Update: {
          created_at?: string
          id?: string
          line_total?: number
          mrp_snapshot?: number | null
          product_id?: string
          purchase_price_snapshot?: number
          qty?: number
          sale_id?: string
          serial_ids?: string[]
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "sale_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "inventory_view"
            referencedColumns: ["product_id"]
          },
          {
            foreignKeyName: "sale_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sale_items_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "sales"
            referencedColumns: ["id"]
          },
        ]
      }
      sales: {
        Row: {
          client_mutation_id: string
          created_at: string
          created_by: string | null
          customer_id: string | null
          exchange_credit: number
          gst_amount: number
          gst_rate: number
          id: string
          invoice_no: string
          mechanic_id: string | null
          notes: string | null
          pay_mode: Database["public"]["Enums"]["payment_mode_kind"]
          sale_date: string
          shop_id: string
          status: Database["public"]["Enums"]["sale_status_kind"]
          subtotal: number
          total: number
          updated_at: string
        }
        Insert: {
          client_mutation_id: string
          created_at?: string
          created_by?: string | null
          customer_id?: string | null
          exchange_credit?: number
          gst_amount?: number
          gst_rate?: number
          id?: string
          invoice_no: string
          mechanic_id?: string | null
          notes?: string | null
          pay_mode: Database["public"]["Enums"]["payment_mode_kind"]
          sale_date: string
          shop_id: string
          status?: Database["public"]["Enums"]["sale_status_kind"]
          subtotal: number
          total: number
          updated_at?: string
        }
        Update: {
          client_mutation_id?: string
          created_at?: string
          created_by?: string | null
          customer_id?: string | null
          exchange_credit?: number
          gst_amount?: number
          gst_rate?: number
          id?: string
          invoice_no?: string
          mechanic_id?: string | null
          notes?: string | null
          pay_mode?: Database["public"]["Enums"]["payment_mode_kind"]
          sale_date?: string
          shop_id?: string
          status?: Database["public"]["Enums"]["sale_status_kind"]
          subtotal?: number
          total?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sales_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customer_stats"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "sales_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_mechanic_id_fkey"
            columns: ["mechanic_id"]
            isOneToOne: false
            referencedRelation: "mechanic_balances"
            referencedColumns: ["mechanic_id"]
          },
          {
            foreignKeyName: "sales_mechanic_id_fkey"
            columns: ["mechanic_id"]
            isOneToOne: false
            referencedRelation: "mechanics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "dashboard_today"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "sales_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      serial_numbers: {
        Row: {
          created_at: string
          current_sale_id: string | null
          id: string
          notes: string | null
          product_id: string
          serial: string
          shop_id: string
          status: Database["public"]["Enums"]["serial_status_kind"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          current_sale_id?: string | null
          id?: string
          notes?: string | null
          product_id: string
          serial: string
          shop_id: string
          status?: Database["public"]["Enums"]["serial_status_kind"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          current_sale_id?: string | null
          id?: string
          notes?: string | null
          product_id?: string
          serial?: string
          shop_id?: string
          status?: Database["public"]["Enums"]["serial_status_kind"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "serial_numbers_current_sale_fk"
            columns: ["current_sale_id"]
            isOneToOne: false
            referencedRelation: "sales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "serial_numbers_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "inventory_view"
            referencedColumns: ["product_id"]
          },
          {
            foreignKeyName: "serial_numbers_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "serial_numbers_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "dashboard_today"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "serial_numbers_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_members: {
        Row: {
          created_at: string
          customer_id: string | null
          mechanic_id: string | null
          role: Database["public"]["Enums"]["app_role"]
          shop_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          customer_id?: string | null
          mechanic_id?: string | null
          role: Database["public"]["Enums"]["app_role"]
          shop_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          customer_id?: string | null
          mechanic_id?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          shop_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shop_members_customer_fk"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customer_stats"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "shop_members_customer_fk"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shop_members_mechanic_fk"
            columns: ["mechanic_id"]
            isOneToOne: false
            referencedRelation: "mechanic_balances"
            referencedColumns: ["mechanic_id"]
          },
          {
            foreignKeyName: "shop_members_mechanic_fk"
            columns: ["mechanic_id"]
            isOneToOne: false
            referencedRelation: "mechanics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shop_members_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "dashboard_today"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "shop_members_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      shops: {
        Row: {
          address: string | null
          created_at: string
          gst_rate: number
          gstin: string | null
          id: string
          invoice_prefix: string
          legal_name: string
          next_invoice_seq: number
          next_po_seq: number
          next_receipt_seq: number
          phone: string | null
          updated_at: string
        }
        Insert: {
          address?: string | null
          created_at?: string
          gst_rate?: number
          gstin?: string | null
          id?: string
          invoice_prefix?: string
          legal_name: string
          next_invoice_seq?: number
          next_po_seq?: number
          next_receipt_seq?: number
          phone?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          created_at?: string
          gst_rate?: number
          gstin?: string | null
          id?: string
          invoice_prefix?: string
          legal_name?: string
          next_invoice_seq?: number
          next_po_seq?: number
          next_receipt_seq?: number
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      stock_movements: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          notes: string | null
          product_id: string
          qty_delta: number
          reason: Database["public"]["Enums"]["stock_reason_kind"]
          ref_id: string | null
          ref_table: string | null
          shop_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          notes?: string | null
          product_id: string
          qty_delta: number
          reason: Database["public"]["Enums"]["stock_reason_kind"]
          ref_id?: string | null
          ref_table?: string | null
          shop_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          notes?: string | null
          product_id?: string
          qty_delta?: number
          reason?: Database["public"]["Enums"]["stock_reason_kind"]
          ref_id?: string | null
          ref_table?: string | null
          shop_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_movements_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "inventory_view"
            referencedColumns: ["product_id"]
          },
          {
            foreignKeyName: "stock_movements_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "dashboard_today"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "stock_movements_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_bills: {
        Row: {
          amount: number
          bill_date: string
          bill_no: string | null
          created_at: string
          created_by: string | null
          id: string
          notes: string | null
          po_id: string | null
          shop_id: string
          supplier_id: string
          updated_at: string
        }
        Insert: {
          amount: number
          bill_date: string
          bill_no?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          notes?: string | null
          po_id?: string | null
          shop_id: string
          supplier_id: string
          updated_at?: string
        }
        Update: {
          amount?: number
          bill_date?: string
          bill_no?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          notes?: string | null
          po_id?: string | null
          shop_id?: string
          supplier_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "supplier_bills_po_id_fkey"
            columns: ["po_id"]
            isOneToOne: false
            referencedRelation: "purchase_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_bills_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "dashboard_today"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "supplier_bills_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_bills_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "supplier_balances"
            referencedColumns: ["supplier_id"]
          },
          {
            foreignKeyName: "supplier_bills_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      suppliers: {
        Row: {
          city: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          id: string
          name: string
          notes: string | null
          phone: string
          shop_id: string
          terms: string | null
          updated_at: string
        }
        Insert: {
          city?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          name: string
          notes?: string | null
          phone: string
          shop_id: string
          terms?: string | null
          updated_at?: string
        }
        Update: {
          city?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          id?: string
          name?: string
          notes?: string | null
          phone?: string
          shop_id?: string
          terms?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "suppliers_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "dashboard_today"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "suppliers_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      warranties: {
        Row: {
          created_at: string
          customer_id: string | null
          expires_on: string
          id: string
          sale_id: string
          serial_id: string
          shop_id: string
          sold_on: string
          status: Database["public"]["Enums"]["warranty_status_kind"]
          updated_at: string
          warranty_months: number
        }
        Insert: {
          created_at?: string
          customer_id?: string | null
          expires_on: string
          id?: string
          sale_id: string
          serial_id: string
          shop_id: string
          sold_on: string
          status?: Database["public"]["Enums"]["warranty_status_kind"]
          updated_at?: string
          warranty_months: number
        }
        Update: {
          created_at?: string
          customer_id?: string | null
          expires_on?: string
          id?: string
          sale_id?: string
          serial_id?: string
          shop_id?: string
          sold_on?: string
          status?: Database["public"]["Enums"]["warranty_status_kind"]
          updated_at?: string
          warranty_months?: number
        }
        Relationships: [
          {
            foreignKeyName: "warranties_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customer_stats"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "warranties_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "warranties_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "sales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "warranties_serial_id_fkey"
            columns: ["serial_id"]
            isOneToOne: false
            referencedRelation: "serial_numbers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "warranties_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "dashboard_today"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "warranties_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      warranty_claims: {
        Row: {
          claimed_on: string
          created_at: string
          created_by: string | null
          failed_serial_id: string
          id: string
          reason: Database["public"]["Enums"]["warranty_reason_kind"]
          reason_note: string | null
          replacement_serial_id: string
          shop_id: string
          warranty_id: string
        }
        Insert: {
          claimed_on?: string
          created_at?: string
          created_by?: string | null
          failed_serial_id: string
          id?: string
          reason: Database["public"]["Enums"]["warranty_reason_kind"]
          reason_note?: string | null
          replacement_serial_id: string
          shop_id: string
          warranty_id: string
        }
        Update: {
          claimed_on?: string
          created_at?: string
          created_by?: string | null
          failed_serial_id?: string
          id?: string
          reason?: Database["public"]["Enums"]["warranty_reason_kind"]
          reason_note?: string | null
          replacement_serial_id?: string
          shop_id?: string
          warranty_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "warranty_claims_failed_serial_id_fkey"
            columns: ["failed_serial_id"]
            isOneToOne: false
            referencedRelation: "serial_numbers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "warranty_claims_replacement_serial_id_fkey"
            columns: ["replacement_serial_id"]
            isOneToOne: false
            referencedRelation: "serial_numbers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "warranty_claims_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "dashboard_today"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "warranty_claims_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "warranty_claims_warranty_id_fkey"
            columns: ["warranty_id"]
            isOneToOne: false
            referencedRelation: "warranties"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      customer_stats: {
        Row: {
          created_at: string | null
          customer_id: string | null
          first_visit: string | null
          last_visit: string | null
          name: string | null
          notes: string | null
          phone: string | null
          shop_id: string | null
          total_spent: number | null
          vehicle: string | null
          vehicle_number: string | null
          visits: number | null
        }
        Relationships: [
          {
            foreignKeyName: "customers_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "dashboard_today"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "customers_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      dashboard_today: {
        Row: {
          low_stock_count: number | null
          mechanic_outstanding: number | null
          payments_received_today: number | null
          profit_today: number | null
          revenue_today: number | null
          sales_count_today: number | null
          shop_id: string | null
        }
        Relationships: []
      }
      inventory_view: {
        Row: {
          ah: number | null
          brand: string | null
          buy_price: number | null
          current_qty: number | null
          default_exchange_value: number | null
          is_active: boolean | null
          last_movement_at: string | null
          mechanic_price: number | null
          model: string | null
          mrp: number | null
          product_id: string | null
          sell_price: number | null
          shop_id: string | null
          stock_status: string | null
          updated_at: string | null
          vehicle_type: string | null
          warranty_months: number | null
        }
        Relationships: [
          {
            foreignKeyName: "products_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "dashboard_today"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "products_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      mechanic_balances: {
        Row: {
          balance: number | null
          last_activity_at: string | null
          mechanic_id: string | null
          name: string | null
          phone: string | null
          sale_count: number | null
          shop_id: string | null
          shop_name: string | null
          total_adjustments: number | null
          total_credit: number | null
          total_paid: number | null
        }
        Relationships: [
          {
            foreignKeyName: "mechanics_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "dashboard_today"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "mechanics_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_balances: {
        Row: {
          balance: number | null
          bill_count: number | null
          city: string | null
          last_activity_at: string | null
          last_bill_date: string | null
          name: string | null
          phone: string | null
          shop_id: string | null
          supplier_id: string | null
          terms: string | null
          total_billed: number | null
          total_paid: number | null
        }
        Relationships: [
          {
            foreignKeyName: "suppliers_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "dashboard_today"
            referencedColumns: ["shop_id"]
          },
          {
            foreignKeyName: "suppliers_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      warranty_serial_map: {
        Row: {
          serial_id: string | null
          shop_id: string | null
          warranty_id: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      _create_warranties_for_sale: {
        Args: {
          p_customer_id: string
          p_sale_date: string
          p_sale_id: string
          p_shop_id: string
        }
        Returns: undefined
      }
      _process_sale_line: {
        Args: {
          p_line: Json
          p_reason: Database["public"]["Enums"]["stock_reason_kind"]
          p_sale_id: string
          p_shop_id: string
        }
        Returns: number
      }
      _resolve_customer: {
        Args: { p_customer: Json; p_shop_id: string }
        Returns: string
      }
      bootstrap_owner: {
        Args: { p_shop_id?: string; p_user_id: string }
        Returns: undefined
      }
      cancel_po: { Args: { p_po_id: string }; Returns: Json }
      cleanup_idempotency_keys: { Args: never; Returns: number }
      create_sale: { Args: { p_payload: Json }; Returns: Json }
      current_customer_id: { Args: { p_shop_id: string }; Returns: string }
      current_mechanic_id: { Args: { p_shop_id: string }; Returns: string }
      expire_warranties: { Args: never; Returns: number }
      is_shop_member: {
        Args: {
          p_min_role?: Database["public"]["Enums"]["app_role"]
          p_shop_id: string
        }
        Returns: boolean
      }
      is_shop_owner: { Args: { p_shop_id: string }; Returns: boolean }
      log_warranty_replacement: { Args: { p_payload: Json }; Returns: Json }
      next_invoice_no: { Args: { p_shop_id: string }; Returns: string }
      next_po_no: { Args: { p_shop_id: string }; Returns: string }
      next_receipt_no: { Args: { p_shop_id: string }; Returns: string }
      normalize_phone: { Args: { p_raw: string }; Returns: string }
      place_po: { Args: { p_payload: Json }; Returns: Json }
      receive_po: { Args: { p_po_id: string }; Returns: Json }
      record_mechanic_credit_sale: { Args: { p_payload: Json }; Returns: Json }
      record_payment: { Args: { p_payload: Json }; Returns: Json }
      set_po_status: {
        Args: {
          p_po_id: string
          p_status: Database["public"]["Enums"]["po_status_kind"]
        }
        Returns: Json
      }
      show_limit: { Args: never; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
      update_sale_date: {
        Args: { p_sale_date: string; p_sale_id: string }
        Returns: Json
      }
      void_payment: { Args: { p_payment_id: string }; Returns: Json }
      void_sale: {
        Args: { p_reason?: string; p_sale_id: string }
        Returns: Json
      }
      void_warranty_replacement: { Args: { p_claim_id: string }; Returns: Json }
    }
    Enums: {
      app_role: "owner" | "staff" | "mechanic" | "customer"
      mechanic_adjustment_kind:
        | "opening_balance"
        | "charge"
        | "write_off"
        | "discount"
        | "correction"
      party_kind: "customer" | "mechanic" | "supplier"
      payment_direction: "in" | "out"
      payment_mode_kind:
        | "cash"
        | "upi"
        | "card"
        | "bank"
        | "credit"
        | "exchange"
        | "adjust"
      po_status_kind: "pending" | "in_transit" | "received" | "cancelled"
      sale_status_kind: "completed" | "voided"
      serial_status_kind: "in_stock" | "sold" | "returned" | "claimed"
      stock_reason_kind:
        | "opening_balance"
        | "purchase"
        | "sale"
        | "sale_reverse"
        | "mechanic_sale"
        | "mechanic_sale_reverse"
        | "adjustment_in"
        | "adjustment_out"
        | "return"
        | "warranty_replacement"
      warranty_reason_kind:
        | "dead_cell"
        | "low_backup"
        | "salt_corrosion"
        | "other"
      warranty_status_kind: "active" | "expired" | "claimed" | "voided"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      app_role: ["owner", "staff", "mechanic", "customer"],
      mechanic_adjustment_kind: [
        "opening_balance",
        "charge",
        "write_off",
        "discount",
        "correction",
      ],
      party_kind: ["customer", "mechanic", "supplier"],
      payment_direction: ["in", "out"],
      payment_mode_kind: [
        "cash",
        "upi",
        "card",
        "bank",
        "credit",
        "exchange",
        "adjust",
      ],
      po_status_kind: ["pending", "in_transit", "received", "cancelled"],
      sale_status_kind: ["completed", "voided"],
      serial_status_kind: ["in_stock", "sold", "returned", "claimed"],
      stock_reason_kind: [
        "opening_balance",
        "purchase",
        "sale",
        "sale_reverse",
        "mechanic_sale",
        "mechanic_sale_reverse",
        "adjustment_in",
        "adjustment_out",
        "return",
        "warranty_replacement",
      ],
      warranty_reason_kind: [
        "dead_cell",
        "low_backup",
        "salt_corrosion",
        "other",
      ],
      warranty_status_kind: ["active", "expired", "claimed", "voided"],
    },
  },
} as const
