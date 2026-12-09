import { isSupabaseConfigured, supabase } from './supabaseClient';

function mapDbItem(row) {
  if (!row) return null;
  return {
    id: row.id,
    type: row.type,
    name: row.name,
    category: row.category,
    description: row.description,
    color: row.color,
    brand: row.brand,
    dateTime: row.date_time,
    location: row.location,
    coordinates:
      typeof row.lat === 'number' && typeof row.lng === 'number'
        ? [row.lat, row.lng]
        : null,
    distinguishingFeatures: row.distinguishing_features,
    condition: row.condition,
    privateDetails: row.private_details,
    imageUrl: row.image_url,
    status: row.status,
    reporterId: row.reporter_id,
    reporterName: row.reporter_name,
    createdAt: row.created_at,
  };
}

export const databaseService = {
  isConnected: isSupabaseConfigured,

  async fetchPublicItems() {
    if (!isSupabaseConfigured || !supabase) return null;
    const { data, error } = await supabase
      .from('public_items')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data || []).map(mapDbItem);
  },

  async createItem(item) {
    if (!isSupabaseConfigured || !supabase) return null;

    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData?.user) {
      throw new Error('Your login session expired. Please sign in again to submit a report.');
    }

    const { data, error } = await supabase
      .from('items')
      .insert({
        type: item.type,
        name: item.name,
        category: item.category,
        description: item.description,
        color: item.color,
        brand: item.brand || null,
        date_time: item.dateTime,
        location: item.location,
        lat: item.coordinates?.[0] ?? null,
        lng: item.coordinates?.[1] ?? null,
        distinguishing_features: item.distinguishingFeatures || null,
        condition: item.condition || null,
        private_details: item.privateDetails || null,
        image_url: item.imageUrl || null,
        status: item.status || 'open',
        reporter_id: authData.user.id,
        reporter_name: item.reporterName,
      })
      .select('*')
      .single();

    if (error) throw new Error(error.message);
    return mapDbItem(data);
  },

  async updateItemStatus(itemId, status) {
    if (!isSupabaseConfigured || !supabase) return;
    await supabase.from('items').update({ status }).eq('id', itemId);
  },

  async deleteItem(itemId) {
    if (!isSupabaseConfigured || !supabase) return;
    await supabase.from('items').delete().eq('id', itemId);
  },
};
