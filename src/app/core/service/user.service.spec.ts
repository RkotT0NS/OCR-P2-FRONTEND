import { TestBed } from "@angular/core/testing";
import {
  HttpTestingController,
  provideHttpClientTesting,
} from "@angular/common/http/testing";
import { UserService } from "./user.service";
import { Register } from "../models/Register";
import { Login } from "../models/Login";
import { CurrentUserDetails } from "../models/CurrentUserDetails";
import { UserDetails } from "../models/UserDetails";
import { UpdateCurrentUser } from "../models/UpdateCurrentUser";
import { UserListItem } from "../models/UserListItem";
import { UpdateUser } from "../models/UpdateUser";
import { provideHttpClient } from "@angular/common/http";

describe("UserService", () => {
  let service: UserService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [UserService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(UserService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it("should be created", () => {
    expect(service).toBeTruthy();
  });

  describe("register", () => {
    it("should send a POST request to /api/register with user data", () => {
      const mockUser: Register = {
        email: "test@example.com",
        password: "password123",
        username: "testuser",
      };

      service.register(mockUser).subscribe((response) => {
        expect(response).toBeTruthy();
      });

      const req = httpMock.expectOne("/api/register");
      expect(req.request.method).toBe("POST");
      expect(req.request.body).toEqual(mockUser);
      req.flush({});
    });

    it("should handle registration errors", () => {
      const mockUser: Register = {
        email: "test@example.com",
        password: "password123",
        username: "testuser",
      };
      const errorMessage = "Registration failed";

      service.register(mockUser).subscribe(
        () => fail("should have failed with 400 error"),
        (error) => {
          expect(error.status).toBe(400);
          expect(error.error).toBe(errorMessage);
        },
      );

      const req = httpMock.expectOne("/api/register");
      req.flush(errorMessage, { status: 400, statusText: "Bad Request" });
    });
  });

  describe("login", () => {
    it("should send a POST request to /api/login with credentials", () => {
      const mockLogin: Login = {
        email: "test@example.com",
        password: "password123",
      };
      const mockToken = "mock-jwt-token";

      service.login(mockLogin).subscribe((token) => {
        expect(token).toBe(mockToken);
      });

      const req = httpMock.expectOne("/api/login");
      expect(req.request.method).toBe("POST");
      expect(req.request.body).toEqual(mockLogin);
      expect(req.request.responseType).toBe("text");
      req.flush(mockToken);
    });

    it("should handle login errors", () => {
      const mockLogin: Login = {
        email: "test@example.com",
        password: "wrongpassword",
      };

      service.login(mockLogin).subscribe(
        () => fail("should have failed with 401 error"),
        (error) => {
          expect(error.status).toBe(401);
        },
      );

      const req = httpMock.expectOne("/api/login");
      req.flush("Unauthorized", { status: 401, statusText: "Unauthorized" });
    });
  });

  describe("getUsers", () => {
    it("should send a GET request to /users with authorization header", () => {
      const mockToken = "mock-jwt-token";
      const mockUsers: UserListItem[] = [
        { uuid: "user1", username: "User One" },
        { uuid: "user2", username: "User Two" },
      ];

      service.getUsers(mockToken).subscribe((users) => {
        expect(users).toEqual(mockUsers);
        expect(users.length).toBe(2);
      });

      const req = httpMock.expectOne("/users");
      expect(req.request.method).toBe("GET");
      expect(req.request.headers.get("Authorization")).toBe(
        `Bearer ${mockToken}`,
      );
      req.flush(mockUsers);
    });

    it("should handle unauthorized access", () => {
      const mockToken = "invalid-token";

      service.getUsers(mockToken).subscribe(
        () => fail("should have failed with 401 error"),
        (error) => {
          expect(error.status).toBe(401);
        },
      );

      const req = httpMock.expectOne("/users");
      req.flush("Unauthorized", { status: 401, statusText: "Unauthorized" });
    });
  });

  describe("getUser", () => {
    it("should send a GET request to /user/{userUuid} with authorization header", () => {
      const mockToken = "mock-jwt-token";
      const userUuid = "user-123";
      const mockUserDetails: UserDetails = {
        uuid: userUuid,
        username: "testuser",
        email: "test@example.com",
        createdAt: "2024-01-01",
      };

      service.getUser(mockToken, userUuid).subscribe((user) => {
        expect(user).toEqual(mockUserDetails);
        expect(user.uuid).toBe(userUuid);
      });

      const req = httpMock.expectOne(`/user/${userUuid}`);
      expect(req.request.method).toBe("GET");
      expect(req.request.headers.get("Authorization")).toBe(
        `Bearer ${mockToken}`,
      );
      req.flush(mockUserDetails);
    });

    it("should handle user not found", () => {
      const mockToken = "mock-jwt-token";
      const userUuid = "non-existent-user";

      service.getUser(mockToken, userUuid).subscribe(
        () => fail("should have failed with 404 error"),
        (error) => {
          expect(error.status).toBe(404);
        },
      );

      const req = httpMock.expectOne(`/user/${userUuid}`);
      req.flush("Not Found", { status: 404, statusText: "Not Found" });
    });
  });

  describe("getEditableUser", () => {
    it("should send a GET request to /api/manage/{userUuid} with authorization header", () => {
      const mockToken = "mock-jwt-token";
      const userUuid = "user-123";
      const mockCurrentUserDetails: CurrentUserDetails = {
        uuid: userUuid,
        username: "testuser",
        email: "test@example.com",
      };

      service.getEditableUser(mockToken, userUuid).subscribe((user) => {
        expect(user).toEqual(mockCurrentUserDetails);
      });

      const req = httpMock.expectOne(`/api/manage/${userUuid}`);
      expect(req.request.method).toBe("GET");
      expect(req.request.headers.get("Authorization")).toBe(
        `Bearer ${mockToken}`,
      );
      req.flush(mockCurrentUserDetails);
    });
  });

  describe("saveEditableUser", () => {
    it("should send a PUT request to /api/manage/{userUuid} with user data and authorization header", () => {
      const mockToken = "mock-jwt-token";
      const userUuid = "user-123";
      const mockUpdateUser: UpdateUser = {
        username: "updateduser",
        email: "updated@example.com",
      };
      const mockUserDetails: UserDetails = {
        uuid: userUuid,
        username: "updateduser",
        email: "updated@example.com",
        createdAt: "2024-01-01",
      };

      service
        .saveEditableUser(mockToken, userUuid, mockUpdateUser)
        .subscribe((user) => {
          expect(user).toEqual(mockUserDetails);
        });

      const req = httpMock.expectOne(`/api/manage/${userUuid}`);
      expect(req.request.method).toBe("PUT");
      expect(req.request.headers.get("Authorization")).toBe(
        `Bearer ${mockToken}`,
      );
      expect(req.request.body).toEqual(mockUpdateUser);
      req.flush(mockUserDetails);
    });

    it("should handle validation errors", () => {
      const mockToken = "mock-jwt-token";
      const userUuid = "user-123";
      const mockUpdateUser: UpdateUser = {
        username: "",
        email: "invalid-email",
      };

      service.saveEditableUser(mockToken, userUuid, mockUpdateUser).subscribe(
        () => fail("should have failed with 400 error"),
        (error) => {
          expect(error.status).toBe(400);
        },
      );

      const req = httpMock.expectOne(`/api/manage/${userUuid}`);
      req.flush("Validation Error", { status: 400, statusText: "Bad Request" });
    });
  });

  describe("deleteEditableUser", () => {
    it("should send a DELETE request to /api/manage/{userUuid} with authorization header", () => {
      const mockToken = "mock-jwt-token";
      const userUuid = "user-123";

      service.deleteEditableUser(mockToken, userUuid).subscribe((response) => {
        expect(response).toBeTruthy();
      });

      const req = httpMock.expectOne(`/api/manage/${userUuid}`);
      expect(req.request.method).toBe("DELETE");
      expect(req.request.headers.get("Authorization")).toBe(
        `Bearer ${mockToken}`,
      );
      req.flush({});
    });

    it("should handle delete errors", () => {
      const mockToken = "mock-jwt-token";
      const userUuid = "user-123";

      service.deleteEditableUser(mockToken, userUuid).subscribe(
        () => fail("should have failed with 403 error"),
        (error) => {
          expect(error.status).toBe(403);
        },
      );

      const req = httpMock.expectOne(`/api/manage/${userUuid}`);
      req.flush("Forbidden", { status: 403, statusText: "Forbidden" });
    });
  });

  describe("saveUser", () => {
    it("should send a PUT request to /me with user data and authorization header", () => {
      const mockToken = "mock-jwt-token";
      const mockUpdateCurrentUser: UpdateCurrentUser = {
        username: "updateduser",
        email: "updated@example.com",
      };
      const mockUserDetails: UserDetails = {
        uuid: "current-user-uuid",
        username: "updateduser",
        email: "updated@example.com",
        createdAt: "2024-01-01",
      };

      service.saveUser(mockToken, mockUpdateCurrentUser).subscribe((user) => {
        expect(user).toEqual(mockUserDetails);
      });

      const req = httpMock.expectOne("/me");
      expect(req.request.method).toBe("PUT");
      expect(req.request.headers.get("Authorization")).toBe(
        `Bearer ${mockToken}`,
      );
      expect(req.request.body).toEqual(mockUpdateCurrentUser);
      req.flush(mockUserDetails);
    });

    it("should handle update errors", () => {
      const mockToken = "mock-jwt-token";
      const mockUpdateCurrentUser: UpdateCurrentUser = {
        username: "",
        email: "invalid",
      };

      service.saveUser(mockToken, mockUpdateCurrentUser).subscribe(
        () => fail("should have failed with 400 error"),
        (error) => {
          expect(error.status).toBe(400);
        },
      );

      const req = httpMock.expectOne("/me");
      req.flush("Validation Error", { status: 400, statusText: "Bad Request" });
    });
  });

  describe("getCurrentUser", () => {
    it("should send a GET request to /me with authorization header", () => {
      const mockToken = "mock-jwt-token";
      const mockCurrentUserDetails: CurrentUserDetails = {
        uuid: "current-user-uuid",
        username: "currentuser",
        email: "current@example.com",
      };

      service.getCurrentUser(mockToken).subscribe((user) => {
        expect(user).toEqual(mockCurrentUserDetails);
      });

      const req = httpMock.expectOne("/me");
      expect(req.request.method).toBe("GET");
      expect(req.request.headers.get("Authorization")).toBe(
        `Bearer ${mockToken}`,
      );
      req.flush(mockCurrentUserDetails);
    });

    it("should handle unauthorized access", () => {
      const mockToken = "invalid-token";

      service.getCurrentUser(mockToken).subscribe(
        () => fail("should have failed with 401 error"),
        (error) => {
          expect(error.status).toBe(401);
        },
      );

      const req = httpMock.expectOne("/me");
      req.flush("Unauthorized", { status: 401, statusText: "Unauthorized" });
    });
  });

  describe("deleteCurrentUser", () => {
    it("should send a DELETE request to /me with authorization header", () => {
      const mockToken = "mock-jwt-token";

      service.deleteCurrentUser(mockToken).subscribe((response) => {
        expect(response).toBeTruthy();
      });

      const req = httpMock.expectOne("/me");
      expect(req.request.method).toBe("DELETE");
      expect(req.request.headers.get("Authorization")).toBe(
        `Bearer ${mockToken}`,
      );
      req.flush({});
    });

    it("should handle delete errors", () => {
      const mockToken = "mock-jwt-token";

      service.deleteCurrentUser(mockToken).subscribe(
        () => fail("should have failed with 403 error"),
        (error) => {
          expect(error.status).toBe(403);
        },
      );

      const req = httpMock.expectOne("/me");
      req.flush("Forbidden", { status: 403, statusText: "Forbidden" });
    });
  });
});
