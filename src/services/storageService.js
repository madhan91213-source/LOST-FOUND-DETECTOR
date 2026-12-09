import { isSupabaseConfigured, supabase } from './supabaseClient';

/**
 * Uploads an item photograph to Supabase Storage (`item-images` bucket) when configured.
 * Falls back to the client-side preview URL when running in offline/demo mode.
 */
export async function uploadItemImage({ file, previewUrl, userId = 'anonymous' }) {
  if (!isSupabaseConfigured || !supabase || !file) {
    return previewUrl || null;
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const safePath = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from('item-images')
    .upload(safePath, file, { upsert: false });

  if (uploadError) {
    throw new Error(`Image upload failed: ${uploadError.message}`);
  }

  const { data } = supabase.storage.from('item-images').getPublicUrl(safePath);
  return data.publicUrl;
}
