import type { Program } from '@/types/database';

export type ExtendedProgram = Program & {
  delivery_mode: string | null;
  is_published: boolean;
  hero_image_alt: string | null;
  objectives: string | null;
  content: string | null;
  external_url: string | null;
  external_link_label: string | null;
  updated_at: string;
};

export interface ProgramContent {
  id: string;
  program_id: string;
  sort_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProgramVideo extends ProgramContent {
  title: string;
  description: string | null;
  video_url: string;
  thumbnail_url: string | null;
  duration: string | null;
  transcript: string | null;
  captions_url: string | null;
}

export interface ProgramSession extends ProgramContent {
  title: string;
  description: string | null;
  platform: string | null;
  meeting_url: string | null;
  registration_url: string | null;
  recording_url: string | null;
  image_url: string | null;
  starts_at: string | null;
  ends_at: string | null;
  status: string;
}

export interface ProgramResource extends ProgramContent {
  title: string;
  description: string | null;
  resource_url: string;
  resource_type: string;
  thumbnail_url: string | null;
  file_size: string | null;
}

export interface ProgramImage extends ProgramContent {
  image_url: string;
  alt_text: string | null;
  caption: string | null;
}

export interface ProgramDetails {
  program: ExtendedProgram;
  videos: ProgramVideo[];
  sessions: ProgramSession[];
  resources: ProgramResource[];
  images: ProgramImage[];
}