describe("User with admin role (administrator)", () => {
  it("can login", () => {
    cy.visit("/");
    cy.get("body").find("a").contains("login").click();
    cy.location("pathname").should("equal", "/login");
    cy.get('[formcontrolname="login"]').type("taster");
    cy.get('[formcontrolname="password"]').type("dcba");
    cy.get(".btn-primary").click();
    cy.location("pathname").should("equal", "/dashboard");
  });
  it("can edit standard user", () => {
    cy.visit("/");
    cy.get("body").find("a").contains("login").click();
    cy.location("pathname").should("equal", "/login");
    cy.get('[formcontrolname="login"]').type("taster");
    cy.get('[formcontrolname="password"]').type("dcba");
    cy.get(".btn-primary").click();
    cy.location("pathname").should("equal", "/dashboard");
    //
    cy.get(".card-body ul")
      .find('a[href="/dashboard/edit/065a9b61-c54e-11f0-985e-f23901e53772"]')
      .click();
    cy.location("pathname").should(
      "equal",
      "/dashboard/edit/065a9b61-c54e-11f0-985e-f23901e53772",
    );

    cy.get("app-first-name-field")
      .find("button")
      .contains("edit first name")
      .click();
    cy.get('[name="firstName"]').clear();
    cy.get('[name="firstName"]').type("first name"); // was Bruce

    cy.get("app-last-name-field")
      .find("button")
      .contains("edit last name")
      .click();
    cy.get('[name="lastName"]').clear();
    cy.get('[name="lastName"]').type("last name"); // was Wayne

    cy.get("app-login-field").find("button").contains("edit login").click();
    cy.get('[name="login"]').clear();
    cy.get('[name="login"]').type("no one"); // was batman

    cy.get("app-password-override-field")
      .find("button")
      .contains("edit password")
      .click();
    cy.get('[name="password"]').type("12345678"); // was 1234

    const formHeader = cy
      .get("form")
      .find("p")
      .contains("Editable user information");
    formHeader.find("button").contains("save updated values").click();
    // form edition are unlocked and even if they disappear, they are not refreshed with the new value
    // => refresh is the only option right now
    cy.reload();

    cy.get("app-first-name-field").find("dd").contains("first name");
    cy.get("app-last-name-field").find("dd").contains("last name");
    cy.get("app-login-field").find("dd").contains("no one");

    // restore previous value to make test reentrant
    cy.get("app-first-name-field")
      .find("button")
      .contains("edit first name")
      .click();
    cy.get('[name="firstName"]').clear();
    cy.get('[name="firstName"]').type("Bruce");

    cy.get("app-last-name-field")
      .find("button")
      .contains("edit last name")
      .click();
    cy.get('[name="lastName"]').clear();
    cy.get('[name="lastName"]').type("Wayne");

    cy.get("app-login-field").find("button").contains("edit login").click();
    cy.get('[name="login"]').clear();
    cy.get('[name="login"]').type("batman");

    cy.get("app-password-override-field")
      .find("button")
      .contains("edit password")
      .click();
    cy.get('[name="password"]').type("1234");
    const resetFormHeader = cy
      .get("form")
      .find("p")
      .contains("Editable user information");
    resetFormHeader.find("button").contains("save updated values").click();
    // form edition are unlocked and even if they disappear, they are not refreshed with the new value
    // => refresh is the only option right now
    cy.reload();

    cy.get("app-first-name-field").find("dd").contains("Bruce");
  });
  it("can delete standard user", () => {
    //create a new user
    cy.visit("/");
    cy.get("body").find("a").contains("register").click();
    cy.location("pathname").should("equal", "/register");
    cy.get('[formcontrolname="firstName"]').type("initial firstname");
    cy.get('[formcontrolname="lastName"]').type("initial lastname");
    cy.get('[formcontrolname="login"]').type("booh");
    cy.get('[formcontrolname="password"]').type("dcba");
    cy.get(".btn-primary").click();
    cy.location("pathname").should("equal", "/login");

    //login as administrator
    cy.get('[formcontrolname="login"]').type("taster");
    cy.get('[formcontrolname="password"]').type("dcba");
    cy.get(".btn-primary").click();
    cy.location("pathname").should("equal", "/dashboard");

    // delete newly created user
    cy.get(".card-body ul").find("a").contains("booh").click();
    cy.get("app-first-name-field").find("dd").contains("initial firstname");
    cy.get("app-user-edit").find("a").contains("delete user").click();
    cy.get(".card").find("form>button").contains("Confirm deletion").click();
    cy.get(".card").contains("has been deleted");
  });
  it("can't edit other administrator", () => {
    cy.visit("/");
    cy.get("body").find("a").contains("login").click();
    cy.location("pathname").should("equal", "/login");
    cy.get('[formcontrolname="login"]').type("taster");
    cy.get('[formcontrolname="password"]').type("dcba");
    cy.get(".btn-primary").click();
    cy.location("pathname").should("equal", "/dashboard");
    cy.get(".card-body ul").find("a").contains("Goat").click();
    cy.location("pathname").should(
      "equal",
      "/dashboard/edit/065aaa8f-c54e-11f0-985e-f23901e53772",
    );
    const paragraph = cy.get("app-user-edit").find("div>p");
    paragraph.contains("User edition is unavailable");
    paragraph.find("a").contains("user information").click();
    cy.location("pathname").should(
      "equal",
      "/dashboard/user/065aaa8f-c54e-11f0-985e-f23901e53772",
    );
  });
});
