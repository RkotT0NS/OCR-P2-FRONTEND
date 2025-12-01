describe("User with standard priviledge", () => {
  it("can register, login, edit and delete himself", () => {
    cy.visit("/");
    cy.get("body").find("a").contains("register").click();
    cy.location("pathname").should("equal", "/register");
    cy.get('[formcontrolname="firstName"]').type("initial firstname");
    cy.get('[formcontrolname="lastName"]').type("initial lastname");
    cy.get('[formcontrolname="login"]').type("booh");
    cy.get('[formcontrolname="password"]').type("dcba");
    cy.get(".btn-primary").click();
    cy.location("pathname").should("equal", "/login");
    cy.get('[formcontrolname="login"]').type("booh");
    cy.get('[formcontrolname="password"]').type("dcba");
    cy.get(".btn-primary").click();
    cy.location("pathname").should("equal", "/dashboard");
    cy.get("app-first-name-field")
      .find("button")
      .contains("edit first name")
      .click();
    cy.get("app-first-name-field")
      .find('input[name="firstName"]')
      .type("first name tested");
    const formHeader = cy
      .get("form")
      .find("p")
      .contains("Editable user information");
    formHeader.find("button").contains("save updated values").click();

    cy.get("app-first-name-field").find("dd").contains("first name tested");
    cy.get(".card-body").find("a").contains("Delete my account").click();

    cy.location("pathname").should("equal", "/dashboard/delete");
    cy.get(".card").find("form>button").contains("Confirm deletion").click();

    cy.get(".card").contains("you have been unregistered from the application");
  });
});
