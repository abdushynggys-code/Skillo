import { supabase } from './supabase';
import type { ClassroomJoinCode, ClassroomResponse, ClassroomRoom } from './classroomTypes';

export async function listClassrooms() {
  const { data, error } = await supabase
    .from('classroom_rooms')
    .select('*')
    .order('created_at', { ascending: false })
    .returns<ClassroomRoom[]>();
  if (error) throw new Error(error.message);
  return data ?? [];
}
export async function createClassroom(userId: string, lessonId: string) {
  const { data: created, error } = await supabase
    .rpc('create_live_classroom', { student_uuid: userId, lesson_text: lessonId })
    .single<{ room_id: string; join_code: string; expires_at: string }>();
  if (error) throw new Error(error.message);
  const { data, error: loadError } = await supabase
    .from('classroom_rooms').select('*').eq('id', created.room_id).single<ClassroomRoom>();
  if (loadError) throw new Error(loadError.message);
  return data;
}

export async function joinClassroom(code: string) {
  const { data, error } = await supabase.rpc('join_live_classroom', { join_code_input: code.trim().toUpperCase() });
  if (error || !data) throw new Error('That code is invalid, expired, or not assigned to your account.');
  return data as string;
}

export async function loadClassroomJoinCode(roomId: string) {
  const { data, error } = await supabase
    .from('classroom_join_codes').select('code,expires_at').eq('room_id', roomId).single<ClassroomJoinCode>();
  if (error) throw new Error('Could not load the join code.');
  return data;
}
export async function loadClassroom(id: string) {
  const [room, responses] = await Promise.all([
    supabase.from('classroom_rooms').select('*').eq('id', id).single<ClassroomRoom>(),
    supabase
      .from('classroom_responses')
      .select('*')
      .eq('room_id', id)
      .order('submitted_at')
      .returns<ClassroomResponse[]>(),
  ]);
  if (room.error || responses.error)
    throw new Error('Could not open this classroom. Check that you are signed in with the assigned account.');
  return { room: room.data, responses: responses.data ?? [] };
}
export async function controlClassroom(
  room: ClassroomRoom,
  changes: Partial<Pick<ClassroomRoom, 'active_slide' | 'activity' | 'question_id' | 'scenario_id' | 'status'>>,
) {
  const { error } = await supabase
    .from('classroom_rooms')
    .update({ ...changes, version: room.version + 1 })
    .eq('id', room.id)
    .eq('version', room.version)
    .select('id')
    .single();
  if (error) throw new Error('The lesson changed. Refresh and try again.');
}
export async function sendClassroomAnswer(room: ClassroomRoom, response: string, id: string) {
  const { error } = await supabase.rpc('submit_classroom_response', {
    room_uuid: room.id,
    activity_version_input: room.version,
    response_text: response.trim(),
    response_uuid: id,
  });
  if (error) throw new Error('Could not send your answer. The tutor may have moved to the next activity.');
}
