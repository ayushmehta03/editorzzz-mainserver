export interface Tournament {
  id: string

  title: string
  description: string
  banner_url?: string

  slug: string

  start_time: string
  end_time: string

  max_participants: number
  current_count: number

  prize_pool: number
  assets_link: string

  judge_email: string
  judge_slug: string
  judge_slug_expiry: string

  status: string
  is_leaderboard_live: boolean

  created_by: string

  created_at: string
  updated_at: string
}