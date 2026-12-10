/**
 * Every Material Symbol the app uses. The font request is subset to exactly this list,
 * so add a name here before using it in <Icon name="..." />.
 */
export const ICONS = [
  "add", "arrow_back", "arrow_forward", "bolt", "brightness_auto", "calendar_month", "check",
  "document_scanner", "content_paste", "badge", "person_search", "group_add",
  "checklist", "chevron_left", "chevron_right", "close", "content_copy", "dark_mode",
  "delete", "description", "directions_run", "download", "event", "expand_more", "flag",
  "folder", "home", "info", "light_mode", "location_on", "menu_book", "mic",
  "monitor_weight", "movie", "notifications", "open_in_new", "palette", "play_arrow", "restart_alt",
  "schedule", "search", "settings", "today", "trending_down", "trending_flat", "trending_up",
  "upload", "upload_file", "verified", "view_kanban", "warning", "work",
  "account_balance", "cancel", "check_circle", "cookie", "neurology", "psychology", "quiz",
  "radio_button_unchecked", "school", "style", "timelapse", "timer", "topic",
] as const;

export type IconName = (typeof ICONS)[number];

export const ICON_FONT_URL =
  "https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" +
  `&icon_names=${[...ICONS].sort().join(",")}&display=block`;
