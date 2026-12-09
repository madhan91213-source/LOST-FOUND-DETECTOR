import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { REPORT_STATUSES } from '../utils/constants';
import { buildVerificationQuestions, runMultiAgentInvestigation } from '../services/agentWorkflowService';
import { databaseService } from '../services/databaseService';
import { matchingService } from '../services/matchingService';
import { apiRequest } from '../services/apiClient';
import { useAuth } from './AuthContext';
import {
  DEMO_USERS,
  INITIAL_ITEMS,
  INITIAL_MATCHES,
  INITIAL_NOTIFICATIONS,
  INITIAL_RECOVERIES,
  INITIAL_VERIFICATIONS,
} from '../utils/demoData';

const STORAGE_KEY = 'lfd_app_state_v1';
const CHAT_FALLBACK_KEY = 'lfd_chat_fallback_v1';
const AppDataContext = createContext(null);

function loadFallbackChatMessages() {
  try {
    const raw = localStorage.getItem(CHAT_FALLBACK_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveFallbackChatMessage(message) {
  try {
    const existing = loadFallbackChatMessages();
    if (existing.some((m) => m.id === message.id)) return;
    localStorage.setItem(CHAT_FALLBACK_KEY, JSON.stringify([...existing, message]));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function loadLocalState(key, fallback) {
  if (databaseService.isConnected) return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed[key] ?? fallback;
  } catch {
    return fallback;
  }
}

export function AppDataProvider({ children }) {
  const { user, isAdmin } = useAuth();

  const [items, setItems] = useState(() => loadLocalState('items', INITIAL_ITEMS));
  const [matches, setMatches] = useState(() => loadLocalState('matches', INITIAL_MATCHES));
  const [verifications, setVerifications] = useState(() =>
    loadLocalState('verifications', INITIAL_VERIFICATIONS)
  );
  const [recoveries, setRecoveries] = useState(() =>
    loadLocalState('recoveries', INITIAL_RECOVERIES)
  );
  const [notifications, setNotifications] = useState(() =>
    loadLocalState('notifications', INITIAL_NOTIFICATIONS)
  );
  const [matchMessages, setMatchMessages] = useState(() =>
    loadLocalState('matchMessages', [])
  );
  const [users, setUsers] = useState(() => loadLocalState('users', DEMO_USERS));
  const [itemsLoading, setItemsLoading] = useState(databaseService.isConnected);

  const refreshData = useCallback(
    async ({ showSpinner = true } = {}) => {
      if (!databaseService.isConnected || !user?.id) {
        return { items: null, matches: null };
      }

      if (showSpinner) setItemsLoading(true);
      try {
        const [
          publicList,
          ownList,
          notifList,
          matchList,
          verList,
          recList,
          msgList,
          profileList,
        ] = await Promise.all([
          databaseService.fetchPublicItems().catch((err) => {
            console.warn('Supabase fetchPublicItems failed:', err?.message || err);
            return [];
          }),
          isAdmin
            ? databaseService.fetchAdminItems()
            : databaseService.fetchUserItems(user.id),
          databaseService.fetchUserNotifications(user.id),
          databaseService.fetchMatches(),
          databaseService.fetchVerifications(),
          databaseService.fetchRecoveries(),
          databaseService.fetchAllMatchMessages(),
          isAdmin ? databaseService.fetchAdminProfiles() : Promise.resolve([]),
        ]);

        // Merge public_items with user's own items (so reporterId is preserved for My Reports & Recovery Tracking)
        const mergedMap = new Map();
        (publicList || []).forEach((item) => mergedMap.set(item.id, item));
        (ownList || []).forEach((item) => mergedMap.set(item.id, item));

        let mergedItems = Array.from(mergedMap.values()).sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );

        let reconciledMatches = [...(matchList || [])];
        let reconciledVerifications = [...(verList || [])];

        // Track any item IDs already completed/returned so they never re-match
        const returnedItemIds = new Set(
          mergedItems
            .filter((i) => i.status === REPORT_STATUSES.RETURNED || i.status === REPORT_STATUSES.CLOSED)
            .map((i) => i.id)
        );
        reconciledMatches.forEach((m) => {
          if (m.verificationStatus === 'returned') {
            if (m.lostItemId) returnedItemIds.add(m.lostItemId);
            if (m.foundItemId) returnedItemIds.add(m.foundItemId);
          }
        });

        // Close any leftover open/active matches tied to already-returned items
        reconciledMatches = reconciledMatches.map((m) => {
          if (
            m.verificationStatus !== 'returned' &&
            m.verificationStatus !== 'dismissed' &&
            (returnedItemIds.has(m.lostItemId) || returnedItemIds.has(m.foundItemId))
          ) {
            databaseService.updateMatchStatus(m.id, 'dismissed').catch(() => {});
            return { ...m, verificationStatus: 'dismissed' };
          }
          return m;
        });

        // Normalize returned items immediately in state regardless of reporterId
        mergedItems = mergedItems.map((item) =>
          returnedItemIds.has(item.id) && item.status !== REPORT_STATUSES.RETURNED
            ? { ...item, status: REPORT_STATUSES.RETURNED }
            : item
        );

        // Auto-reconcile any missing matches only for non-returned items
        const scanPool = (isAdmin ? mergedItems : (ownList || [])).filter(
          (i) => !returnedItemIds.has(i.id)
        );
        const missingDiscoveries = [];
        scanPool.forEach((ownItem) => {
          const found = runMultiAgentInvestigation(
            ownItem,
            mergedItems,
            [...reconciledMatches, ...missingDiscoveries.map((d) => d.match)]
          );
          if (found.length > 0) {
            missingDiscoveries.push(...found);
          }
        });

        if (missingDiscoveries.length > 0) {
          const persistedPairs = await Promise.all(
            missingDiscoveries.map(async (d) => {
              const savedMatch = await databaseService.createMatch(d.match);
              if (!savedMatch) return d;
              const savedVer = await databaseService.createVerification({
                ...d.verification,
                claimantId: d.verification.claimantId || user.id,
                matchId: savedMatch.id,
              });
              return {
                match: savedMatch,
                verification: savedVer || { ...d.verification, matchId: savedMatch.id },
              };
            })
          );
          reconciledMatches = [...persistedPairs.map((p) => p.match), ...reconciledMatches];
          reconciledVerifications = [
            ...persistedPairs.map((p) => p.verification),
            ...reconciledVerifications,
          ];
        }

        // Keep user item statuses synchronized with actual active matches
        mergedItems = mergedItems.map((item) => {
          if (item.reporterId !== user.id) return item;
          if (returnedItemIds.has(item.id)) {
            if (item.status !== REPORT_STATUSES.RETURNED) {
              databaseService.updateItemStatus(item.id, REPORT_STATUSES.RETURNED).catch(() => {});
            }
            return { ...item, status: REPORT_STATUSES.RETURNED };
          }
          const itemMatches = reconciledMatches.filter(
            (m) =>
              m.verificationStatus !== 'dismissed' &&
              (m.lostItemId === item.id || m.foundItemId === item.id)
          );
          if (itemMatches.some((m) => m.verificationStatus === 'verified')) {
            if (
              item.status !== REPORT_STATUSES.HANDOVER_APPROVED &&
              item.status !== REPORT_STATUSES.RETURNED
            ) {
              databaseService
                .updateItemStatus(item.id, REPORT_STATUSES.HANDOVER_APPROVED)
                .catch(() => {});
              return { ...item, status: REPORT_STATUSES.HANDOVER_APPROVED };
            }
            return item;
          }
          if (itemMatches.length > 0 && item.status === REPORT_STATUSES.OPEN) {
            databaseService.updateItemStatus(item.id, REPORT_STATUSES.MATCH_FOUND).catch(() => {});
            return { ...item, status: REPORT_STATUSES.MATCH_FOUND };
          }
          if (itemMatches.length === 0 && item.status === REPORT_STATUSES.MATCH_FOUND) {
            databaseService.updateItemStatus(item.id, REPORT_STATUSES.OPEN).catch(() => {});
            return { ...item, status: REPORT_STATUSES.OPEN };
          }
          return item;
        });

        const fallbackMsgs = loadFallbackChatMessages();
        const mergedMsgMap = new Map();
        (msgList || []).forEach((m) => mergedMsgMap.set(m.id, m));
        fallbackMsgs.forEach((m) => {
          if (!mergedMsgMap.has(m.id)) mergedMsgMap.set(m.id, m);
        });

        setItems(mergedItems);
        setNotifications(notifList || []);
        setMatches(reconciledMatches);
        setVerifications(reconciledVerifications);
        setRecoveries(recList || []);
        setMatchMessages(Array.from(mergedMsgMap.values()));
        if (isAdmin && Array.isArray(profileList)) {
          setUsers(profileList);
        }

        return { items: mergedItems, matches: reconciledMatches };
      } catch {
        return { items: null, matches: null };
      } finally {
        if (showSpinner) setItemsLoading(false);
      }
    },
    [user?.id, isAdmin]
  );

  // Hydrate live items & user records from Supabase and keep Realtime synced
  useEffect(() => {
    if (!databaseService.isConnected) return;
    if (!user?.id) return;

    let active = true;
    queueMicrotask(() => {
      if (active) refreshData({ showSpinner: true });
    });

    const unsubNotifications = databaseService.subscribeToUserNotifications(
      user.id,
      (incomingNotif) => {
        setNotifications((prev) =>
          prev.some((n) => n.id === incomingNotif.id)
            ? prev
            : [incomingNotif, ...prev]
        );
      }
    );

    const unsubMessages = databaseService.subscribeToAllMatchMessages(
      (incomingMsg) => {
        setMatchMessages((prev) =>
          prev.some((m) => m.id === incomingMsg.id)
            ? prev
            : [...prev, incomingMsg]
        );
      }
    );

    const unsubMatches = databaseService.subscribeToMatches((incomingMatch) => {
      setMatches((prev) => {
        const exists = prev.some((m) => m.id === incomingMatch.id);
        let updated = exists
          ? prev.map((m) => (m.id === incomingMatch.id ? incomingMatch : m))
          : [incomingMatch, ...prev];

        if (incomingMatch.verificationStatus === 'returned') {
          updated = updated.map((m) => {
            if (
              m.id !== incomingMatch.id &&
              m.verificationStatus !== 'returned' &&
              m.verificationStatus !== 'dismissed' &&
              (m.lostItemId === incomingMatch.lostItemId ||
                m.foundItemId === incomingMatch.lostItemId ||
                m.lostItemId === incomingMatch.foundItemId ||
                m.foundItemId === incomingMatch.foundItemId)
            ) {
              return { ...m, verificationStatus: 'dismissed' };
            }
            return m;
          });
        }
        return updated;
      });

      setItems((prevItems) =>
        prevItems.map((item) => {
          if (
            item.id !== incomingMatch.lostItemId &&
            item.id !== incomingMatch.foundItemId
          ) {
            return item;
          }
          if (incomingMatch.verificationStatus === 'returned') {
            return { ...item, status: REPORT_STATUSES.RETURNED };
          }
          if (
            incomingMatch.verificationStatus === 'verified' &&
            item.status !== REPORT_STATUSES.RETURNED
          ) {
            return { ...item, status: REPORT_STATUSES.HANDOVER_APPROVED };
          }
          if (
            incomingMatch.verificationStatus === 'dismissed' &&
            item.status === REPORT_STATUSES.MATCH_FOUND
          ) {
            return { ...item, status: REPORT_STATUSES.OPEN };
          }
          return item;
        })
      );
    });

    return () => {
      active = false;
      unsubNotifications?.();
      unsubMessages?.();
      unsubMatches?.();
    };
  }, [user?.id, refreshData]);

  // Persist local state safely across page refreshes when not using live DB
  useEffect(() => {
    if (databaseService.isConnected) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          items,
          matches,
          verifications,
          recoveries,
          notifications,
          matchMessages,
          users,
        })
      );
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [items, matches, verifications, recoveries, notifications, matchMessages, users]);

  const resetDemoData = useCallback(() => {
    if (databaseService.isConnected) return;
    localStorage.removeItem(STORAGE_KEY);
    setItems(INITIAL_ITEMS);
    setMatches(INITIAL_MATCHES);
    setVerifications(INITIAL_VERIFICATIONS);
    setRecoveries(INITIAL_RECOVERIES);
    setNotifications(INITIAL_NOTIFICATIONS);
    setMatchMessages([]);
    setUsers(DEMO_USERS);
  }, []);

  const addNotification = useCallback(
    (payload) => {
      const tempNotification = {
        id: `not-${Date.now()}`,
        createdAt: new Date().toISOString(),
        read: false,
        ...payload,
      };
      setNotifications((prev) => [tempNotification, ...prev]);

      if (databaseService.isConnected && user?.id) {
        databaseService.createNotification(user.id, payload).then((saved) => {
          if (saved) {
            setNotifications((prev) =>
              prev.map((n) => (n.id === tempNotification.id ? saved : n))
            );
          }
        });
      }
    },
    [user?.id]
  );

  const addReport = useCallback(
    async (reportInput, currentUser) => {
      const baseItem = {
        id: `rep-${Date.now()}`,
        status: REPORT_STATUSES.OPEN,
        reporterId: currentUser?.id || 'usr-101',
        reporterName: currentUser?.fullName || 'Community Member',
        createdAt: new Date().toISOString(),
        ...reportInput,
      };

      let persistedItem = baseItem;
      if (databaseService.isConnected) {
        const createdInDb = await databaseService.createItem(baseItem);
        if (createdInDb) {
          persistedItem = { ...baseItem, ...createdInDb };
        }
      }

      // Optional backend API call for server-side Gemini Vision/description analysis
      apiRequest('/items/investigate', {
        method: 'POST',
        body: JSON.stringify({ item: persistedItem, candidates: items }),
      }).catch(() => {
        // Client multi-agent engine handles seamless deterministic matching if API is offline
      });

      const discovered = runMultiAgentInvestigation(persistedItem, items, matches);
      const newItem =
        discovered.length > 0
          ? { ...persistedItem, status: REPORT_STATUSES.MATCH_FOUND }
          : persistedItem;

      if (databaseService.isConnected && discovered.length > 0) {
        databaseService.updateItemStatus(newItem.id, REPORT_STATUSES.MATCH_FOUND).catch(() => {});
      }

      setItems((prev) => [newItem, ...prev]);

      if (discovered.length > 0) {
        let newMatches = discovered.map((d) => d.match);
        let newVerifications = discovered.map((d) => d.verification);

        if (databaseService.isConnected) {
          const persistedPairs = await Promise.all(
            discovered.map(async (d) => {
              const savedMatch = await databaseService.createMatch(d.match);
              if (!savedMatch) return d;
              const savedVer = await databaseService.createVerification({
                ...d.verification,
                matchId: savedMatch.id,
              });
              return {
                match: savedMatch,
                verification: savedVer || { ...d.verification, matchId: savedMatch.id },
              };
            })
          );
          newMatches = persistedPairs.map((p) => p.match);
          newVerifications = persistedPairs.map((p) => p.verification);
        }

        setMatches((prev) => [...newMatches, ...prev]);
        setVerifications((prev) => [...newVerifications, ...prev]);

        addNotification({
          type: 'match_alert',
          title: `Multi-Agent Alert: ${discovered.length} Potential Match${discovered.length > 1 ? 'es' : ''} Found (${discovered[0].match.overallConfidence}%)`,
          message: `Our investigation agents found a candidate match for "${newItem.name}".`,
          actionUrl: `/dashboard/matches?match=${newMatches[0].id}`,
        });
      } else {
        addNotification({
          type: 'recovery_update',
          title: `${newItem.type === 'lost' ? 'Lost' : 'Found'} Report Published`,
          message: `"${newItem.name}" has been logged and indexed for multi-agent matching.`,
          actionUrl: `/items/${newItem.id}`,
        });
      }

      return { report: newItem, discoveredMatches: discovered };
    },
    [items, matches, addNotification]
  );

  const updateItemStatus = useCallback((itemId, nextStatus) => {
    setItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, status: nextStatus } : item))
    );
    if (databaseService.isConnected) {
      databaseService.updateItemStatus(itemId, nextStatus).catch(() => {});
    }
  }, []);

  const deleteItemReport = useCallback((itemId) => {
    setItems((prev) => prev.filter((item) => item.id !== itemId));
    if (databaseService.isConnected) {
      databaseService.deleteItem(itemId).catch(() => {});
    }
  }, []);

  const submitVerificationAnswers = useCallback(
    (verificationId, answersMap) => {
      const submittedAt = new Date().toISOString();
      const target = verifications.find((v) => v.id === verificationId);
      const updatedQuestions = target
        ? target.questions.map((q) => ({
            ...q,
            claimantAnswer: answersMap[q.id] ?? q.claimantAnswer,
          }))
        : [];

      setVerifications((prev) =>
        prev.map((v) => {
          if (v.id !== verificationId) return v;
          return {
            ...v,
            status: 'pending_admin_review',
            adminReviewState: 'awaiting_decision',
            submittedAt,
            questions: v.questions.map((q) => ({
              ...q,
              claimantAnswer: answersMap[q.id] ?? q.claimantAnswer,
            })),
          };
        })
      );

      if (databaseService.isConnected) {
        databaseService
          .updateVerification(verificationId, {
            status: 'pending_admin_review',
            adminReviewState: 'awaiting_decision',
            submittedAt,
            questions: updatedQuestions,
          })
          .catch(() => {});
      }

      addNotification({
        type: 'verification_request',
        title: 'Verification Answers Submitted',
        message: 'Your ownership verification details have been sent for administrator review.',
        actionUrl: `/dashboard/verification/${verificationId}`,
      });
    },
    [verifications, addNotification]
  );

  const reviewMatch = useCallback(
    (matchId, decision) => {
      const targetMatch = matches.find((m) => m.id === matchId);
      const nextMatches = matches.map((m) =>
        m.id === matchId ? { ...m, verificationStatus: decision } : m
      );
      setMatches(nextMatches);

      if (databaseService.isConnected) {
        databaseService.updateMatchStatus(matchId, decision).catch(() => {});
      }

      if (decision === 'dismissed' && targetMatch) {
        const affectedItemIds = [targetMatch.lostItemId, targetMatch.foundItemId].filter(Boolean);
        affectedItemIds.forEach((itemId) => {
          const item = items.find((i) => i.id === itemId);
          const hasOtherActiveMatch = nextMatches.some(
            (m) =>
              m.verificationStatus !== 'dismissed' &&
              (m.lostItemId === itemId || m.foundItemId === itemId)
          );
          if (item && item.status === REPORT_STATUSES.MATCH_FOUND && !hasOtherActiveMatch) {
            updateItemStatus(itemId, REPORT_STATUSES.OPEN);
          }
        });
      }
    },
    [matches, items, updateItemStatus]
  );

  const appendMatchMessageLocal = useCallback((incoming) => {
    if (!incoming?.id) return;
    setMatchMessages((prev) => {
      if (prev.some((msg) => msg.id === incoming.id)) return prev;
      return [...prev, incoming];
    });
  }, []);

  const sendMatchMessage = useCallback(
    async (matchId, rawBody, currentUser) => {
      const check = matchingService.validateChatMessage(rawBody);
      if (!check.valid) {
        throw new Error(check.error);
      }

      let createdMessage = {
        id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        matchId,
        senderId: currentUser?.id || user?.id || 'usr-101',
        senderName: currentUser?.fullName || user?.fullName || 'Community Member',
        body: check.value,
        createdAt: new Date().toISOString(),
      };

      let effectiveMatchId = matchId;
      let syncedToDb = !databaseService.isConnected;
      if (databaseService.isConnected) {
        try {
          if (String(effectiveMatchId).startsWith('match-')) {
            const draftMatch = matches.find((m) => m.id === effectiveMatchId);
            if (draftMatch) {
              const savedMatch = await databaseService.createMatch(draftMatch);
              if (savedMatch?.id) {
                effectiveMatchId = savedMatch.id;
                createdMessage = { ...createdMessage, matchId: effectiveMatchId };
                setMatches((prev) =>
                  prev.map((m) => (m.id === matchId ? savedMatch : m))
                );
              }
            }
          }
          const saved = await databaseService.createMatchMessage({
            matchId: effectiveMatchId,
            senderName: createdMessage.senderName,
            body: check.value,
          });
          if (saved) {
            createdMessage = saved;
            syncedToDb = true;
          }
        } catch (err) {
          console.warn('Chat fallback local save (Supabase message sync skipped):', err?.message || err);
          saveFallbackChatMessage(createdMessage);
        }
      }

      appendMatchMessageLocal(createdMessage);

      return { message: createdMessage, syncedToDb };
    },
    [user?.id, user?.fullName, matches, appendMatchMessageLocal]
  );

  const reviewVerification = useCallback(
    (verificationId, approved) => {
      const targetVer = verifications.find((v) => v.id === verificationId);
      if (!targetVer) return;

      setVerifications((prev) =>
        prev.map((v) =>
          v.id === verificationId
            ? {
                ...v,
                status: approved ? 'verified' : 'rejected',
                adminReviewState: approved ? 'approved' : 'rejected',
              }
            : v
        )
      );

      updateItemStatus(
        targetVer.lostItemId,
        approved ? REPORT_STATUSES.HANDOVER_APPROVED : REPORT_STATUSES.OPEN
      );
      updateItemStatus(
        targetVer.foundItemId,
        approved ? REPORT_STATUSES.HANDOVER_APPROVED : REPORT_STATUSES.OPEN
      );

      if (databaseService.isConnected) {
        databaseService
          .updateVerification(verificationId, {
            status: approved ? 'verified' : 'rejected',
            adminReviewState: approved ? 'approved' : 'rejected',
          })
          .catch(() => {});
      }

      if (approved) {
        const lostItem = items.find((i) => i.id === targetVer.lostItemId);
        const newRecovery = {
          id: `rec-${Date.now()}`,
          itemId: targetVer.lostItemId,
          itemName: lostItem?.name || 'Verified Item',
          claimantName: targetVer.claimantName,
          finderName: 'Verified Finder',
          currentStage: 4,
          handoverLocation: 'Public Safety Verified Handover Desk',
          scheduledAt: new Date(Date.now() + 86400000 * 2).toISOString(),
          updatedAt: new Date().toISOString(),
          stageDates: {
            reported: lostItem?.createdAt || new Date().toISOString(),
            match_found: new Date().toISOString(),
            verification: new Date().toISOString(),
            handover: new Date().toISOString(),
            returned: null,
          },
        };

        setRecoveries((prev) => {
          const exists = prev.some((r) => r.itemId === targetVer.lostItemId);
          return exists ? prev : [newRecovery, ...prev];
        });

        if (databaseService.isConnected) {
          databaseService.createRecovery(newRecovery).then((saved) => {
            if (saved) {
              setRecoveries((prev) =>
                prev.map((r) => (r.id === newRecovery.id ? saved : r))
              );
            }
          });
        }
      }

      addNotification({
        type: approved ? 'ownership_confirmed' : 'verification_request',
        title: approved
          ? 'Ownership Verified & Handover Approved'
          : 'Verification Requires Additional Review',
        message: approved
          ? 'Your ownership claim was approved. Check Recovery Tracking for handover details.'
          : 'An administrator could not confirm ownership from the submitted details.',
        actionUrl: approved
          ? '/dashboard/recovery'
          : `/dashboard/verification/${verificationId}`,
      });
    },
    [verifications, items, updateItemStatus, addNotification]
  );

  const advanceRecoveryStage = useCallback(
    (recoveryId) => {
      const target = recoveries.find((r) => r.id === recoveryId);
      if (!target || target.currentStage >= 5) return;

      const now = new Date().toISOString();
      const nextStage = target.currentStage + 1;
      const stageKey = nextStage === 5 ? 'returned' : 'handover';

      const nextStageDates = {
        ...target.stageDates,
        [stageKey]: now,
      };

      setRecoveries((prev) =>
        prev.map((rec) =>
          rec.id === recoveryId
            ? {
                ...rec,
                currentStage: nextStage,
                updatedAt: now,
                stageDates: nextStageDates,
              }
            : rec
        )
      );

      if (databaseService.isConnected) {
        databaseService
          .updateRecovery(recoveryId, {
            currentStage: nextStage,
            stageDates: nextStageDates,
            updatedAt: now,
          })
          .catch(() => {});
      }

      if (nextStage === 5) {
        updateItemStatus(target.itemId, REPORT_STATUSES.RETURNED);
        addNotification({
          type: 'item_returned',
          title: `Item Returned: ${target.itemName}`,
          message: 'Handover confirmed and recovery case closed successfully.',
          actionUrl: '/dashboard/recovery',
        });
      }
    },
    [recoveries, updateItemStatus, addNotification]
  );

  const markNotificationRead = useCallback((notificationId) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
    );
    if (databaseService.isConnected) {
      databaseService.markNotificationRead(notificationId).catch(() => {});
    }
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    const uid = user?.id;
    if (databaseService.isConnected && uid) {
      databaseService.markAllUserNotificationsRead(uid).catch(() => {});
    }
  }, [user]);

  const clearAllNotifications = useCallback(() => {
    setNotifications([]);
    const uid = user?.id;
    if (databaseService.isConnected && uid) {
      databaseService.clearUserNotifications(uid).catch(() => {});
    }
  }, [user]);

  const toggleUserStatus = useCallback(
    (userId) => {
      const target = users.find((u) => u.id === userId);
      const nextStatus = target?.status === 'active' ? 'suspended' : 'active';
      setUsers((prev) =>
        prev.map((u) =>
          u.id === userId ? { ...u, status: nextStatus } : u
        )
      );
      if (databaseService.isConnected) {
        databaseService.updateProfileStatus(userId, nextStatus).catch(() => {});
      }
    },
    [users]
  );

  const startVerificationForMatch = useCallback(
    async (match) => {
      if (!match) return null;
      const existing = verifications.find((v) => v.matchId === match.id);
      if (existing) return existing.id;

      const foundItem = match.foundItem || items.find((i) => i.id === match.foundItemId);
      const lostItem = match.lostItem || items.find((i) => i.id === match.lostItemId);
      if (!foundItem || !lostItem) return null;

      const draftVerification = {
        id: `ver-${Date.now()}`,
        matchId: match.id,
        lostItemId: lostItem.id,
        foundItemId: foundItem.id,
        claimantId: user?.id || lostItem.reporterId,
        claimantName: user?.fullName || lostItem.reporterName || 'Claimant',
        status: 'ready_for_submission',
        adminReviewState: 'not_submitted',
        submittedAt: null,
        questions: buildVerificationQuestions(foundItem),
      };

      let saved = null;
      if (databaseService.isConnected) {
        saved = await databaseService.createVerification(draftVerification);
      }

      const finalVerification = saved || draftVerification;
      setVerifications((prev) => [finalVerification, ...prev]);
      return finalVerification.id;
    },
    [verifications, items, user?.id, user?.fullName]
  );

  const rescanMatches = useCallback(async () => {
    let currentItems = items;
    let currentMatches = matches;

    if (databaseService.isConnected && user?.id) {
      const fresh = await refreshData({ showSpinner: false });
      currentItems = fresh.items || items;
      currentMatches = fresh.matches || matches;
    }

    const returnedIds = new Set(
      currentItems
        .filter((i) => i.status === REPORT_STATUSES.RETURNED || i.status === REPORT_STATUSES.CLOSED)
        .map((i) => i.id)
    );
    currentMatches.forEach((m) => {
      if (m.verificationStatus === 'returned') {
        if (m.lostItemId) returnedIds.add(m.lostItemId);
        if (m.foundItemId) returnedIds.add(m.foundItemId);
      }
    });

    const scanPool = (isAdmin
      ? currentItems
      : currentItems.filter((item) => item.reporterId === user?.id)
    ).filter((item) => !returnedIds.has(item.id));
    const discoveries = [];
    scanPool.forEach((ownItem) => {
      const found = runMultiAgentInvestigation(
        ownItem,
        currentItems,
        [...currentMatches, ...discoveries.map((d) => d.match)]
      );
      if (found.length > 0) {
        discoveries.push(...found);
      }
    });

    let updatedMatches = currentMatches;
    if (discoveries.length > 0) {
      let newMatches = discoveries.map((d) => d.match);
      let newVerifications = discoveries.map((d) => d.verification);

      if (databaseService.isConnected) {
        const persistedPairs = await Promise.all(
          discoveries.map(async (d) => {
            const savedMatch = await databaseService.createMatch(d.match);
            if (!savedMatch) return d;
            const savedVer = await databaseService.createVerification({
              ...d.verification,
              claimantId: d.verification.claimantId || user?.id,
              matchId: savedMatch.id,
            });
            return {
              match: savedMatch,
              verification: savedVer || { ...d.verification, matchId: savedMatch.id },
            };
          })
        );
        newMatches = persistedPairs.map((p) => p.match);
        newVerifications = persistedPairs.map((p) => p.verification);
      }

      updatedMatches = [...newMatches, ...currentMatches];
      setMatches(updatedMatches);
      setVerifications((prev) => [...newVerifications, ...prev]);
    }

    // Reconcile stale statuses on user's items
    setItems((prev) =>
      prev.map((item) => {
        if (returnedIds.has(item.id)) {
          return { ...item, status: REPORT_STATUSES.RETURNED };
        }
        if (!isAdmin && item.reporterId !== user?.id) return item;
        const hasActiveMatch = updatedMatches.some(
          (m) =>
            m.verificationStatus !== 'dismissed' &&
            m.verificationStatus !== 'returned' &&
            (m.lostItemId === item.id || m.foundItemId === item.id)
        );
        if (hasActiveMatch && item.status === REPORT_STATUSES.OPEN) {
          if (databaseService.isConnected) {
            databaseService.updateItemStatus(item.id, REPORT_STATUSES.MATCH_FOUND).catch(() => {});
          }
          return { ...item, status: REPORT_STATUSES.MATCH_FOUND };
        }
        if (!hasActiveMatch && item.status === REPORT_STATUSES.MATCH_FOUND) {
          if (databaseService.isConnected) {
            databaseService.updateItemStatus(item.id, REPORT_STATUSES.OPEN).catch(() => {});
          }
          return { ...item, status: REPORT_STATUSES.OPEN };
        }
        return item;
      })
    );

    return discoveries.length;
  }, [isAdmin, items, matches, user?.id, refreshData]);

  const updateApprovalGate = useCallback(
    async (match, { nextOwnerConfirmed, nextFinderVerified }) => {
      if (!match) return { verified: false };
      const now = new Date().toISOString();
      const bothApproved = Boolean(nextOwnerConfirmed && nextFinderVerified);
      const nextStatus = bothApproved
        ? 'verified'
        : nextFinderVerified
          ? 'finder_verified'
          : nextOwnerConfirmed
            ? 'owner_confirmed'
            : 'not_started';

      setMatches((prev) =>
        prev.map((m) =>
          m.id === match.id
            ? {
                ...m,
                ownerConfirmed: nextOwnerConfirmed,
                finderVerified: nextFinderVerified,
                verificationStatus: nextStatus,
              }
            : m
        )
      );

      if (databaseService.isConnected) {
        databaseService
          .updateMatchFields(match.id, {
            ownerConfirmed: nextOwnerConfirmed,
            finderVerified: nextFinderVerified,
            verificationStatus: nextStatus,
          })
          .catch(() => {});
      }

      const lostItem = match.lostItem || items.find((i) => i.id === match.lostItemId);
      const foundItem = match.foundItem || items.find((i) => i.id === match.foundItemId);

      if (bothApproved) {
        [match.lostItemId, match.foundItemId].filter(Boolean).forEach((itemId) => {
          const target = items.find((i) => i.id === itemId);
          if (target && target.status !== REPORT_STATUSES.RETURNED) {
            setItems((prev) =>
              prev.map((i) =>
                i.id === itemId ? { ...i, status: REPORT_STATUSES.HANDOVER_APPROVED } : i
              )
            );
            if (databaseService.isConnected && (isAdmin || target.reporterId === user?.id)) {
              databaseService
                .updateItemStatus(itemId, REPORT_STATUSES.HANDOVER_APPROVED)
                .catch(() => {});
            }
          }
        });

        const targetItemId = foundItem?.id || lostItem?.id;
        if (targetItemId) {
          const newRecovery = {
            id: `rec-${Date.now()}`,
            itemId: targetItemId,
            itemName: lostItem?.name || foundItem?.name || 'Matched Item',
            claimantName: lostItem?.reporterName || 'Verified Owner',
            finderName: foundItem?.reporterName || user?.fullName || 'Verified Finder',
            currentStage: 4,
            handoverLocation: foundItem?.location || lostItem?.location || 'Coordinated Handover Point',
            scheduledAt: new Date(Date.now() + 86400000).toISOString(),
            updatedAt: now,
            stageDates: {
              reported: lostItem?.createdAt || foundItem?.createdAt || now,
              match_found: match.createdAt || now,
              verification: now,
              handover: now,
              returned: null,
            },
          };

          setRecoveries((prev) => {
            const exists = prev.some(
              (r) => r.itemId === match.lostItemId || r.itemId === match.foundItemId
            );
            return exists ? prev : [newRecovery, ...prev];
          });

          if (databaseService.isConnected) {
            databaseService.createRecovery(newRecovery).then((saved) => {
              if (saved) {
                setRecoveries((prev) =>
                  prev.map((r) => (r.id === newRecovery.id ? saved : r))
                );
              }
            });
          }
        }

        addNotification({
          type: 'ownership_confirmed',
          title: 'Verified by Both Parties — Proceed to Handover',
          message: `"${lostItem?.name || foundItem?.name || 'Matched item'}" passed both Owner ("Yes, It's Mine") and Finder Verification. Mark Handovered once exchanged.`,
          actionUrl: '/dashboard/matches',
        });
      }

      return { verified: bothApproved };
    },
    [items, isAdmin, user?.id, user?.fullName, addNotification]
  );

  const confirmOwnerMatch = useCallback(
    (match) =>
      updateApprovalGate(match, {
        nextOwnerConfirmed: true,
        nextFinderVerified: Boolean(match?.finderVerified),
      }),
    [updateApprovalGate]
  );

  const approveMatchHandover = useCallback(
    (match) =>
      updateApprovalGate(match, {
        nextOwnerConfirmed: Boolean(match?.ownerConfirmed),
        nextFinderVerified: true,
      }),
    [updateApprovalGate]
  );

  const requestHandover = useCallback(
    async (match) => {
      if (!match) return;
      setMatches((prev) =>
        prev.map((m) =>
          m.id === match.id ? { ...m, handoverRequested: true } : m
        )
      );
      if (databaseService.isConnected) {
        databaseService
          .updateMatchFields(match.id, { handoverRequested: true })
          .catch(() => {});
      }
      const lostItem = match.lostItem || items.find((i) => i.id === match.lostItemId);
      addNotification({
        type: 'recovery_update',
        title: 'Handover Requested',
        message: `You requested handover for "${lostItem?.name || 'your item'}". Waiting for the finder to mark Handovered.`,
        actionUrl: `/dashboard/matches?match=${match.id}`,
      });
    },
    [items, addNotification]
  );

  const confirmMatchHandover = useCallback(
    async (match, roleOverride, ownerDecision = true) => {
      if (!match) return { completed: false, rejectedHandover: false };
      const now = new Date().toISOString();
      const foundItem = match.foundItem || items.find((i) => i.id === match.foundItemId);
      const lostItem = match.lostItem || items.find((i) => i.id === match.lostItemId);

      const isFinder = roleOverride
        ? roleOverride === 'finder'
        : Boolean(foundItem?.reporterId && foundItem.reporterId === user?.id);

      // Owner clicked "Not Handovered": reset finderHandovered so neither completes
      if (!isFinder && ownerDecision === false) {
        setMatches((prev) =>
          prev.map((m) =>
            m.id === match.id
              ? {
                  ...m,
                  verificationStatus: 'verified',
                  finderHandovered: false,
                  ownerHandovered: false,
                }
              : m
          )
        );
        if (databaseService.isConnected) {
          databaseService
            .updateMatchFields(match.id, {
              verificationStatus: 'verified',
              finderHandovered: false,
              ownerHandovered: false,
            })
            .catch(() => {});
        }
        addNotification({
          type: 'verification_request',
          title: 'Marked Not Handovered Yet',
          message: `You indicated "${lostItem?.name || foundItem?.name || 'the item'}" has not been handed over yet. Finder has been notified.`,
          actionUrl: `/dashboard/matches?match=${match.id}`,
        });
        return { completed: false, rejectedHandover: true };
      }

      const nextOwnerHandovered = isFinder ? Boolean(match.ownerHandovered) : true;
      const nextFinderHandovered = isFinder ? true : Boolean(match.finderHandovered);
      const bothCompleted = nextOwnerHandovered && nextFinderHandovered;
      const nextStatus = bothCompleted ? 'returned' : 'verified';

      setMatches((prev) =>
        prev.map((m) => {
          if (m.id === match.id) {
            return {
              ...m,
              verificationStatus: nextStatus,
              ownerHandovered: nextOwnerHandovered,
              finderHandovered: nextFinderHandovered,
            };
          }
          if (
            bothCompleted &&
            m.verificationStatus !== 'returned' &&
            m.verificationStatus !== 'dismissed' &&
            (m.lostItemId === match.lostItemId ||
              m.foundItemId === match.lostItemId ||
              m.lostItemId === match.foundItemId ||
              m.foundItemId === match.foundItemId)
          ) {
            if (databaseService.isConnected) {
              databaseService.updateMatchStatus(m.id, 'dismissed').catch(() => {});
            }
            return { ...m, verificationStatus: 'dismissed' };
          }
          return m;
        })
      );

      if (databaseService.isConnected) {
        databaseService
          .updateMatchFields(match.id, {
            verificationStatus: nextStatus,
            ownerHandovered: nextOwnerHandovered,
            finderHandovered: nextFinderHandovered,
          })
          .catch(() => {});
      }

      if (bothCompleted) {
        [match.lostItemId, match.foundItemId].filter(Boolean).forEach((itemId) => {
          const target = items.find((i) => i.id === itemId);
          if (target) {
            setItems((prev) =>
              prev.map((i) =>
                i.id === itemId ? { ...i, status: REPORT_STATUSES.RETURNED } : i
              )
            );
            if (databaseService.isConnected && (isAdmin || target.reporterId === user?.id)) {
              databaseService
                .updateItemStatus(itemId, REPORT_STATUSES.RETURNED)
                .catch(() => {});
            }
          }
        });

        const matchingRec = recoveries.find(
          (r) => r.itemId === match.lostItemId || r.itemId === match.foundItemId
        );
        if (matchingRec) {
          const nextStageDates = { ...matchingRec.stageDates, returned: now };
          setRecoveries((prev) =>
            prev.map((rec) =>
              rec.id === matchingRec.id
                ? { ...rec, currentStage: 5, updatedAt: now, stageDates: nextStageDates }
                : rec
            )
          );
          if (databaseService.isConnected) {
            databaseService
              .updateRecovery(matchingRec.id, {
                currentStage: 5,
                stageDates: nextStageDates,
                updatedAt: now,
              })
              .catch(() => {});
          }
        }

        addNotification({
          type: 'item_returned',
          title: `Status Completed: ${lostItem?.name || foundItem?.name || 'Recovered Item'}`,
          message:
            'Both parties confirmed handover. Status is Completed and moved to Past / History.',
          actionUrl: `/dashboard/matches?match=${match.id}`,
        });
      } else {
        addNotification({
          type: 'recovery_update',
          title: 'Marked Handovered — Waiting for Owner Confirmation',
          message: `Waiting for the owner to confirm Handovered or Not Handovered for "${lostItem?.name || foundItem?.name || 'Matched item'}".`,
          actionUrl: `/dashboard/matches?match=${match.id}`,
        });
      }

      return { completed: bothCompleted, rejectedHandover: false };
    },
    [items, recoveries, isAdmin, user?.id, addNotification]
  );

  const completeMatchReturn = confirmMatchHandover;

  const value = useMemo(
    () => {
      const hideLiveUnauth = databaseService.isConnected && !user?.id;
      return {
        items: hideLiveUnauth ? [] : items,
        matches: hideLiveUnauth ? [] : matches,
        verifications: hideLiveUnauth ? [] : verifications,
        recoveries: hideLiveUnauth ? [] : recoveries,
        notifications: hideLiveUnauth ? [] : notifications,
        matchMessages: hideLiveUnauth ? [] : matchMessages,
        users,
        itemsLoading,
        isLiveDatabase: databaseService.isConnected,
        refreshData,
        addReport,
        updateItemStatus,
        deleteItemReport,
        submitVerificationAnswers,
        reviewMatch,
        appendMatchMessageLocal,
        sendMatchMessage,
        startVerificationForMatch,
        rescanMatches,
        confirmOwnerMatch,
        approveMatchHandover,
        requestHandover,
        confirmMatchHandover,
        completeMatchReturn,
        reviewVerification,
        advanceRecoveryStage,
        markNotificationRead,
        markAllNotificationsRead,
        clearAllNotifications,
        toggleUserStatus,
        addNotification,
        resetDemoData,
      };
    },
    [
      user?.id,
      items,
      matches,
      verifications,
      recoveries,
      notifications,
      matchMessages,
      users,
      itemsLoading,
      refreshData,
      addReport,
      updateItemStatus,
      deleteItemReport,
      submitVerificationAnswers,
      reviewMatch,
      appendMatchMessageLocal,
      sendMatchMessage,
      startVerificationForMatch,
      rescanMatches,
      confirmOwnerMatch,
      approveMatchHandover,
      requestHandover,
      confirmMatchHandover,
      completeMatchReturn,
      reviewVerification,
      advanceRecoveryStage,
      markNotificationRead,
      markAllNotificationsRead,
      clearAllNotifications,
      toggleUserStatus,
      addNotification,
      resetDemoData,
    ]
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) {
    throw new Error('useAppData must be used inside an AppDataProvider.');
  }
  return ctx;
}
