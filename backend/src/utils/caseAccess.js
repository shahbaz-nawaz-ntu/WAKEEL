import Case from '../models/Case.js';

export const isAssociateRole = (user) =>
  ['associate', 'attorney'].includes((user?.role || '').toLowerCase());

export const isCaseAssignedToUser = (caseItem, user) => {
  if (!caseItem || !user) return false;
  const userIdStr = user._id ? String(user._id) : '';
  const assignedIdStr = caseItem.assignedToUser ? String(caseItem.assignedToUser) : '';
  const assignedName = (caseItem.assignedTo || '').trim().toLowerCase();
  const userName = (user.name || '').trim().toLowerCase();
  return (
    (Boolean(userIdStr) && Boolean(assignedIdStr) && assignedIdStr === userIdStr) ||
    (Boolean(userName) && Boolean(assignedName) && assignedName === userName)
  );
};

export const getAssignedCaseQuery = (user) => ({
  $or: [
    { assignedToUser: user._id },
    ...(user?.name ? [{ assignedTo: user.name }] : []),
  ],
});

export const getAssignedCaseIds = async (user) => {
  const assignedCases = await Case.find(getAssignedCaseQuery(user)).select('_id');
  return assignedCases.map((c) => c._id);
};

export const canUserAccessCaseId = async (caseId, user) => {
  if (!isAssociateRole(user)) return true;
  if (!caseId) return false;
  const caseItem = await Case.findById(caseId);
  return isCaseAssignedToUser(caseItem, user);
};
