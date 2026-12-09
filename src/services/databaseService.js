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

function mapDbMatch(row) {
  return {
    id: row.id,
    lostItemId: row.lost_item_id,
    foundItemId: row.found_item_id,
    overallConfidence: row.overall_confidence,
    imageSimilarity: row.image_similarity,
    descriptionSimilarity: row.description_similarity,
    locationCompatibility: row.location_compatibility,
    timeCompatibility: row.time_compatibility,
    verificationStatus: row.verification_status,
    ownerConfirmed: Boolean(row.owner_confirmed),
    finderVerified: Boolean(row.finder_verified),
    handoverRequested: Boolean(row.handover_requested),
    ownerHandovered: Boolean(row.owner_handovered),
    finderHandovered: Boolean(row.finder_handovered),
    aiSummary: row.ai_summary,
    agentTrace: row.agent_trace || [],
    isLiveAgentMatch: row.is_live_agent_match ?? true,
    createdAt: row.created_at,
  };
}

function mapDbVerification(row) {
  return {
    id: row.id,
    matchId: row.match_id,
    lostItemId: row.lost_item_id,
    foundItemId: row.found_item_id,
    claimantId: row.claimant_id,
    claimantName: row.claimant_name,
    status: row.status,
    adminReviewState: row.admin_review_state,
    questions: row.questions || [],
    submittedAt: row.submitted_at,
    createdAt: row.created_at,
  };
}

function mapDbRecovery(row) {
  return {
    id: row.id,
    itemId: row.item_id,
    itemName: row.item_name,
    claimantName: row.claimant_name,
    finderName: row.finder_name,
    currentStage: row.current_stage,
    handoverLocation: row.handover_location,
    scheduledAt: row.scheduled_at,
    stageDates: row.stage_dates || {},
    updatedAt: row.updated_at,
  };
}

function mapDbMatchMessage(row) {
  return {
    id: row.id,
    matchId: row.match_id,
    senderId: row.sender_id,
    senderName: row.sender_name,
    body: row.body,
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

  async fetchAdminProfiles() {
    if (!isSupabaseConfigured || !supabase) return [];
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) return [];
    return (data || []).map((p) => ({
      id: p.id,
      fullName: p.full_name,
      email: p.email,
      role: p.role,
      city: p.city || 'Community Member',
      status: p.status,
      joinedAt: p.created_at,
    }));
  },

  async updateUserProfile(userId, { fullName, city }) {
    if (!isSupabaseConfigured || !supabase || !userId) return;
    await supabase
      .from('profiles')
      .update({ full_name: fullName, city })
      .eq('id', userId);
  },

  async updateProfileStatus(userId, status) {
    if (!isSupabaseConfigured || !supabase || !userId) return;
    await supabase.from('profiles').update({ status }).eq('id', userId);
  },

  async fetchMatches() {
    if (!isSupabaseConfigured || !supabase) return [];
    const { data, error } = await supabase
      .from('matches')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) return [];
    return (data || []).map(mapDbMatch);
  },

  async createMatch(match) {
    if (!isSupabaseConfigured || !supabase) return null;
    const { data, error } = await supabase
      .from('matches')
      .insert({
        lost_item_id: match.lostItemId,
        found_item_id: match.foundItemId,
        overall_confidence: match.overallConfidence,
        image_similarity: match.imageSimilarity,
        description_similarity: match.descriptionSimilarity,
        location_compatibility: match.locationCompatibility,
        time_compatibility: match.timeCompatibility,
        verification_status: match.verificationStatus,
        ai_summary: match.aiSummary,
        agent_trace: match.agentTrace || [],
        is_live_agent_match: true,
      })
      .select('*')
      .single();
    if (error) {
      console.warn('Supabase createMatch failed:', error.message);
      return null;
    }
    return mapDbMatch(data);
  },

  async updateMatchStatus(matchId, verificationStatus) {
    if (!isSupabaseConfigured || !supabase) return;
    await supabase.from('matches').update({ verification_status: verificationStatus }).eq('id', matchId);
  },

  async updateMatchFields(matchId, fields = {}) {
    if (!isSupabaseConfigured || !supabase || !matchId) return null;
    const payload = {};
    if (fields.verificationStatus !== undefined) payload.verification_status = fields.verificationStatus;
    if (fields.ownerConfirmed !== undefined) payload.owner_confirmed = fields.ownerConfirmed;
    if (fields.finderVerified !== undefined) payload.finder_verified = fields.finderVerified;
    if (fields.handoverRequested !== undefined) payload.handover_requested = fields.handoverRequested;
    if (fields.ownerHandovered !== undefined) payload.owner_handovered = fields.ownerHandovered;
    if (fields.finderHandovered !== undefined) payload.finder_handovered = fields.finderHandovered;
    if (Object.keys(payload).length === 0) return null;

    const { data, error } = await supabase
      .from('matches')
      .update(payload)
      .eq('id', matchId)
      .select('*')
      .single();

    if (error) {
      const msg = String(error.message || '').toLowerCase();
      if (
        (msg.includes('owner_confirmed') ||
          msg.includes('finder_verified') ||
          msg.includes('handover_requested') ||
          msg.includes('owner_handovered') ||
          msg.includes('finder_handovered')) &&
        payload.verification_status
      ) {
        const retry = await supabase
          .from('matches')
          .update({ verification_status: payload.verification_status })
          .eq('id', matchId)
          .select('*')
          .single();
        return retry.data ? mapDbMatch(retry.data) : null;
      }
      return null;
    }
    return data ? mapDbMatch(data) : null;
  },

  async fetchVerifications() {
    if (!isSupabaseConfigured || !supabase) return [];
    const { data, error } = await supabase
      .from('verifications')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) return [];
    return (data || []).map(mapDbVerification);
  },

  async createVerification(verification) {
    if (!isSupabaseConfigured || !supabase) return null;
    const { data, error } = await supabase
      .from('verifications')
      .insert({
        match_id: verification.matchId,
        lost_item_id: verification.lostItemId,
        found_item_id: verification.foundItemId,
        claimant_id: verification.claimantId || null,
        claimant_name: verification.claimantName,
        status: verification.status,
        admin_review_state: verification.adminReviewState,
        questions: verification.questions || [],
      })
      .select('*')
      .single();
    if (error) {
      console.warn('Supabase createVerification failed:', error.message);
      return null;
    }
    return mapDbVerification(data);
  },

  async updateVerification(verificationId, updates) {
    if (!isSupabaseConfigured || !supabase) return;
    const payload = {};
    if (updates.status !== undefined) payload.status = updates.status;
    if (updates.adminReviewState !== undefined) payload.admin_review_state = updates.adminReviewState;
    if (updates.questions !== undefined) payload.questions = updates.questions;
    if (updates.submittedAt !== undefined) payload.submitted_at = updates.submittedAt;
    await supabase.from('verifications').update(payload).eq('id', verificationId);
  },

  async fetchRecoveries() {
    if (!isSupabaseConfigured || !supabase) return [];
    const { data, error } = await supabase
      .from('recoveries')
      .select('*')
      .order('updated_at', { ascending: false });
    if (error) return [];
    return (data || []).map(mapDbRecovery);
  },

  async createRecovery(recovery) {
    if (!isSupabaseConfigured || !supabase) return null;
    const { data, error } = await supabase
      .from('recoveries')
      .insert({
        item_id: recovery.itemId,
        item_name: recovery.itemName,
        claimant_name: recovery.claimantName,
        finder_name: recovery.finderName,
        current_stage: recovery.currentStage,
        handover_location: recovery.handoverLocation,
        scheduled_at: recovery.scheduledAt,
        stage_dates: recovery.stageDates || {},
      })
      .select('*')
      .single();
    if (error) return null;
    return mapDbRecovery(data);
  },

  async updateRecovery(recoveryId, updates) {
    if (!isSupabaseConfigured || !supabase) return;
    await supabase
      .from('recoveries')
      .update({
        current_stage: updates.currentStage,
        stage_dates: updates.stageDates,
        updated_at: updates.updatedAt,
      })
      .eq('id', recoveryId);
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

  async markAllUserNotificationsRead(userId) {
    if (!isSupabaseConfigured || !supabase || !userId) return;
    await supabase.from('notifications').update({ read: true }).eq('user_id', userId);
  },

  async clearUserNotifications(userId) {
    if (!isSupabaseConfigured || !supabase || !userId) return;
    await supabase.from('notifications').delete().eq('user_id', userId);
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

  async fetchAllMatchMessages() {
    if (!isSupabaseConfigured || !supabase) return [];
    const { data, error } = await supabase
      .from('match_messages')
      .select('*')
      .order('created_at', { ascending: true });
    if (error) return [];
    return (data || []).map(mapDbMatchMessage);
  },

  async fetchMatchMessages(matchId) {
    if (!isSupabaseConfigured || !supabase || !matchId) return [];
    const { data, error } = await supabase
      .from('match_messages')
      .select('*')
      .eq('match_id', matchId)
      .order('created_at', { ascending: true });
    if (error) throw new Error(error.message);
    return (data || []).map(mapDbMatchMessage);
  },

  async createMatchMessage({ matchId, senderName, body }) {
    if (!isSupabaseConfigured || !supabase) return null;
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData?.user) {
      throw new Error('Your login session expired. Please sign in again to send messages.');
    }

    const { data, error } = await supabase
      .from('match_messages')
      .insert({
        match_id: matchId,
        sender_id: authData.user.id,
        sender_name: senderName || 'Member',
        body: String(body || '').trim(),
      })
      .select('*')
      .single();

    if (error) throw new Error(error.message);
    return mapDbMatchMessage(data);
  },

  subscribeToMatchMessages(matchId, onInsert) {
    if (!isSupabaseConfigured || !supabase || !matchId) {
      return () => {};
    }
    const channel = supabase
      .channel(`match-chat-${matchId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'match_messages',
          filter: `match_id=eq.${matchId}`,
        },
        (payload) => {
          if (payload?.new) {
            onInsert?.(mapDbMatchMessage(payload.new));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },

  subscribeToAllMatchMessages(onInsert) {
    if (!isSupabaseConfigured || !supabase) return () => {};
    const channel = supabase
      .channel('all-match-messages')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'match_messages',
        },
        (payload) => {
          if (payload?.new) {
            onInsert?.(mapDbMatchMessage(payload.new));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },

  subscribeToUserNotifications(userId, onInsert) {
    if (!isSupabaseConfigured || !supabase || !userId) return () => {};
    const channel = supabase
      .channel(`user-notifications-${userId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          if (payload?.new) {
            const n = payload.new;
            onInsert?.({
              id: n.id,
              type: n.type,
              title: n.title,
              message: n.message,
              actionUrl: n.action_url,
              read: n.read,
              createdAt: n.created_at,
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },

  subscribeToMatches(onChange) {
    if (!isSupabaseConfigured || !supabase) return () => {};
    const channel = supabase
      .channel('user-matches-sync')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'matches',
        },
        (payload) => {
          if (payload?.new) {
            onChange?.(mapDbMatch(payload.new));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },
};
