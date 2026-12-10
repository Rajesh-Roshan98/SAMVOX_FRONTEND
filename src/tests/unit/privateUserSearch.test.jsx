import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { UserSearchModal } from "../../features/user/components/UserSearchModal";

const mockUseUserSearch = vi.fn();

vi.mock("../../features/user/hooks/useUserSearch", () => ({
  useUserSearch: (...args) => mockUseUserSearch(...args),
}));

vi.mock("../../features/chat/hooks/useChats", () => ({
  useChats: () => ({
    createDirectChat: vi.fn(),
  }),
}));

describe("UserSearchModal Private Discovery", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders private empty state without global user suggestions", () => {
    mockUseUserSearch.mockReturnValue({
      isSearchActive: false,
      debouncedQuery: "",
      searchResults: [],
      isSearching: false,
      recentContacts: [],
      isLoadingRecent: false,
      savedContacts: [],
      isLoadingContacts: false,
      addContact: vi.fn(),
      removeContact: vi.fn(),
    });

    render(<UserSearchModal isOpen={true} onClose={vi.fn()} />);
    expect(screen.getByText(/Start a private conversation/i)).toBeInTheDocument();
    expect(screen.queryByText(/Suggested People/i)).not.toBeInTheDocument();
  });

  it("renders Saved Contacts and Recent Chats when populated", () => {
    mockUseUserSearch.mockReturnValue({
      isSearchActive: false,
      debouncedQuery: "",
      searchResults: [],
      isSearching: false,
      recentContacts: [{ id: "u2", name: "Recent Pal", username: "recentpal", isOnline: false }],
      isLoadingRecent: false,
      savedContacts: [{ id: "u1", name: "Saved Friend", username: "savedfriend", isOnline: true }],
      isLoadingContacts: false,
      addContact: vi.fn(),
      removeContact: vi.fn(),
    });

    render(<UserSearchModal isOpen={true} onClose={vi.fn()} />);
    expect(screen.getByText(/Saved Contacts/i)).toBeInTheDocument();
    expect(screen.getByText("Saved Friend")).toBeInTheDocument();
    expect(screen.getByText(/Recent Chats/i)).toBeInTheDocument();
    expect(screen.getByText("Recent Pal")).toBeInTheDocument();
  });
});
