/// <reference types="astro/client" />

export interface UserProfile {
  id: string;
  email: string;
  google_id: string | null;
  display_name: string | null;
  avatar_url: string | null;
  theme: 'system' | 'light' | 'dark';
  digest_freq: 'instant' | 'weekly' | 'off';
  created_at: number;
  last_login_at: number;
}

declare namespace App {
  interface Locals {
    user: UserProfile | null;
  }
}
