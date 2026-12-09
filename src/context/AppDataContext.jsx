import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { REPORT_STATUSES } from '../utils/constants';
import { runMultiAgentInvestigation } from '../services/agentWorkflowService';
import {
  DEMO_USERS,
  INITIAL_ITEMS,
  INITIAL_MATCHES,
  INITIAL_NOTIFICATIONS,
  INITIAL_RECOVERIES,
  INITIAL_VERIFICATIONS,
} from '../utils/demoData';

const AppDataContext = createContext(null);

export function AppDataProvider({ children }) {
  const [items, setItems] = useState(INITIAL_ITEMS);
  const [matches, setMatches] = useState(INITIAL_MATCHES);
  const [verifications, setVerifications] = useState(INITIAL_VERIFICATIONS);
  const [recoveries, setRecoveries] = useState(INITIAL_RECOVERIES);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [users, setUsers] = useState(DEMO_USERS);

  const addNotification = useCallback((payload) => {
    const newNotification = {
      id: `not-${Date.now()}`,
      createdAt: new Date().toISOString(),
      read: false,
      ...payload,
    };
    setNotifications((prev) => [newNotification, ...prev]);
  }, []);

  const addReport = useCallback(
    (reportInput, currentUser) => {
      const baseItem = {
        id: `rep-${Date.now()}`,
        status: REPORT_STATUSES.OPEN,
        reporterId: currentUser?.id || 'usr-101',
        reporterName: currentUser?.fullName || 'Community Member',
        createdAt: new Date().toISOString(),
        ...reportInput,
      };

      const discovered = runMultiAgentInvestigation(baseItem, items);
      const newItem =
        discovered.length > 0
          ? { ...baseItem, status: REPORT_STATUSES.MATCH_FOUND }
          : baseItem;

      setItems((prev) => [newItem, ...prev]);

      if (discovered.length > 0) {
        const newMatches = discovered.map((d) => d.match);
        const newVerifications = discovered.map((d) => d.verification);
        setMatches((prev) => [...newMatches, ...prev]);
        setVerifications((prev) => [...newVerifications, ...prev]);

        addNotification({
          type: 'match_alert',
          title: `Multi-Agent Alert: ${discovered.length} Potential Match${discovered.length > 1 ? 'es' : ''} Found (${discovered[0].match.overallConfidence}%)`,
          message: `Our investigation agents found a candidate match for "${newItem.name}".`,
          actionUrl: '/dashboard/matches',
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
    [items, addNotification]
  );

  const updateItemStatus = useCallback((itemId, nextStatus) => {
    setItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, status: nextStatus } : item))
    );
  }, []);

  const deleteItemReport = useCallback((itemId) => {
    setItems((prev) => prev.filter((item) => item.id !== itemId));
  }, []);

  const submitVerificationAnswers = useCallback(
    (verificationId, answersMap) => {
      const submittedAt = new Date().toISOString();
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

      addNotification({
        type: 'verification_request',
        title: 'Verification Answers Submitted',
        message: 'Your ownership verification details have been sent for administrator review.',
        actionUrl: `/dashboard/verification/${verificationId}`,
      });
    },
    [addNotification]
  );

  const reviewMatch = useCallback((matchId, decision) => {
    setMatches((prev) =>
      prev.map((m) =>
        m.id === matchId ? { ...m, verificationStatus: decision } : m
      )
    );
  }, []);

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

      if (approved) {
        const lostItem = items.find((i) => i.id === targetVer.lostItemId);
        setRecoveries((prev) => {
          const exists = prev.some((r) => r.itemId === targetVer.lostItemId);
          if (exists) return prev;
          return [
            {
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
            },
            ...prev,
          ];
        });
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

      setRecoveries((prev) =>
        prev.map((rec) =>
          rec.id === recoveryId
            ? {
                ...rec,
                currentStage: nextStage,
                updatedAt: now,
                stageDates: {
                  ...rec.stageDates,
                  [stageKey]: now,
                },
              }
            : rec
        )
      );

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
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const toggleUserStatus = useCallback((userId) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? { ...u, status: u.status === 'active' ? 'suspended' : 'active' }
          : u
      )
    );
  }, []);

  const value = useMemo(
    () => ({
      items,
      matches,
      verifications,
      recoveries,
      notifications,
      users,
      addReport,
      updateItemStatus,
      deleteItemReport,
      submitVerificationAnswers,
      reviewMatch,
      reviewVerification,
      advanceRecoveryStage,
      markNotificationRead,
      markAllNotificationsRead,
      toggleUserStatus,
      addNotification,
    }),
    [
      items,
      matches,
      verifications,
      recoveries,
      notifications,
      users,
      addReport,
      updateItemStatus,
      deleteItemReport,
      submitVerificationAnswers,
      reviewMatch,
      reviewVerification,
      advanceRecoveryStage,
      markNotificationRead,
      markAllNotificationsRead,
      toggleUserStatus,
      addNotification,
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
