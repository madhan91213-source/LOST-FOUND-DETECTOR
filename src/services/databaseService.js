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

  async fetchUserItems(userId) {
    if (!isSupabaseConfigured || !supabase || !userId) return [];
    const { data, error } = await supabase
      .from('items')
      .select('*')
      .eq('reporter_id', userId)
      .order('created_at', { ascending: false });
    if (error) return [];
    return (data || []).map(mapDbItem);
  },

  async fetchAdminItems() {
    if (!isSupabaseConfigured || !supabase) return [];
    const { data, error } = await supabase
      .from('items')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) return [];
    return (data || []).map(mapDbItem);
  },

  async fetchUserNotifications(userId) {
    if (!isSupabaseConfigured || !supabase || !userId) return [];
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) return [];
    return (data || []).map((n) => ({
      id: n.id,
      type: n.type,
      title: n.title,
      message: n.message,
      actionUrl: n.action_url,
      read: n.read,
      createdAt: n.created_at,
    }));
  },

  async createNotification(userId, payload) {
    if (!isSupabaseConfigured || !supabase || !userId) return null;
    const { data, error } = await supabase
      .from('notifications')
      .insert({
        user_id: userId,
        type: payload.type,
        title: payload.title,
        message: payload.message,
        action_url: payload.actionUrl || null,
        read: false,
      })
      .select('*')
      .single();
    if (error) return null;
    return {
      id: data.id,
      type: data.type,
      title: data.title,
      message: data.message,
      actionUrl: data.action_url,
      read: data.read,
      createdAt: data.created_at,
    };
  },

  async markNotificationRead(notificationId) {
    if (!isSupabaseConfigured || !supabase) return;
    await supabase.from('notifications').update({ read: true }).eq('id', notificationId);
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
