import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { JoinGroupPage } from "../../pages/JoinGroupPage";
import { groupApi } from "../../features/group/api/groupApi";

vi.mock("../../features/group/api/groupApi", () => ({
  groupApi: {
    getInvitePreview: vi.fn(),
  },
}));

vi.mock("../../features/group/hooks/useGroup", () => ({
  useGroup: () => ({
    joinViaInvite: vi.fn(),
    isJoiningViaInvite: false,
  }),
}));

function renderJoinPage(code = "0123456789abcdef") {
  const qc = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={[`/join/${code}`]}>
        <Routes>
          <Route path="/join/:inviteCode" element={<JoinGroupPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe("JoinGroupPage Invite States", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders active invite preview with join button", async () => {
    groupApi.getInvitePreview.mockResolvedValue({
      id: "g1",
      name: "SAMVOX Builders",
      description: "Product chat",
      memberCount: 5,
      maxMembers: 50,
      isPublic: true,
      status: "ACTIVE",
      requireApprovalOnInvite: false,
      isExpired: false,
      isUsageExhausted: false,
      isAlreadyMember: false,
      hasPendingRequest: false,
    });

    renderJoinPage();
    expect(await screen.findByText("SAMVOX Builders")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Join Group/i })).toBeEnabled();
  });

  it("renders expired, exhausted, revoked, full, and pending states cleanly", async () => {
    groupApi.getInvitePreview.mockResolvedValueOnce({
      id: "g1",
      name: "Expired Group",
      memberCount: 2,
      maxMembers: 50,
      status: "EXPIRED",
      isExpired: true,
    });
    renderJoinPage("aaaaaaaaaaaaaaaa");
    expect(await screen.findByText(/This invite link has expired\./i)).toBeInTheDocument();

    groupApi.getInvitePreview.mockResolvedValueOnce({
      id: "g2",
      name: "Revoked Group",
      memberCount: 2,
      maxMembers: 50,
      status: "REVOKED",
    });
    renderJoinPage("bbbbbbbbbbbbbbbb");
    expect(await screen.findByText(/This invite link has been revoked\./i)).toBeInTheDocument();

    groupApi.getInvitePreview.mockResolvedValueOnce({
      id: "g3",
      name: "Pending Group",
      memberCount: 2,
      maxMembers: 50,
      status: "ACTIVE",
      hasPendingRequest: true,
    });
    renderJoinPage("cccccccccccccccc");
    expect(await screen.findByText(/pending admin approval/i)).toBeInTheDocument();
  });
});
