describe("User with standard priviledge", () => {
  it("can register, login, edit and delete himself", () => {
    // register user
    cy.visit("/");
    cy.get("body").find("a").contains("register").click();
    cy.location("pathname").should("equal", "/register");
    cy.get('[formcontrolname="firstName"]').type("initial firstname");
    cy.get('[formcontrolname="lastName"]').type("initial lastname");
    cy.get('[formcontrolname="login"]').type("booh");
    cy.get('[formcontrolname="password"]').type("dcba");
    cy.get(".btn-primary").click();
    cy.location("pathname").should("equal", "/login");

    // login user
    cy.get('[formcontrolname="login"]').type("booh");
    cy.get('[formcontrolname="password"]').type("dcba");
    cy.get(".btn-primary").click();
    cy.location("pathname").should("equal", "/dashboard");

    // edit user
    cy.get("app-first-name-field")
      .find("button")
      .contains("edit first name")
      .click();
    cy.get("app-first-name-field").find('input[name="firstName"]').clear();
    cy.get("app-first-name-field")
      .find('input[name="firstName"]')
      .type("first name tested");

    cy.get("app-password-field")
      .find("button")
      .contains("edit password")
      .click();

    cy.get("app-password-field")
      .find('input[name="currentPassword"]')
      .type("dcba");

    cy.get("app-password-field").find('input[name="newPassword"]').type("d");
    cy.get("form")
      .find("p")
      .contains("Editable user information")
      .find("button")
      .contains("save updated values")
      .should("not.be.disabled");

    cy.get("app-password-field").find('input[name="newPassword"]').clear();
    cy.get("app-password-field").find('input[name="newPassword"]').type("dcba");
    cy.get("form")
      .find("p")
      .contains("Editable user information")
      .find("button")
      .contains("save updated values")
      .should("be.disabled");

    cy.get("app-password-field").find('input[name="newPassword"]').clear();
    cy.get("app-password-field").find('input[name="newPassword"]').type("1234");

    cy.get("form")
      .find("p")
      .contains("Editable user information")
      .find("button")
      .contains("save updated values")
      .click();

    cy.get("app-first-name-field").find("dd").contains("first name tested");
    cy.get(".card-body").find("a").contains("Delete my account").click();

    cy.location("pathname").should("equal", "/dashboard/delete");
    cy.get(".card").find("form>button").contains("Confirm deletion").click();

    cy.get(".card").contains("you have been unregistered from the application");
  });
});
