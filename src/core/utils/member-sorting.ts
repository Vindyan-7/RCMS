/**
 * Utility for sorting members in ascending Club Membership ID order.
 * Sorts by the numeric portion of the Club Membership ID (e.g. SAC-RC-0001, SAC-RC-0002, ..., SAC-RC-0050, SAC-RC-0051).
 */

export interface MemberSortable {
  clubMembershipId?: string | null;
  club_membership_id?: string | null;
  memberId?: string | null;
  member_id?: string | null;
  membershipId?: string | null;
  membership_id?: string | null;
  id?: string | null;
}

export function compareMembersByClubMembershipId<T extends MemberSortable>(a: T, b: T): number {
  const parseId = (item: T) => {
    const rawMembershipId = (
      item.clubMembershipId ||
      item.club_membership_id ||
      item.memberId ||
      item.member_id ||
      item.membershipId ||
      item.membership_id ||
      ""
    ).trim();

    if (!rawMembershipId) {
      return {
        num: Number.MAX_SAFE_INTEGER,
        idStr: (item.id || "").trim(),
      };
    }

    // Extract trailing numeric sequence (e.g. "SAC-RC-26076" -> 26076, "SAC-RC-0051" -> 51)
    const match = rawMembershipId.match(/(\d+)$/) || rawMembershipId.match(/(\d+)/);
    const num = match ? parseInt(match[1], 10) : Number.MAX_SAFE_INTEGER;
    return { num, idStr: rawMembershipId };
  };

  const aVal = parseId(a);
  const bVal = parseId(b);

  if (aVal.num !== bVal.num) {
    return aVal.num - bVal.num;
  }
  return aVal.idStr.localeCompare(bVal.idStr, undefined, { numeric: true, sensitivity: "base" });
}

export function sortMembersByClubMembershipId<T extends MemberSortable>(membersList: T[]): T[] {
  if (!membersList || membersList.length === 0) return [];
  return [...membersList].sort(compareMembersByClubMembershipId);
}
