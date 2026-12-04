import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import LoginPage from "@/pages/auth/LoginPage";
import { createAppStore } from "@/store";
import { ACCOUNT_ROLE, ACCOUNT_STATUS } from "@/constants/user.constants";
import * as authService from "@/services/auth.service";

vi.mock("@/services/auth.service", () => ({
  login: vi.fn(),
  completeTwoFactor: vi.fn(),
  resendTwoFactorCode: vi.fn(),
  logout: vi.fn(),
  refreshSession: vi.fn(),
}));

const session = {
  user: { accountRole: ACCOUNT_ROLE.ORGANIZER, accountStatus: ACCOUNT_STATUS.VERIFIED },
  accessToken: "token",
};

const renderLogin = () =>
  render(
    <Provider store={createAppStore()}>
      <MemoryRouter initialEntries={["/login"]}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/dashboard" element={<p>Dashboard</p>} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );

const submitPassword = () => {
  fireEvent.change(screen.getByLabelText(/Email/), { target: { value: "org@maidaan.app" } });
  fireEvent.change(screen.getByLabelText(/Password/), { target: { value: "Secret123" } });
  fireEvent.click(screen.getByRole("button", { name: "Log in" }));
};

describe("LoginPage", () => {
  beforeEach(() => vi.clearAllMocks());

  it("shows the lock on the form with a way to unlock", async () => {
    authService.login.mockResolvedValue({
      ok: false,
      status: 423,
      code: "ACCOUNT_LOCKED",
      message: "Too many wrong passwords. Try again in 15 minutes.",
      errors: [],
    });
    renderLogin();
    submitPassword();
    expect(await screen.findByRole("alert")).toHaveTextContent("Too many wrong passwords");
    expect(screen.getByRole("link", { name: "Reset my password" })).toBeInTheDocument();
  });

  it("asks admin roles for the emailed code, then signs in", async () => {
    authService.login.mockResolvedValue({
      ok: true,
      data: {
        twoFactorRequired: true,
        challengeToken: "challenge",
        maskedEmail: "o**@maidaan.app",
      },
    });
    authService.completeTwoFactor.mockResolvedValue({ ok: true, data: session });
    renderLogin();
    submitPassword();
    expect(await screen.findByText("Check your email")).toBeInTheDocument();
    expect(screen.getByText(/o\*\*@maidaan.app/)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Sign-in code/), { target: { value: "12ab3456" } });
    fireEvent.click(screen.getByLabelText(/Remember this device/));
    fireEvent.click(screen.getByRole("button", { name: "Verify and sign in" }));
    await waitFor(() =>
      expect(authService.completeTwoFactor).toHaveBeenCalledWith({
        challengeToken: "challenge",
        otp: "123456",
        rememberDevice: true,
      }),
    );
    expect(await screen.findByText("Dashboard")).toBeInTheDocument();
  });

  it("signs members straight in", async () => {
    authService.login.mockResolvedValue({ ok: true, data: session });
    renderLogin();
    submitPassword();
    expect(await screen.findByText("Dashboard")).toBeInTheDocument();
    expect(authService.completeTwoFactor).not.toHaveBeenCalled();
  });
});
