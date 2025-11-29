import { ComponentFixture, TestBed } from "@angular/core/testing";
import { Router } from "@angular/router";
import { of } from "rxjs";
import { DashboardComponent } from "./dashboard.component";
import { provideHttpClient } from "@angular/common/http";
import { UserService } from "../../core/service/user.service";
import { CurrentUserDetails } from "../../core/models/CurrentUserDetails";
import { UserListItem } from "../../core/models/UserListItem";
import * as authGuard from "../../auth.guard";

// Mock the auth guard module
jest.mock("../../auth.guard", () => ({
  getTokenInformation: jest.fn(),
  removeDecodedTokenValues: jest.fn(),
}));

describe("DashboardComponent", () => {
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;
  let mockRouter: jest.Mocked<Router>;
  let mockUserService: jest.Mocked<UserService>;
  let getTokenInformationSpy: jest.SpyInstance;

  const mockTokenInfo = {
    value: "mock-token-123",
    uuid: "user-uuid-123",
    expiration: 1234567890,
  };

  const mockCurrentUser: CurrentUserDetails = {
    firstName: "John",
    lastName: "Doe",
    login: "johndoe",
    created_at: "2023-01-01T00:00:00Z",
    updated_at: "2023-06-01T00:00:00Z",
    isAdmin: false,
  };

  const mockUserList: UserListItem[] = [
    { uuid: "user-uuid-123", login: "johndoe" },
    { uuid: "user-uuid-456", login: "janedoe" },
    { uuid: "user-uuid-789", login: "bobsmith" },
  ];

  beforeEach(async () => {
    // Create mocks
    mockRouter = {
      navigate: jest.fn(),
    } as any;

    mockUserService = {
      getUsers: jest.fn(),
      getCurrentUser: jest.fn(),
      saveUser: jest.fn(),
    } as any;

    getTokenInformationSpy = jest.spyOn(authGuard, "getTokenInformation");

    await TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [
        provideHttpClient(),
        { provide: Router, useValue: mockRouter },
        { provide: UserService, useValue: mockUserService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("Component Initialization", () => {
    it("should create the component", () => {
      expect(component).toBeTruthy();
    });

    it("should initialize all signals with default values", () => {
      expect(component.firstNameUpdate()).toBe(false);
      expect(component.firstNameValid()).toBe(false);
      expect(component.lastNameUpdate()).toBe(false);
      expect(component.lastNameValid()).toBe(false);
      expect(component.passwordUpdate()).toBe(false);
      expect(component.passwordValid()).toBe(false);
      expect(component.loginUpdate()).toBe(false);
      expect(component.loginValid()).toBe(false);
    });

    it("should initialize computed signals correctly", () => {
      expect(component.isUncommittedUpdateValid()).toBe(true);
      expect(component.hasUncommittedUpdate()).toBe(false);
      expect(component.isUpdatable()).toBe(false);
    });
  });

  describe("ngOnInit", () => {
    it("should redirect to login when token information is false", async () => {
      getTokenInformationSpy.mockReturnValue(false);

      await component.ngOnInit();

      expect(mockRouter.navigate).toHaveBeenCalledWith(["/login"]);
      expect(mockUserService.getUsers).not.toHaveBeenCalled();
      expect(mockUserService.getCurrentUser).not.toHaveBeenCalled();
    });

    it("should load user data when valid token exists", async () => {
      getTokenInformationSpy.mockReturnValue(mockTokenInfo);
      mockUserService.getUsers.mockReturnValue(of(mockUserList));
      mockUserService.getCurrentUser.mockReturnValue(of(mockCurrentUser));

      await component.ngOnInit();

      expect(component.userUuid).toBe(mockTokenInfo.uuid);
      expect(mockUserService.getUsers).toHaveBeenCalledWith(
        mockTokenInfo.value,
      );
      expect(mockUserService.getCurrentUser).toHaveBeenCalledWith(
        mockTokenInfo.value,
      );
    });

    it("should filter out current user from user list", async () => {
      getTokenInformationSpy.mockReturnValue(mockTokenInfo);
      mockUserService.getUsers.mockReturnValue(of(mockUserList));
      mockUserService.getCurrentUser.mockReturnValue(of(mockCurrentUser));

      await component.ngOnInit();

      expect(component.userList).toBeDefined();
      expect(component.userList?.length).toBe(2);
      expect(
        component.userList?.find((u) => u.uuid === "user-uuid-123"),
      ).toBeUndefined();
      expect(
        component.userList?.find((u) => u.uuid === "user-uuid-456"),
      ).toBeDefined();
      expect(
        component.userList?.find((u) => u.uuid === "user-uuid-789"),
      ).toBeDefined();
    });

    it("should format dates in current user details", async () => {
      getTokenInformationSpy.mockReturnValue(mockTokenInfo);
      mockUserService.getUsers.mockReturnValue(of(mockUserList));
      mockUserService.getCurrentUser.mockReturnValue(of(mockCurrentUser));

      await component.ngOnInit();

      expect(component.currentUserDetails).toBeDefined();
      expect(component.currentUserDetails?.firstName).toBe("John");
      expect(component.currentUserDetails?.lastName).toBe("Doe");
      expect(component.currentUserDetails?.login).toBe("johndoe");
      // The dates should be formatted using Intl.DateTimeFormat
      expect(component.currentUserDetails?.created_at).not.toBe(
        "2023-01-01T00:00:00Z",
      );
      expect(component.currentUserDetails?.updated_at).not.toBe(
        "2023-06-01T00:00:00Z",
      );
    });
  });

  describe("update method", () => {
    let mockEvent: SubmitEvent;
    let mockFormData: FormData;

    beforeEach(() => {
      mockFormData = new FormData();
      const mockForm = document.createElement("form");

      mockEvent = {
        preventDefault: jest.fn(),
        target: mockForm,
      } as any;

      jest.spyOn(window, "FormData").mockImplementation(() => mockFormData);
    });

    it("should prevent default form submission", () => {
      getTokenInformationSpy.mockReturnValue(false);

      component.update(mockEvent);

      expect(mockEvent.preventDefault).toHaveBeenCalled();
    });

    it("should redirect to login when token information is false", () => {
      getTokenInformationSpy.mockReturnValue(false);

      component.update(mockEvent);

      expect(mockRouter.navigate).toHaveBeenCalledWith(["/login"]);
      expect(mockUserService.saveUser).not.toHaveBeenCalled();
    });

    it("should reset update signals after successful save", () => {
      getTokenInformationSpy.mockReturnValue(mockTokenInfo);
      component.firstNameUpdate.set(true);
      component.lastNameUpdate.set(true);
      component.passwordUpdate.set(true);
      component.loginUpdate.set(true);
      mockUserService.saveUser.mockReturnValue(of({} as any));

      component.update(mockEvent);

      expect(component.firstNameUpdate()).toBe(false);
      expect(component.lastNameUpdate()).toBe(false);
      expect(component.passwordUpdate()).toBe(false);
      expect(component.loginUpdate()).toBe(false);
    });

    it("should not update currentUserDetails if it is undefined", () => {
      getTokenInformationSpy.mockReturnValue(mockTokenInfo);
      component.currentUserDetails = undefined;
      mockFormData.set("firstName", "Jane");
      mockUserService.saveUser.mockReturnValue(of({} as any));

      expect(() => component.update(mockEvent)).not.toThrow();
    });
    // The three following tests ordering is needed to avoid remnant FormData values
    it("should only update fields that are provided", () => {
      getTokenInformationSpy.mockReturnValue(mockTokenInfo);
      component.currentUserDetails = { ...mockCurrentUser };
      mockFormData.set("firstName", "Jane");
      // Only firstName is set
      mockUserService.saveUser.mockReturnValue(of({} as any));

      component.update(mockEvent);

      expect(component.currentUserDetails.firstName).toBe("Jane");
      expect(component.currentUserDetails.lastName).toBe("Doe"); // Unchanged
      expect(component.currentUserDetails.login).toBe("johndoe"); // Unchanged
    });

    it("should extract form data and call saveUser", () => {
      getTokenInformationSpy.mockReturnValue(mockTokenInfo);
      mockFormData.set("firstName", "Jane");
      mockFormData.set("lastName", "Smith");
      mockFormData.set("login", "janesmith");
      mockFormData.set("currentPassword", "oldpass123");
      mockFormData.set("newPassword", "newpass123");
      mockUserService.saveUser.mockReturnValue(of({} as any));

      component.update(mockEvent);

      expect(mockUserService.saveUser).toHaveBeenCalledWith(
        mockTokenInfo.value,
        {
          firstName: "Jane",
          lastName: "Smith",
          login: "janesmith",
          currentPassword: "oldpass123",
          newPassword: "newpass123",
        },
      );
    });

    it("should update currentUserDetails after successful save", () => {
      getTokenInformationSpy.mockReturnValue(mockTokenInfo);
      component.currentUserDetails = { ...mockCurrentUser };
      mockFormData.set("firstName", "Jane");
      mockFormData.set("lastName", "Smith");
      mockFormData.set("login", "janesmith");
      mockUserService.saveUser.mockReturnValue(of({} as any));

      component.update(mockEvent);

      expect(component.currentUserDetails.firstName).toBe("Jane");
      expect(component.currentUserDetails.lastName).toBe("Smith");
      expect(component.currentUserDetails.login).toBe("janesmith");
    });
  });

  describe("Computed Signals", () => {
    describe("isUncommittedUpdateValid", () => {
      it("should return true when no updates are pending", () => {
        expect(component.isUncommittedUpdateValid()).toBe(true);
      });

      it("should return false when firstName is updated but invalid", () => {
        component.firstNameUpdate.set(true);
        component.firstNameValid.set(false);

        expect(component.isUncommittedUpdateValid()).toBe(false);
      });

      it("should return true when firstName is updated and valid", () => {
        component.firstNameUpdate.set(true);
        component.firstNameValid.set(true);

        expect(component.isUncommittedUpdateValid()).toBe(true);
      });

      it("should return false when any field is updated but invalid", () => {
        component.firstNameUpdate.set(true);
        component.firstNameValid.set(true);
        component.lastNameUpdate.set(true);
        component.lastNameValid.set(false);

        expect(component.isUncommittedUpdateValid()).toBe(false);
      });

      it("should return true when all updated fields are valid", () => {
        component.firstNameUpdate.set(true);
        component.firstNameValid.set(true);
        component.lastNameUpdate.set(true);
        component.lastNameValid.set(true);
        component.passwordUpdate.set(true);
        component.passwordValid.set(true);

        expect(component.isUncommittedUpdateValid()).toBe(true);
      });
    });

    describe("hasUncommittedUpdate", () => {
      it("should return false when no updates are pending", () => {
        expect(component.hasUncommittedUpdate()).toBe(false);
      });

      it("should return true when firstName has update", () => {
        component.firstNameUpdate.set(true);

        expect(component.hasUncommittedUpdate()).toBe(true);
      });

      it("should return true when any field has update", () => {
        component.passwordUpdate.set(true);

        expect(component.hasUncommittedUpdate()).toBe(true);
      });

      it("should return true when multiple fields have updates", () => {
        component.firstNameUpdate.set(true);
        component.loginUpdate.set(true);

        expect(component.hasUncommittedUpdate()).toBe(true);
      });
    });

    describe("isUpdatable", () => {
      it("should return false when no updates are pending", () => {
        expect(component.isUpdatable()).toBe(false);
      });

      it("should return false when updates exist but are invalid", () => {
        component.firstNameUpdate.set(true);
        component.firstNameValid.set(false);

        expect(component.isUpdatable()).toBe(false);
      });

      it("should return true when updates exist and are valid", () => {
        component.firstNameUpdate.set(true);
        component.firstNameValid.set(true);

        expect(component.isUpdatable()).toBe(true);
      });

      it("should return true when multiple valid updates exist", () => {
        component.firstNameUpdate.set(true);
        component.firstNameValid.set(true);
        component.lastNameUpdate.set(true);
        component.lastNameValid.set(true);

        expect(component.isUpdatable()).toBe(true);
      });

      it("should return false when some updates are invalid", () => {
        component.firstNameUpdate.set(true);
        component.firstNameValid.set(true);
        component.lastNameUpdate.set(true);
        component.lastNameValid.set(false);

        expect(component.isUpdatable()).toBe(false);
      });
    });
  });

  describe("Signal State Management", () => {
    it("should update firstName signals independently", () => {
      component.firstNameUpdate.set(true);
      component.firstNameValid.set(true);

      expect(component.firstNameUpdate()).toBe(true);
      expect(component.firstNameValid()).toBe(true);
      expect(component.lastNameUpdate()).toBe(false);
      expect(component.lastNameValid()).toBe(false);
    });

    it("should update all signals independently", () => {
      component.firstNameUpdate.set(true);
      component.lastNameUpdate.set(true);
      component.passwordUpdate.set(true);
      component.loginUpdate.set(true);

      expect(component.firstNameUpdate()).toBe(true);
      expect(component.lastNameUpdate()).toBe(true);
      expect(component.passwordUpdate()).toBe(true);
      expect(component.loginUpdate()).toBe(true);
    });

    it("should update validity signals independently from update signals", () => {
      component.firstNameUpdate.set(true);
      component.firstNameValid.set(false);

      expect(component.firstNameUpdate()).toBe(true);
      expect(component.firstNameValid()).toBe(false);
    });
  });
});
