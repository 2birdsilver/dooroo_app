export interface DiaryPhoto { id?: number; representative?: boolean; imageUrl: string; caption?: string | null; takenAt?: string | null; }
export interface Diary {
  photos?: DiaryPhoto[];
  visibility?: 'PUBLIC' | 'FOLLOWER' | 'PRIVATE';
  viewCount?: number;
  commentCount?: number;
  id: number;
  userId: number;
  spaceId: number;

  diaryDate: string; // "2026-06-30"
  title?: string; // 제목은 Nullable
  content: string;

  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
}
