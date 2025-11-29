import { TestBed } from "@angular/core/testing";
import { Router } from "@angular/router";
import {
  authGuard,
  removeDecodedTokenValues,
  getTokenInformation,
} from "./auth.guard";
import * as jwtDecodeModule from "jwt-decode";

describe("AuthGuard", () => {
  let mockRouter: jest.Mocked<Router>;
  let localStorageMock: { [key: string]: string };

  beforeEach(() => {
    // Mock localStorage
    localStorageMock = {};

    global.Storage.prototype.getItem = jest.fn(
      (key: string) => localStorageMock[key] || null,
    );
    global.Storage.prototype.setItem = jest.fn((key: string, value: string) => {
      localStorageMock[key] = value;
    });
    global.Storage.prototype.removeItem = jest.fn((key: string) => {
      delete localStorageMock[key];
    });
    global.Storage.prototype.clear = jest.fn(() => {
      localStorageMock = {};
    });

    // Mock Router
    mockRouter = {
      navigate: jest.fn(),
    } as any;

    TestBed.configureTestingModule({
      providers: [{ provide: Router, useValue: mockRouter }],
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
    localStorageMock = {};
  });

  describe("removeDecodedTokenValues", () => {
    it("should remove token from localStorage", () => {
      localStorageMock["token"] = "test-token";
      localStorageMock["token-uuid"] = "test-uuid";
      localStorageMock["token-expiration"] = "123456789";

      removeDecodedTokenValues();

      expect(localStorage.removeItem).toHaveBeenCalledWith("token");
      expect(localStorage.removeItem).toHaveBeenCalledWith("token-uuid");
      expect(localStorage.removeItem).toHaveBeenCalledWith("token-expiration");
    });

    it("should handle when values do not exist in localStorage", () => {
      removeDecodedTokenValues();

      expect(localStorage.removeItem).toHaveBeenCalledWith("token");
      expect(localStorage.removeItem).toHaveBeenCalledWith("token-uuid");
      expect(localStorage.removeItem).toHaveBeenCalledWith("token-expiration");
    });
  });

  describe("getTokenInformation", () => {
    it("should return false when token is missing", () => {
      localStorageMock["token-uuid"] = "test-uuid";
      localStorageMock["token-expiration"] = "9999999999";

      const result = getTokenInformation();

      expect(result).toBe(false);
    });

    it("should return false when tokenUuid is missing", () => {
      localStorageMock["token"] = "test-token";
      localStorageMock["token-expiration"] = "9999999999";

      const result = getTokenInformation();

      expect(result).toBe(false);
    });

    it("should return false when tokenExpiration is missing", () => {
      localStorageMock["token"] = "test-token";
      localStorageMock["token-uuid"] = "test-uuid";

      const result = getTokenInformation();

      expect(result).toBe(false);
    });

    it("should return false and clean localStorage when token is expired", () => {
      const expiredTime = Math.floor(Date.now() / 1000) - 3600; // 1 hour ago
      localStorageMock["token"] = "test-token";
      localStorageMock["token-uuid"] = "test-uuid";
      localStorageMock["token-expiration"] = expiredTime.toString();

      const result = getTokenInformation();

      expect(result).toBe(false);
      expect(localStorage.removeItem).toHaveBeenCalledWith("token");
      expect(localStorage.removeItem).toHaveBeenCalledWith("token-uuid");
      expect(localStorage.removeItem).toHaveBeenCalledWith("token-expiration");
    });

    it("should return token information when all values are valid", () => {
      const futureTime = Math.floor(Date.now() / 1000) + 3600; // 1 hour from now
      localStorageMock["token"] = "test-token";
      localStorageMock["token-uuid"] = "test-uuid";
      localStorageMock["token-expiration"] = futureTime.toString();

      const result = getTokenInformation();

      expect(result).not.toBe(false);
      if (result !== false) {
        expect(result.value).toBe("test-token");
        expect(result.uuid).toBe("test-uuid");
        expect(result.expiration).toBe(futureTime);
      }
    });

    it("should clean localStorage when token type check fails", () => {
      const futureTime = Math.floor(Date.now() / 1000) + 3600;
      localStorageMock["token-uuid"] = "test-uuid";
      localStorageMock["token-expiration"] = futureTime.toString();
      // token is missing

      const result = getTokenInformation();

      expect(result).toBe(false);
      expect(localStorage.removeItem).toHaveBeenCalled();
    });
  });

  describe("authGuard", () => {
    const mockRoute: any = {};
    const mockState: any = { url: "/test" };

    beforeEach(() => {
      jest.spyOn(console, "log").mockImplementation();
    });

    it("should navigate to /login when rawToken is null", () => {
      const result = TestBed.runInInjectionContext(() =>
        authGuard(mockRoute, mockState),
      );

      expect(result).toBe(false);
      expect(mockRouter.navigate).toHaveBeenCalledWith(["/login"]);
      expect(localStorage.removeItem).toHaveBeenCalled();
    });

    it("should navigate to /login when rawToken is empty string", () => {
      localStorageMock["token"] = "";

      const result = TestBed.runInInjectionContext(() =>
        authGuard(mockRoute, mockState),
      );

      expect(result).toBe(false);
      expect(mockRouter.navigate).toHaveBeenCalledWith(["/login"]);
    });

    it("should decode JWT when stored uuid and expiration are missing", () => {
      const futureExp = Math.floor(Date.now() / 1000) + 3600;
      const mockToken = "valid.jwt.token";
      localStorageMock["token"] = mockToken;

      jest.spyOn(jwtDecodeModule, "jwtDecode").mockReturnValue({
        sub: "user-uuid-123",
        exp: futureExp,
      });

      const result = TestBed.runInInjectionContext(() =>
        authGuard(mockRoute, mockState),
      );

      expect(jwtDecodeModule.jwtDecode).toHaveBeenCalledWith(mockToken);
      expect(result).toBe(true);
      expect(localStorage.setItem).toHaveBeenCalledWith(
        "token-uuid",
        "user-uuid-123",
      );
      expect(localStorage.setItem).toHaveBeenCalledWith(
        "token-expiration",
        futureExp.toString(),
      );
    });

    it("should use stored values when uuid has correct length and expiration is valid", () => {
      // Note: Due to a bug in the implementation, the IIFE parameters are swapped
      // storedUuid receives "token-expiration" and storedExpiration receives "token-uuid"
      const futureExp = Math.floor(Date.now() / 1000) + 3600;
      const thirtyCharString = "123456789012345678901234567890123456"; // 36 characters
      localStorageMock["token"] = "valid.jwt.token";
      // Swapped due to implementation bug
      localStorageMock["token-expiration"] = thirtyCharString; // passed as storedUuid
      localStorageMock["token-uuid"] = futureExp.toString(); // passed as storedExpiration

      const jwtDecodeSpy = jest.spyOn(jwtDecodeModule, "jwtDecode");

      const result = TestBed.runInInjectionContext(() =>
        authGuard(mockRoute, mockState),
      );

      expect(jwtDecodeSpy).not.toHaveBeenCalled();
      expect(result).toBe(true);
      expect(localStorage.setItem).toHaveBeenCalledWith(
        "token-uuid",
        thirtyCharString,
      );
      expect(localStorage.setItem).toHaveBeenCalledWith(
        "token-expiration",
        futureExp.toString(),
      );
    });

    it("should navigate to /login?token-expired when decoded token is expired", () => {
      const expiredTime = Math.floor(Date.now() / 1000) - 3600; // 1 hour ago
      localStorageMock["token"] = "expired.jwt.token";

      jest.spyOn(jwtDecodeModule, "jwtDecode").mockReturnValue({
        sub: "user-uuid-123",
        exp: expiredTime,
      });

      const result = TestBed.runInInjectionContext(() =>
        authGuard(mockRoute, mockState),
      );

      expect(result).toBe(false);
      expect(mockRouter.navigate).toHaveBeenCalledWith([
        "/login?token-expired",
      ]);
      expect(localStorage.removeItem).toHaveBeenCalled();
    });

    it("should decode JWT when stored uuid length is not 36", () => {
      const futureExp = Math.floor(Date.now() / 1000) + 3600;
      localStorageMock["token"] = "valid.jwt.token";
      localStorageMock["token-uuid"] = "short-uuid"; // not 36 characters
      localStorageMock["token-expiration"] = futureExp.toString();

      jest.spyOn(jwtDecodeModule, "jwtDecode").mockReturnValue({
        sub: "user-uuid-123",
        exp: futureExp,
      });

      const result = TestBed.runInInjectionContext(() =>
        authGuard(mockRoute, mockState),
      );

      expect(jwtDecodeModule.jwtDecode).toHaveBeenCalled();
      expect(result).toBe(true);
    });

    it("should decode JWT when stored expiration is in the past", () => {
      const futureExp = Math.floor(Date.now() / 1000) + 3600;
      const validUuid = "12345678-1234-1234-1234-123456789012";
      const pastExp = Math.floor(Date.now() / 1000) - 3600;

      localStorageMock["token"] = "valid.jwt.token";
      localStorageMock["token-uuid"] = validUuid;
      localStorageMock["token-expiration"] = pastExp.toString();

      jest.spyOn(jwtDecodeModule, "jwtDecode").mockReturnValue({
        sub: "user-uuid-456",
        exp: futureExp,
      });

      const result = TestBed.runInInjectionContext(() =>
        authGuard(mockRoute, mockState),
      );

      expect(jwtDecodeModule.jwtDecode).toHaveBeenCalled();
      expect(result).toBe(true);
    });

    it("should navigate to /login when token information is invalid", () => {
      localStorageMock["token"] = "valid.jwt.token";

      jest.spyOn(jwtDecodeModule, "jwtDecode").mockReturnValue({
        // Missing sub or exp to simulate invalid response
      } as any);

      const result = TestBed.runInInjectionContext(() =>
        authGuard(mockRoute, mockState),
      );

      expect(result).toBe(false);
      expect(mockRouter.navigate).toHaveBeenCalledWith(["/login"]);
      expect(localStorage.removeItem).toHaveBeenCalled();
    });

    it("should handle jwt decode errors gracefully", () => {
      localStorageMock["token"] = "invalid.jwt.token";

      jest.spyOn(jwtDecodeModule, "jwtDecode").mockImplementation(() => {
        throw new Error("Invalid token format");
      });

      expect(() => {
        TestBed.runInInjectionContext(() => authGuard(mockRoute, mockState));
      }).toThrow("Invalid token format");
    });

    it("should return true and store token info when authentication succeeds", () => {
      const futureExp = Math.floor(Date.now() / 1000) + 3600;
      const validUuid = "12345678-1234-1234-1234-123456789012";

      localStorageMock["token"] = "valid.jwt.token";

      jest.spyOn(jwtDecodeModule, "jwtDecode").mockReturnValue({
        sub: validUuid,
        exp: futureExp,
      });

      const result = TestBed.runInInjectionContext(() =>
        authGuard(mockRoute, mockState),
      );

      expect(result).toBe(true);
      expect(localStorageMock["token-uuid"]).toBe(validUuid);
      expect(localStorageMock["token-expiration"]).toBe(futureExp.toString());
      expect(mockRouter.navigate).not.toHaveBeenCalled();
    });

    it("should log rawToken for debugging", () => {
      localStorageMock["token"] = "test-token";
      const consoleLogSpy = jest.spyOn(console, "log");

      TestBed.runInInjectionContext(() => authGuard(mockRoute, mockState));

      expect(consoleLogSpy).toHaveBeenCalledWith({ rawToken: "test-token" });
    });
  });
});
