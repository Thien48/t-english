export type SavedVocabulary = { id: string; vocabularyId: string; contentKey: string; version: number; headword: string; definition: string; examples: string; createdAt: string };
export type SavedVocabularyPage = { items: SavedVocabulary[]; page: number; size: number; hasMore: boolean };
