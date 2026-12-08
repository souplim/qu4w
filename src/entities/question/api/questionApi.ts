import { useQuery } from '@tanstack/react-query';
import { supabase } from '~/shared/api';
import { unwrap } from '~/shared/lib';
import type { Question } from '../model/types';
import { QUESTION_SELECT, type QuestionRow, toQuestion } from './rows';

export const questionKeys = {
  byMovie: (movieId: string) => ['questions', movieId] as const,
};

export async function listQuestions(movieId: string): Promise<Question[]> {
  const result = await supabase
    .from('questions')
    .select(QUESTION_SELECT)
    .eq('movie_id', movieId)
    .order('created_at', { ascending: false })
    .returns<QuestionRow[]>();
  return unwrap(result, '질문 조회').map(toQuestion);
}

export async function createQuestion(movieId: string, body: string): Promise<void> {
  const result = await supabase
    .from('questions')
    .insert({ movie_id: movieId, body: body.trim() })
    .select('id')
    .single();
  unwrap(result, '질문 등록');
}

export async function updateQuestion(id: string, body: string): Promise<void> {
  const result = await supabase.from('questions').update({ body: body.trim() }).eq('id', id).select('id').single();
  unwrap(result, '질문 수정');
}

export async function deleteQuestion(id: string): Promise<void> {
  const result = await supabase.from('questions').delete().eq('id', id).select('id').single();
  unwrap(result, '질문 삭제');
}

export function useQuestions(movieId: string) {
  return useQuery({ queryKey: questionKeys.byMovie(movieId), queryFn: () => listQuestions(movieId) });
}
