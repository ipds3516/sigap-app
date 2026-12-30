export type ScheduleCategory =
    | 'rapat'
    | 'kunjungan'
    | 'apel'
    | 'koordinasi'
    | 'lainnya';

export type ScheduleType = 'once' | 'daily' | 'weekly' | 'monthly';

export interface User {
    id: string;
    name: string;
    username: string;
    title: string;
    email: string;
    email_verified: boolean;
    email_verified_at: string | null;
    phone_number: string | null;
    whatsapp_notifications_enabled: boolean;
    daily_summary_time: string;
    whatsapp_test_cooldown_seconds?: number;
    email_verification_cooldown_seconds?: number;
    email_change_cooldown_seconds?: number;
}

export interface Schedule {
    id: string;
    title: string;
    description_html: string | null;
    location: string | null;
    category: ScheduleCategory;
    schedule_type: ScheduleType;
    scheduled_date: string | null;
    days_of_week: number[];
    day_of_month: number | null;
    start_time: string;
    end_time: string | null;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

export interface SchedulePayload {
    title: string;
    description_html: string | null;
    location: string | null;
    category: ScheduleCategory;
    schedule_type: ScheduleType;
    scheduled_date: string | null;
    days_of_week: number[] | null;
    day_of_month: number | null;
    start_time: string;
    end_time: string | null;
    is_active?: boolean;
}

export interface UpcomingDaySummary {
    date: string;
    label: string;
    count: number;
    schedules: Schedule[];
}

export interface DashboardSummary {
    greeting: string;
    current_time_wib: string;
    today_label: string;
    today_date: string;
    user_name: string;
    user_title: string;
    daily_summary_time: string;
    whatsapp_notifications_enabled: boolean;
    stats: {
        today_count: number;
        tomorrow_count: number;
        week_count: number;
        active_count: number;
        total_count: number;
        sent_this_month: number;
        failed_this_month: number;
        today_reminder_status: 'pending' | 'sent' | 'failed';
        today_reminder_sent_at: string | null;
    };
    next_schedule: Schedule | null;
    today_schedules: Schedule[];
    upcoming_days: UpcomingDaySummary[];
    category_breakdown: Record<ScheduleCategory, number>;
    recent_logs: NotificationLog[];
}

export interface NotificationLog {
    id: string;
    recipient_phone: string;
    message_type: 'daily_summary' | 'test';
    message_body: string;
    status: 'pending' | 'sent' | 'failed';
    provider_response: Record<string, unknown> | null;
    scheduled_for_date: string | null;
    sent_at: string | null;
    created_at: string;
}

export interface PaginationMeta {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
}

export interface PaginatedResponse<T> {
    data: T[];
    meta: PaginationMeta;
}

export interface NotificationLogsResponse {
    data: NotificationLog[];
    meta: PaginationMeta;
}

export interface UserSession {
    id: string;
    ip_address: string;
    device_type: 'desktop' | 'mobile';
    platform: string;
    browser: string;
    is_current_device: boolean;
    last_active: string;
}
