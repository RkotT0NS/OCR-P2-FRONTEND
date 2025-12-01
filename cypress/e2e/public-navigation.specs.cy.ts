describe("Public navigation", () => {
  it("allows access to the home page an its public menu", () => {
    cy.visit("/");
    cy.contains("Welcome to the student applications");
    cy.get("body").find("a").contains("login");
    cy.get("body").find("a").contains("home");
    cy.get("body").find("a").contains("register");
  });

  it("allows login", () => {
    cy.visit("/");
    cy.get("body").find("a").contains("login").click();
    cy.location("pathname").should("equal", "/login");
    cy.get('[formcontrolname="login"]').type("taster");
    cy.get('[formcontrolname="password"]').type("dcba");
    cy.get(".btn-primary").click();
    cy.location("pathname").should("equal", "/dashboard");
  });
});
