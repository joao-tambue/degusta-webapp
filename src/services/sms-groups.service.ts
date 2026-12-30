import { api } from "@/lib/axions";

export type SmsGroup = {
  id: string;
  name: string;
  created_at?: string | null;
};

export type SmsGroupMember = {
  id: string;
  phone_number: string;
  name?: string | null;
};

export type SmsGroupPage = {
  members: SmsGroupMember[];
  total: number;
  page: number;
  pageSize: number;
};

type GroupAnswer = {
  members?: SmsGroupMember[] | null;
  pagination?: {
    total_itens?: number;
    page?: number;
    items_per_page?: number;
  } | null;
};

const MEMBERS_TIMEOUT = 60_000;

const groupPath = (id: string, rest = "") =>
  `/admin/sms/groups/${encodeURIComponent(id)}/${rest}`;

export const smsGroupsService = {
  async getAll(): Promise<SmsGroup[]> {
    const { data } = await api.get<SmsGroup[]>("/admin/sms/groups/");
    return data.map((group) => ({ ...group, id: String(group.id) }));
  },

  async getPage(id: string, page?: number): Promise<SmsGroupPage> {
    const { data } = await api.get<GroupAnswer>(groupPath(id), {
      params: page === undefined ? undefined : { page },
    });
    const members = data.members ?? [];
    return {
      members,
      total: data.pagination?.total_itens ?? members.length,
      page: data.pagination?.page ?? 0,
      pageSize: data.pagination?.items_per_page || members.length || 1,
    };
  },

  async getMembers(id: string): Promise<SmsGroupMember[]> {
    const first = await smsGroupsService.getPage(id);
    const pages = Math.ceil(first.total / first.pageSize);
    const found = [...first.members];
    for (let page = 1; page < pages; page += 1) {
      const next = await smsGroupsService.getPage(id, first.page + page);
      found.push(...next.members);
    }
    return [...new Map(found.map((member) => [member.id, member])).values()];
  },

  async create(name: string): Promise<SmsGroup> {
    const { data } = await api.post<SmsGroup>("/admin/sms/groups/", { name });
    return { ...data, id: String(data.id) };
  },

  async addMembers(id: string, userIds: number[]): Promise<void> {
    await api.post(
      groupPath(id, "members/"),
      { user_ids: userIds },
      { timeout: MEMBERS_TIMEOUT },
    );
  },

  async removeMember(id: string, memberId: string): Promise<void> {
    await api.delete(
      groupPath(id, `members/${encodeURIComponent(memberId)}/`),
    );
  },

  async remove(id: string): Promise<void> {
    await api.delete(groupPath(id));
  },

  async send(id: string, message: string): Promise<void> {
    await api.post(groupPath(id, "send/"), { message });
  },
};
